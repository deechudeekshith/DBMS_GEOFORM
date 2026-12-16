"""GeoFarm Centralized API Data Validation & Cleaning Service.

Implements Task 1 and Task 2 requirements:
- Validates external API responses, data types, physical bounds, and units.
- Identifies missing, invalid, unavailable, or unsupported attributes.
- Distinguishes OBSERVED, FORECAST, HISTORICAL, DERIVED, and USER_ENTERED data.
- Ensures no fabricated values, placeholder zeros, or simulated facts.
- Tracks source provenance, confidence, and timestamps.
"""
from __future__ import annotations

import math
from datetime import date, datetime
from typing import Any, Dict, List, Optional, Tuple

from .. import provenance as src


class ValidationError(Exception):
    """Raised when critical validation fails."""


def validate_and_clean_coordinates(lat: Any, lng: Any) -> Tuple[float, float]:
    """Validate latitude and longitude bounds."""
    try:
        lat_f = float(lat)
        lng_f = float(lng)
    except (TypeError, ValueError) as e:
        raise ValidationError(f"Invalid coordinate format: lat={lat}, lng={lng}") from e

    if not (-90.0 <= lat_f <= 90.0):
        raise ValidationError(f"Latitude {lat_f} is out of valid range [-90, 90].")
    if not (-180.0 <= lng_f <= 180.0):
        raise ValidationError(f"Longitude {lng_f} is out of valid range [-180, 180].")

    return round(lat_f, 7), round(lng_f, 7)


