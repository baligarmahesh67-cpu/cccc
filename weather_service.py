"""Location weather and five-year typical seasonal rainfall estimates."""
from datetime import date, datetime
import json
import statistics
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo


class WeatherServiceError(RuntimeError):
    """Raised when the weather provider cannot return usable forecast data."""


def _fetch_json(url):
    request = Request(url, headers={"User-Agent": "CropWise/2.0 academic project"})
    try:
        with urlopen(request, timeout=12) as response:
            return json.loads(response.read().decode("utf-8"))
    except Exception as exc:
        raise WeatherServiceError("Weather data is temporarily unavailable. Please try again or use manual details.") from exc


def season_for_month(month):
    if 6 <= month <= 10:
        return "Kharif"
    if month in (11, 12, 1, 2, 3):
        return "Rabi"
    return "Summer"


def _completed_season_end_years(season, current_year, current_month):
    """Return the five most recent completed seasons, excluding an ongoing season."""
    if season == "Kharif":
        latest_end_year = current_year if current_month >= 11 else current_year - 1
    elif season == "Rabi":
        latest_end_year = current_year if current_month >= 11 else current_year - 1
    else:  # Summer
        latest_end_year = current_year if current_month >= 6 else current_year - 1
    return range(latest_end_year - 4, latest_end_year + 1)


def _typical_seasonal_rainfall(latitude, longitude, season, current_year, current_month):
    """Average five completed local seasons; never treat a short forecast as seasonal rainfall."""
    end_years = _completed_season_end_years(season, current_year, current_month)
    first_year = end_years.start
    last_year = end_years.stop - 1

    if season == "Kharif":
        start_date, end_date = date(first_year, 6, 1), date(last_year, 10, 31)
    elif season == "Rabi":
        start_date, end_date = date(first_year - 1, 11, 1), date(last_year, 3, 31)
    else:
        start_date, end_date = date(first_year, 4, 1), date(last_year, 5, 31)

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "daily": "precipitation_sum",
        "timezone": "auto",
    }
    try:
        data = _fetch_json("https://archive-api.open-meteo.com/v1/archive?" + urlencode(params))
        daily = data.get("daily", {})
        dates = daily.get("time", [])
        rain = daily.get("precipitation_sum", [])
        day_values = {d: v for d, v in zip(dates, rain) if v is not None}
        totals = []
        for year in end_years:
            if season == "Kharif":
                first, last = date(year, 6, 1), date(year, 10, 31)
            elif season == "Rabi":
                first, last = date(year - 1, 11, 1), date(year, 3, 31)
            else:
                first, last = date(year, 4, 1), date(year, 5, 31)
            total = sum(
                amount for day, amount in day_values.items()
                if first <= date.fromisoformat(day) <= last
            )
            totals.append(total)
        if not totals:
            return None
        return round(statistics.mean(totals), 1)
    except Exception:
        # A forecast can still be displayed if archive data are temporarily unavailable.
        return None


def get_location_weather(latitude, longitude):
    now = datetime.now(ZoneInfo("Asia/Kolkata"))
    season = season_for_month(now.month)
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max",
        "forecast_days": 7,
        "timezone": "auto",
    }
    forecast = _fetch_json("https://api.open-meteo.com/v1/forecast?" + urlencode(params))
    current = forecast.get("current") or {}
    daily = forecast.get("daily") or {}
    times = daily.get("time", [])
    highs = daily.get("temperature_2m_max", [])
    lows = daily.get("temperature_2m_min", [])
    rain = daily.get("precipitation_sum", [])
    rain_chance = daily.get("precipitation_probability_max", [])
    forecast_days = []
    for index, day in enumerate(times):
        forecast_days.append({
            "date": day,
            "high_c": highs[index] if index < len(highs) else None,
            "low_c": lows[index] if index < len(lows) else None,
            "rain_mm": rain[index] if index < len(rain) else None,
            "rain_probability": rain_chance[index] if index < len(rain_chance) else None,
        })

    typical_rain = _typical_seasonal_rainfall(latitude, longitude, season, now.year, now.month)
    return {
        "latitude": round(latitude, 4),
        "longitude": round(longitude, 4),
        "timezone": forecast.get("timezone", "Asia/Kolkata"),
        "season": season,
        "seasonal_rainfall_mm": typical_rain,
        "rainfall_basis": "five-year historical seasonal average" if typical_rain is not None else None,
        "current": {
            "temperature_c": current.get("temperature_2m"),
            "humidity_percent": current.get("relative_humidity_2m"),
            "precipitation_mm": current.get("precipitation"),
            "weather_code": current.get("weather_code"),
            "wind_speed_kmh": current.get("wind_speed_10m"),
        },
        "forecast": forecast_days,
        "provider": "Open-Meteo",
    }
