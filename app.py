"""Flask application for the Basic Crop Recommendation System."""
import hashlib
import math
import os

from flask import Flask, jsonify, render_template, request
from werkzeug.exceptions import RequestEntityTooLarge

from ai_assistant import (
    AssistantNotConfigured,
    AssistantQuotaError,
    AssistantRateLimitError,
    AssistantServiceError,
    ask_farming_assistant,
    is_configured,
)
from recommender import InputValidationError, recommend_crops
from local_assistant import local_farming_reply
from weather_service import WeatherServiceError, get_location_weather

app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False
app.json.sort_keys = False
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024


def _save_history(payload, results):
    """Save only after explicit opt-in. Exact GPS coordinates are never stored."""
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        return False, "Supabase is not configured yet. Your recommendation was not saved."
    try:
        from supabase import create_client

        client = create_client(url, key)
        row = {
            "soil_type": payload["soil_type"],
            "season": payload["season"],
            "rainfall_mm": float(payload["rainfall_mm"]),
            "water_availability": payload["water_availability"],
            "farm_area_ha": payload.get("farm_area_ha"),
            "language": payload.get("language", "en"),
            "recommendations": results,
        }
        client.table("recommendation_history").insert(row).execute()
        return True, "Recommendation history saved."
    except Exception:
        app.logger.exception("Could not save opted-in recommendation history")
        return False, "Could not save history. The crop recommendations are still available."


@app.after_request
def add_security_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "geolocation=(self), camera=(), microphone=()")
    response.headers.setdefault(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
        "img-src 'self' https: data:; font-src 'self'; connect-src 'self'; "
        "frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    )
    if request.path.startswith("/api/"):
        response.headers.setdefault("Cache-Control", "no-store")
    return response


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "basic-crop-recommendation"}), 200


@app.post("/api/weather")
def api_weather():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Send latitude and longitude as JSON."}), 400
    try:
        latitude = float(payload.get("latitude"))
        longitude = float(payload.get("longitude"))
        if not math.isfinite(latitude) or not math.isfinite(longitude):
            raise ValueError
        if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "A valid GPS latitude and longitude are required."}), 400
    try:
        return jsonify(get_location_weather(latitude, longitude)), 200
    except WeatherServiceError as exc:
        return jsonify({"error": str(exc)}), 502



@app.post("/api/chat")
def api_chat():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Send a valid chat message as JSON."}), 400
    message = payload.get("message")
    language = payload.get("language", "en")
    farm_details = payload.get("farm_details")
    history = payload.get("history", [])
    session_id = payload.get("session_id", "")
    prefer_local = payload.get("prefer_local", False)
    if not isinstance(message, str) or not message.strip() or len(message) > 1200:
        return jsonify({"error": "Message must contain 1 to 1200 characters."}), 400
    if language not in ("en", "kn"):
        return jsonify({"error": "Language must be English or Kannada."}), 400
    if not isinstance(farm_details, dict):
        return jsonify({"error": "Please complete and submit your farm details first."}), 400
    if not isinstance(history, list) or len(history) > 10:
        return jsonify({"error": "Chat history is invalid. Start a new chat."}), 400
    if not isinstance(session_id, str) or len(session_id) > 100:
        return jsonify({"error": "Chat session is invalid. Refresh the page and try again."}), 400
    if not isinstance(prefer_local, bool):
        return jsonify({"error": "Chat mode preference is invalid."}), 400
    try:
        crop_comparison = recommend_crops(farm_details, limit=8, include_ineligible=True)
    except InputValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    if prefer_local or not is_configured():
        reply, sources = local_farming_reply(
            message.strip(), language, farm_details, crop_comparison, history,
            fallback_reason="not_configured"
        )
        return jsonify({"reply": reply, "sources": sources, "mode": "local_fallback"}), 200

    weather_context = payload.get("weather_context")
    if not isinstance(weather_context, dict):
        weather_context = {}
    allowed_weather_keys = ("temperature", "humidity", "current_rain", "wind", "season", "seasonal_rainfall", "forecast_summary")
    weather_context = {key: str(weather_context[key])[:120] for key in allowed_weather_keys if weather_context.get(key) is not None}

    try:
        reply, sources = ask_farming_assistant(
            message=message.strip(),
            language=language,
            farm_details={
                key: farm_details.get(key)
                for key in ("soil_type", "season", "rainfall_mm", "water_availability", "farm_area_ha")
            },
            weather_context=weather_context,
            crop_comparison=crop_comparison,
            history=history,
            safety_identifier=hashlib.sha256(session_id.encode("utf-8")).hexdigest() if session_id else None,
        )
        return jsonify({"reply": reply, "sources": sources}), 200
    except AssistantNotConfigured:
        reply, sources = local_farming_reply(message.strip(), language, farm_details, crop_comparison, history, fallback_reason="not_configured")
        return jsonify({"reply": reply, "sources": sources, "mode": "local_fallback"}), 200
    except AssistantQuotaError:
        reply, sources = local_farming_reply(message.strip(), language, farm_details, crop_comparison, history, fallback_reason="quota")
        return jsonify({"reply": reply, "sources": sources, "mode": "local_fallback"}), 200
    except AssistantRateLimitError:
        reply, sources = local_farming_reply(message.strip(), language, farm_details, crop_comparison, history, fallback_reason="rate_limit")
        return jsonify({"reply": reply, "sources": sources, "mode": "local_fallback"}), 200
    except AssistantServiceError:
        reply, sources = local_farming_reply(message.strip(), language, farm_details, crop_comparison, history, fallback_reason="provider_error")
        return jsonify({"reply": reply, "sources": sources, "mode": "local_fallback"}), 200

@app.post("/api/recommend")
def api_recommend():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Send the form values as a JSON object."}), 400
    try:
        results = recommend_crops(payload, limit=4)
    except InputValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    history_saved = False
    history_message = ""
    if payload.get("save_history") is True:
        history_saved, history_message = _save_history(payload, results)

    return jsonify({
        "recommendations": results,
        "count": len(results),
        "history_saved": history_saved,
        "history_message": history_message,
        "notice": (
            "Educational screening only. The score is a rule-based match score, not a probability or yield forecast. "
            "Crop duration and water labels are approximate profile guidance. Confirm variety, sowing date, soil test, "
            "local weather and district-specific advice with your Krishi Vigyan Kendra or agriculture department."
        ),
    }), 200


@app.errorhandler(404)
def not_found(_error):
    if request.path.startswith("/api/"):
        return jsonify({"error": "API endpoint not found."}), 404
    return render_template("index.html"), 404


@app.errorhandler(405)
def method_not_allowed(_error):
    if request.path.startswith("/api/"):
        return jsonify({"error": "Method not allowed."}), 405
    return render_template("index.html"), 405


@app.errorhandler(RequestEntityTooLarge)
def request_too_large(_error):
    return jsonify({"error": "Request body is too large."}), 413


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)
