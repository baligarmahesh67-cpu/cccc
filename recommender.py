"""Input validation and bilingual rule-based crop ranking."""
import math

from crop_data import CROP_PROFILES, SEASONS, SOIL_TYPES, WATER_LEVELS
from crop_guidance import CROP_GUIDANCE


class InputValidationError(ValueError):
    """Raised when submitted farm parameters are missing or invalid."""


def _normalise_choice(value, allowed, field_name):
    if not isinstance(value, str) or not value.strip():
        raise InputValidationError(f"Please select {field_name}.")
    lookup = {item.lower(): item for item in allowed}
    result = lookup.get(value.strip().lower())
    if result is None:
        raise InputValidationError(f"Invalid {field_name}. Choose one of: {', '.join(allowed)}.")
    return result


def _rainfall_score(rainfall, low, high):
    if low <= rainfall <= high:
        return 25
    distance = low - rainfall if rainfall < low else rainfall - high
    return max(0, round(25 - (distance / max(high - low, 1)) * 25))


def recommend_crops(data, limit=4, include_ineligible=False):
    if not isinstance(data, dict):
        raise InputValidationError("Please submit valid form values.")
    if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= 10:
        raise InputValidationError("Result limit must be a whole number between 1 and 10.")

    soil = _normalise_choice(data.get("soil_type"), SOIL_TYPES, "soil type")
    season = _normalise_choice(data.get("season"), SEASONS, "season")
    water = _normalise_choice(data.get("water_availability"), WATER_LEVELS, "water availability")
    language = data.get("language", "en")
    if language not in ("en", "kn"):
        raise InputValidationError("Language must be English or Kannada.")

    raw_rainfall = data.get("rainfall_mm")
    if isinstance(raw_rainfall, bool):
        raise InputValidationError("Seasonal rainfall must be a number.")
    try:
        rainfall = float(raw_rainfall)
    except (TypeError, ValueError):
        raise InputValidationError("Seasonal rainfall information is required.")
    if not math.isfinite(rainfall) or not 0 <= rainfall <= 5000:
        raise InputValidationError("Seasonal rainfall must be between 0 and 5000 mm.")

    try:
        raw_area = data.get("farm_area_ha")
        farm_area = None if raw_area in (None, "") else float(raw_area)
    except (TypeError, ValueError):
        raise InputValidationError("Farm area must be a valid number of hectares.")
    if farm_area is not None and (not math.isfinite(farm_area) or not 0 < farm_area <= 100000):
        raise InputValidationError("Farm area must be greater than 0 and at most 100000 hectares.")

    scored = []
    for crop in CROP_PROFILES:
        profile = CROP_GUIDANCE[crop["name"]]
        score = 0
        reasons = []
        reasons_kn = []

        if soil in crop["soil_types"]:
            score += 35
            reasons.append(f"Soil type ({soil}) is included in this crop's profile")
            reasons_kn.append(f"{soil} ಮಣ್ಣು ಈ ಬೆಳೆಯ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ")
        else:
            reasons.append("Soil type is not in the preferred profile")
            reasons_kn.append("ಆಯ್ಕೆ ಮಾಡಿದ ಮಣ್ಣು ಪ್ರಾಥಮಿಕ ಮಣ್ಣಿನ ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ")

        if season in crop["seasons"]:
            score += 25
            reasons.append(f"Season ({season}) matches this crop's profile")
            reasons_kn.append(f"{season} ಋತು ಈ ಬೆಳೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ")
        else:
            reasons.append("Season is not in the preferred profile")
            reasons_kn.append("ಆಯ್ಕೆ ಮಾಡಿದ ಋತು ಪ್ರಾಥಮಿಕ ಋತು ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ")

        rain_points = _rainfall_score(rainfall, *crop["rainfall_mm"])
        score += rain_points
        if rain_points == 25:
            reasons.append("Seasonal rainfall is inside the prototype screening band")
            reasons_kn.append("ಋತುಮಾನದ ಮಳೆ ಈ ಮಾದರಿ ಮಿತಿಯೊಳಗೆ ಇದೆ")
        elif rain_points > 0:
            reasons.append("Seasonal rainfall is near the prototype screening band")
            reasons_kn.append("ಋತುಮಾನದ ಮಳೆ ಈ ಮಾದರಿ ಮಿತಿಗೆ ಹತ್ತಿರದಲ್ಲಿದೆ")
        else:
            reasons.append("Seasonal rainfall is outside the prototype screening band")
            reasons_kn.append("ಋತುಮಾನದ ಮಳೆ ಈ ಮಾದರಿ ಮಿತಿಯ ಹೊರಗಿದೆ")

        if water in crop["water"]:
            score += 15
            reasons.append(f"Water availability ({water}) matches this crop's profile")
            reasons_kn.append(f"{water} ನೀರಿನ ಲಭ್ಯತೆ ಈ ಬೆಳೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ")
        else:
            reasons.append("Water availability is not the preferred level")
            reasons_kn.append("ಆಯ್ಕೆ ಮಾಡಿದ ನೀರಿನ ಲಭ್ಯತೆ ಈ ಬೆಳೆಗೆ ಆದ್ಯತೆಯ ಮಟ್ಟವಲ್ಲ")

        # Retain crops only if at least soil or season is a profile match.
        eligible = soil in crop["soil_types"] or season in crop["seasons"]
        if not eligible and not include_ineligible:
            continue

        scored.append({
            "name": crop["name"],
            "name_kn": profile["name_kn"],
            "match_score": min(score, 100),
            "eligible": eligible,
            "water_demand_index_min_pct": profile["water_demand_index_pct"][0],
            "water_demand_index_max_pct": profile["water_demand_index_pct"][1],
            "description": crop["description"],
            "description_kn": profile["description_kn"],
            "reasons": reasons,
            "reasons_kn": reasons_kn,
            "evidence": crop["evidence"],
            "source": crop["source"],
            "prototype_rainfall_band_mm": crop["rainfall_mm"],
            "duration_days": profile["duration_days"],
            "duration_kn": profile["duration_kn"],
            "water_need": profile["water_need"],
            "water_need_kn": profile["water_need_kn"],
            "maintenance": profile["maintenance"],
            "maintenance_kn": profile["maintenance_kn"],
            "image_url": profile["image_url"],
            "image_credit_url": profile["image_credit_url"],
            "image_credit": profile["image_credit"],
        })

    scored.sort(key=lambda item: (-item["match_score"], item["name"]))
    return scored[:limit]