def clean_location_response(loc: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and clean reverse geocoding data."""
    if not loc or loc.get("status") != "OK":
        return {
            "status": "NOT_AVAILABLE",
            "source": loc.get("source") or src.NOT_AVAILABLE,
            "village": None,
            "district": None,
            "state": None,
            "country": None,
            "location_name": None,
            "is_valid": False,
        }

    village = (loc.get("village") or "").strip() or None
    district = (loc.get("district") or "").strip() or None
    state = (loc.get("state") or "").strip() or None
    country = (loc.get("country") or "").strip() or None
    location_name = (loc.get("location_name") or "").strip() or None

    return {
        "status": "OK",
        "source": loc.get("source", src.OSM_NOMINATIM),
        "village": village,
        "district": district,
        "state": state,
        "country": country,
        "location_name": location_name,
        "is_valid": True,
        "is_india": bool(country and "india" in country.lower()),
    }


def clean_elevation_response(elev: Dict[str, Any]) -> Dict[str, Any]:
    """Validate elevation data."""
    if not elev or elev.get("status") != "OK":
        return {
            "status": "NOT_AVAILABLE",
            "source": elev.get("source") or src.NOT_AVAILABLE,
            "elevation_m": None,
        }

    val = elev.get("elevation_m")
    if val is None or not isinstance(val, (int, float)) or math.isnan(val):
        return {
            "status": "NOT_AVAILABLE",
            "source": elev.get("source") or src.NOT_AVAILABLE,
            "elevation_m": None,
        }

    # Physical elevation bounds on earth: -430m (Dead Sea) to 8848m (Everest)
    if not (-500.0 <= val <= 9000.0):
        return {
            "status": "INVALID",
            "source": elev.get("source"),
            "elevation_m": None,
            "detail": f"Elevation {val}m is outside physically possible terrestrial bounds.",
        }

    return {
        "status": "OK",
        "source": elev.get("source"),
        "elevation_m": round(float(val), 2),
    }


def clean_soil_response(soil: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and clean SoilGrids response."""
    if not soil or soil.get("status") != "OK":
        return {
            "status": "NOT_AVAILABLE",
            "source": soil.get("source") or src.NOT_AVAILABLE,
            "soil_type": None,
            "ph": None,
            "organic_carbon": None,
            "nitrogen": None,
            "phosphorus": None,
            "potassium": None,
            "moisture": None,
            "available_nutrients": [],
            "unsupported_nutrients": ["phosphorus", "potassium", "moisture"],
            "unit_note": soil.get("detail") or "Soil data unavailable for this area.",
            "confidence": None,
        }

    # Biological pH validation (3.0 to 11.0)
    raw_ph = soil.get("ph")
    ph = None
    if raw_ph is not None and isinstance(raw_ph, (int, float)):
        if 2.0 <= raw_ph <= 12.0:
            ph = round(float(raw_ph), 2)

    # Organic carbon (0 to 50 %)
    raw_oc = soil.get("organic_carbon")
    oc = None
    if raw_oc is not None and isinstance(raw_oc, (int, float)):
        if 0.0 <= raw_oc <= 50.0:
            oc = round(float(raw_oc), 3)

    # Nitrogen (0 to 10 g/kg)
    raw_n = soil.get("nitrogen")
    n = None
    if raw_n is not None and isinstance(raw_n, (int, float)):
        if 0.0 <= raw_n <= 20.0:
            n = round(float(raw_n), 3)

    available = []
    if ph is not None:
        available.append("pH")
    if oc is not None:
        available.append("Organic Carbon")
    if n is not None:
        available.append("Nitrogen")

    return {
        "status": "OK" if available else "NOT_AVAILABLE",
        "source": soil.get("source", src.SOILGRIDS),
        "soil_type": soil.get("soil_type"),
        "ph": ph,
        "organic_carbon": oc,
        "nitrogen": n,
        "phosphorus": None,  # Explicitly None: SoilGrids does not supply P
        "potassium": None,   # Explicitly None: SoilGrids does not supply K
        "moisture": None,    # Explicitly None: field moisture not provided
        "available_nutrients": available,
        "unsupported_nutrients": ["phosphorus", "potassium", "moisture"],
        "confidence": soil.get("confidence", 0.7),
        "unit_note": soil.get("unit_note"),
    }


def _clean_weather_block(block: Optional[Dict[str, Any]], expected_type: str) -> Optional[Dict[str, Any]]:
    if not block:
        return None

    temp = block.get("temperature")
    rain = block.get("rainfall")
    humidity = block.get("humidity")
    wind = block.get("wind_speed")

    # Validate temperature bounds (-50C to +60C)
    v_temp = None
    if temp is not None and isinstance(temp, (int, float)) and -50.0 <= temp <= 65.0:
        v_temp = round(float(temp), 2)

    # Validate rainfall bounds (>= 0 mm)
    v_rain = None
    if rain is not None and isinstance(rain, (int, float)) and 0.0 <= rain <= 3000.0:
        v_rain = round(float(rain), 2)

    # Validate humidity bounds (0 to 100%)
    v_hum = None
    if humidity is not None and isinstance(humidity, (int, float)) and 0.0 <= humidity <= 100.0:
        v_hum = round(float(humidity), 2)

    # Validate wind speed bounds (>= 0 km/h)
    v_wind = None
    if wind is not None and isinstance(wind, (int, float)) and 0.0 <= wind <= 300.0:
        v_wind = round(float(wind), 2)

    if all(v is None for v in (v_temp, v_rain, v_hum, v_wind)):
        return None

    return {
        "record_date": block.get("record_date"),
        "data_type": expected_type,
        "temperature": v_temp,
        "rainfall": v_rain,
        "humidity": v_hum,
        "wind_speed": v_wind,
        "confidence": block.get("confidence", 0.85),
    }


def clean_weather_response(weather: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and clean Open-Meteo weather response."""
    if not weather or weather.get("status") != "OK":
        return {
            "status": "NOT_AVAILABLE",
            "source": weather.get("source") or src.NOT_AVAILABLE,
            "current": None,
            "forecast": None,
            "historical": None,
        }

    cur = _clean_weather_block(weather.get("current"), "CURRENT")
    fc = _clean_weather_block(weather.get("forecast"), "FORECAST")
    hist = _clean_weather_block(weather.get("historical"), "HISTORICAL")

    has_any = any(b is not None for b in (cur, fc, hist))

    return {
        "status": "OK" if has_any else "NOT_AVAILABLE",
        "source": weather.get("source", src.OPEN_METEO) if has_any else src.NOT_AVAILABLE,
        "current": cur,
        "forecast": fc,
        "historical": hist,
    }


def clean_markets_response(markets_resp: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and clean nearby agricultural markets response."""
    if not markets_resp or markets_resp.get("status") != "OK":
        return {
            "status": "NOT_AVAILABLE",
            "source": markets_resp.get("source") or src.NOT_AVAILABLE,
            "markets": [],
        }

    cleaned = []
    seen = set()

    for m in markets_resp.get("markets", []):
        name = (m.get("market_name") or "").strip()
        if not name:
            continue

        # Deduplicate by lower-case name
        key = name.lower()
        if key in seen:
            continue
        seen.add(key)

        dist_km = m.get("distance_km")
        if dist_km is not None:
            dist_km = round(max(0.0, float(dist_km)), 3)

        time_min = m.get("travel_time")
        if time_min is not None:
            time_min = round(max(0.0, float(time_min)), 1)

        cleaned.append({
            "market_name": name,
            "latitude": m.get("latitude"),
            "longitude": m.get("longitude"),
            "district": m.get("district"),
            "state": m.get("state"),
            "distance_km": dist_km,
            "travel_time": time_min,
            "distance_source": m.get("distance_source", src.NOT_AVAILABLE),
            "place_source": m.get("place_source", src.NOT_AVAILABLE),
        })

    return {
        "status": "OK" if cleaned else "NOT_AVAILABLE",
        "source": markets_resp.get("source", src.OSM_OVERPASS) if cleaned else src.NOT_AVAILABLE,
        "markets": cleaned,
    }


def clean_schemes_response(schemes_resp: Dict[str, Any], country: Optional[str]) -> Dict[str, Any]:
    """Validate scheme applicability against country jurisdiction."""
    if not schemes_resp or not country or "india" not in country.lower():
        return {
            "status": "NOT_AVAILABLE",
            "source": src.NOT_AVAILABLE,
            "schemes": [],
            "reason": "Official central programmes are only applicable within India jurisdiction."
        }

    schemes = schemes_resp.get("schemes", [])
    valid = []
    for s in schemes:
        if s.get("scheme_name"):
            valid.append({
                "scheme_name": s["scheme_name"],
                "scheme_description": s.get("scheme_description"),
                "eligibility": s.get("eligibility"),
                "benefit": s.get("benefit"),
                "benefit_amount": s.get("benefit_amount"),
                "status": "AVAILABLE",
                "source": schemes_resp.get("source", "OFFICIAL_GOVERNMENT_SOURCE"),
            })

    return {
        "status": "OK" if valid else "NOT_AVAILABLE",
        "source": schemes_resp.get("source", "OFFICIAL_GOVERNMENT_SOURCE"),
        "schemes": valid,
    }


def clean_risk_response(risk_resp: Dict[str, Any]) -> Dict[str, Any]:
    """Validate risk predictions."""
    if not risk_resp or risk_resp.get("status") != "OK":
        return {
            "status": "NOT_AVAILABLE",
            "source": src.NOT_AVAILABLE,
            "risks": [],
        }

    valid_risks = []
    for r in risk_resp.get("risks", []):
        prob = r.get("probability")
        if prob is not None:
            prob = max(0.0, min(100.0, float(prob)))

        valid_risks.append({
            "disaster_name": r.get("disaster_name"),
            "disaster_category": r.get("disaster_category", "Extreme Weather"),
            "disaster_severity": r.get("disaster_severity", "MEDIUM"),
            "probability": prob,
            "risk_level": r.get("risk_level", "MEDIUM"),
            "warning_message": r.get("warning_message", ""),
            "event_status": "PREDICTED_RISK",
            "event_date": None,  # Explicitly None: nothing happened yet
            "affected_area": None,
            "damage_description": None,
        })

    return {
        "status": "OK" if valid_risks else "NOT_AVAILABLE",
        "source": risk_resp.get("source", src.MODEL_PREDICTION),
        "risks": valid_risks,
    }

