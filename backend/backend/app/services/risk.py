"""Agricultural risk from LIVE weather forecast only — predicted risk, never fake events.

Rules (spec section 31):
  * Only PREDICTED_RISK rows are created (event_status = PREDICTED_RISK)
  * event_date / affected_area / damage_description stay NULL — nothing happened yet
  * probability comes from a transparent deterministic threshold model over the
    official 7-day forecast (labelled MODEL_PREDICTION + WEATHER_FORECAST)
  * no weather data -> no disaster rows at all
"""
from __future__ import annotations

from .. import provenance as src

# Transparent thresholds (mm over 7 days / degrees C) — documented, not magic.
FLOOD_RAIN_MM = 200.0
HEAT_TEMP_C = 40.0
DROUGHT_RAIN_MM = 5.0
DROUGHT_CROP_RAIN_GAP_MM = 200.0   # forecast well below typical crop need


def assess_risk(weather: dict, crop_req_mm: float | None = None) -> dict:
    """Derive predicted risk rows from forecast/historical weather blocks."""
    rows: list[dict] = []
    if not weather or weather.get("status") != "OK":
        return {"status": "NOT_AVAILABLE", "source": src.NOT_AVAILABLE, "risks": []}

    forecast = weather.get("forecast") or {}
    historical = weather.get("historical") or {}
    current = weather.get("current") or {}

    rain_7d = forecast.get("rainfall")
    temp = forecast.get("temperature") or current.get("temperature")

    if rain_7d is not None and rain_7d >= FLOOD_RAIN_MM:
        probability = min(95.0, 50.0 + (rain_7d - FLOOD_RAIN_MM) * 0.2)
        rows.append({
            "disaster_name": "Heavy rainfall / flood risk",
            "disaster_category": "Flood",
            "disaster_severity": "HIGH" if rain_7d >= 300 else "MEDIUM",
            "probability": round(probability, 1),
            "risk_level": "HIGH" if rain_7d >= 300 else "MEDIUM",
            "warning_message": (
                f"{rain_7d:.0f} mm rainfall forecast over 7 days. "
                "Ensure drainage and protect standing crop."
            ),
            "rain_7d_mm": rain_7d,
        })

    if temp is not None and temp >= HEAT_TEMP_C:
        probability = min(90.0, 55.0 + (temp - HEAT_TEMP_C) * 5.0)
        rows.append({
            "disaster_name": "Extreme heat stress",
            "disaster_category": "Extreme Weather",
            "disaster_severity": "HIGH" if temp >= 44 else "MEDIUM",
            "probability": round(probability, 1),
            "risk_level": "HIGH" if temp >= 44 else "MEDIUM",
            "warning_message": (
                f"Forecast mean temperature {temp:.1f}°C. Irrigate and provide shade where possible."
            ),
            "temperature_c": temp,
        })

    recent_rain = historical.get("rainfall")
    if (rain_7d is not None and rain_7d <= DROUGHT_RAIN_MM
            and recent_rain is not None and recent_rain <= DROUGHT_RAIN_MM):
        shortfall = None
        if crop_req_mm:
            shortfall = float(crop_req_mm) - (recent_rain or 0) - (rain_7d or 0)
        if shortfall is None or shortfall >= DROUGHT_CROP_RAIN_GAP_MM:
            rows.append({
                "disaster_name": "Dry spell / moisture deficit",
                "disaster_category": "Drought",
                "disaster_severity": "MEDIUM",
                "probability": 60.0,
                "risk_level": "MEDIUM",
                "warning_message": (
                    "Negligible rainfall observed and forecast. Plan supplemental irrigation."
                ),
                "rain_7d_mm": rain_7d,
            })

    for r in rows:
        r["prediction_date"] = "RUNTIME_DATE"     # replaced by pipeline with server date
        r["event_status"] = "PREDICTED_RISK"
        r["event_date"] = None
        r["affected_area"] = None
        r["damage_description"] = None
        r["source"] = src.MODEL_PREDICTION
        r["basis"] = src.WEATHER_FORECAST

    return {
        "status": "OK" if rows else "NOT_AVAILABLE",
        "source": src.MODEL_PREDICTION if rows else src.NOT_AVAILABLE,
        "risks": rows,
    }
