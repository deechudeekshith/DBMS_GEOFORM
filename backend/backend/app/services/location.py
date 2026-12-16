"""Reverse geocoding + elevation with graceful fallbacks.

Google (key required) is preferred; open sources are used when no key is present.
Nothing is ever fabricated — unavailable fields come back as None → NOT_AVAILABLE.
"""
from __future__ import annotations

import httpx

from ..config import settings
from .. import provenance as src

TIMEOUT = settings.external_timeout_seconds
RETRIES = settings.external_retries
UA = {"User-Agent": "GeoFarmDB/1.0 (student DBMS project)"}


async def _get_json(url: str, params: dict, headers: dict | None = None) -> dict | None:
    async with httpx.AsyncClient(timeout=TIMEOUT, headers=UA or headers) as client:
        for attempt in range(RETRIES + 1):
            try:
                r = await client.get(url, params=params, headers=headers)
                if r.status_code == 200:
                    return r.json()
            except Exception:
                if attempt == RETRIES:
                    return None
    return None


async def reverse_geocode(lat: float, lng: float) -> dict:
    """Returns village/district/state/country/location_name + provenance."""
    result = {
        "latitude": lat, "longitude": lng,
        "village": None, "district": None, "state": None,
        "country": None, "location_name": None,
        "source": src.NOT_AVAILABLE, "status": "ERROR",
    }

    if settings.google_maps_server_key:
        data = await _get_json(
            "https://maps.googleapis.com/maps/api/geocode/json",
            {"latlng": f"{lat},{lng}", "key": settings.google_maps_server_key},
        )
        if data and data.get("status") == "OK" and data.get("results"):
            res = data["results"][0]
            result["location_name"] = res.get("formatted_address")
            result["source"] = src.GOOGLE_GEOCODING
            result["status"] = "OK"
            for comp in res.get("address_components", []):
                types = comp.get("types", [])
                long_name = comp.get("long_name")
                if "locality" in types or "sublocality" in types or \
                   "administrative_area_level_3" in types or "postal_town" in types:
                    result["village"] = result["village"] or long_name
                if "administrative_area_level_2" in types:
                    result["district"] = long_name
                if "administrative_area_level_1" in types:
                    result["state"] = long_name
                if "country" in types:
                    result["country"] = long_name
            return result

    # Fallback: OpenStreetMap Nominatim (no key required)
    data = await _get_json(
        "https://nominatim.openstreetmap.org/reverse",
        {"lat": lat, "lon": lng, "format": "jsonv2", "zoom": 12},
    )
    if data:
        result["location_name"] = data.get("display_name")
        result["source"] = src.OSM_NOMINATIM
        result["status"] = "OK"
        addr = data.get("address", {}) or {}
        result["village"] = (
            addr.get("village") or addr.get("town") or addr.get("suburb")
            or addr.get("city") or addr.get("hamlet") or addr.get("county")
        )
        result["district"] = addr.get("county") or addr.get("state_district")
        result["state"] = addr.get("state")
        result["country"] = addr.get("country")
    else:
        result["status"] = "NOT_AVAILABLE"
    return result


async def get_elevation(lat: float, lng: float) -> dict:
    """Elevation in metres. Google Elevation (key) → Open-Meteo elevation → unavailable."""
    if settings.google_maps_server_key:
        data = await _get_json(
            "https://maps.googleapis.com/maps/api/elevation/json",
            {"locations": f"{lat},{lng}", "key": settings.google_maps_server_key},
        )
        if data and data.get("status") == "OK" and data.get("results"):
            return {
                "elevation_m": data["results"][0]["elevation"],
                "source": src.GOOGLE_ELEVATION, "status": "OK",
            }

    data = await _get_json(
        "https://api.open-meteo.com/v1/elevation",
        {"latitude": lat, "longitude": lng},
    )
    if data and data.get("elevation"):
        return {
            "elevation_m": data["elevation"][0],
            "source": src.OPEN_METEO, "status": "OK",
        }
    return {"elevation_m": None, "source": src.NOT_AVAILABLE, "status": "NOT_AVAILABLE"}
