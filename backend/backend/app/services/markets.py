"""Nearby agricultural market discovery + distance/travel time.

Market places: Google Places (key) → OpenStreetMap Overpass (no key) → none.
Distance/time:  Google Routes (key) → haversine + labelled road-speed ESTIMATE.
No fake markets: an empty list stays empty.
"""
from __future__ import annotations

import httpx

from ..config import settings
from .. import provenance as src
from ..geometry import haversine_km

TIMEOUT = settings.external_timeout_seconds
RETRIES = settings.external_retries
RADIUS_M = 30_000
MAX_MARKETS = 3
AVG_SPEED_KMPH = 30.0     # only used for the labelled ESTIMATE fallback

OVERPASS = "https://overpass-api.de/api/interpreter"
OVERPASS_HOSTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
# bbox (not around:) keeps Overpass fast; heavy around+regex queries 504.
OVERPASS_QUERY = """
[out:json][timeout:30];
(
  node["amenity"="marketplace"]({bbox});
  way["amenity"="marketplace"]({bbox});
  node["shop"="farm"]({bbox});
  node["name"~"mandi\\b|krishi\\b|apmc\\b|agricultural market|farmers market|farmer market",i]({bbox});
);
out center {limit};
"""

# Python-side agriculture filter so temples ("...Mandiram") never count as mandis
_NAME_RE = __import__("re").compile(
    r"\bmandi\b|\bkrishi\b|\bapmc\b|agricultural market|farmers market|"
    r"farmers? market|vegetable market|fruit market|\bfarm shop\b",
    __import__("re").I,
)


def _is_agri_market(tags: dict) -> bool:
    if (tags.get("amenity") or "").lower() == "marketplace":
        return True
    if (tags.get("shop") or "").lower() in {"farm", "farmers_market"}:
        return True
    name = tags.get("name") or ""
    return bool(_NAME_RE.search(name))


async def _google_places(lat: float, lng: float) -> list[dict] | None:
    key = settings.google_maps_server_key
    if not key:
        return None
    url = "https://places.googleapis.com/v1/places:searchNearby"
    body = {
        "includedTypes": ["farmers_market"],
        "locationRestriction": {
            "circle": {"center": {"latitude": lat, "longitude": lng},
                        "radius": float(RADIUS_M)}
        },
        "maxResultCount": MAX_MARKETS,
    }
    headers = {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.displayName,places.location,places.id",
    }
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            r = await client.post(url, json=body, headers=headers)
            if r.status_code != 200:
                return None
            data = r.json()
    except Exception:
        return None
    out = []
    for p in data.get("places", [])[:MAX_MARKETS]:
        loc = p.get("location", {})
        name = (p.get("displayName") or {}).get("text")
        if name and loc:
            out.append({"name": name, "lat": loc.get("latitude"), "lng": loc.get("longitude")})
    return out or None


async def _osm_markets(lat: float, lng: float) -> list[dict] | None:
    half = RADIUS_M / 111_000.0                      # ~metres to degrees
    lat_s, lat_n = max(-85.0, lat - half), min(85.0, lat + half)
    lng_w = lng - half / max(__import__("math").cos(__import__("math").radians(lat)), 0.15)
    lng_e = lng + half / max(__import__("math").cos(__import__("math").radians(lat)), 0.15)
    bbox = f"{lat_s:.4f},{lng_w:.4f},{lat_n:.4f},{lng_e:.4f}"
    q = OVERPASS_QUERY.format(bbox=bbox, limit=MAX_MARKETS * 8)

    data = None
    async with httpx.AsyncClient(timeout=max(TIMEOUT, 40.0)) as client:
        for host in OVERPASS_HOSTS:
            for attempt in range(2):
                try:
                    r = await client.post(host, data={"data": q},
                                          headers={"User-Agent": "GeoFarmDB/1.0"})
                    if r.status_code == 200:
                        data = r.json()
                        break
                except Exception:
                    continue
            if data:
                break
    if not data:
        return None

    candidates = []
    for el in data.get("elements", []):
        tags = el.get("tags") or {}
        lat_e = el.get("lat") or (el.get("center") or {}).get("lat")
        lon_e = el.get("lon") or (el.get("center") or {}).get("lon")
        name = tags.get("name")
        if lat_e and lon_e and name and _is_agri_market(tags):
            candidates.append({"name": name, "lat": float(lat_e), "lng": float(lon_e)})

    # nearest first, then cap
    candidates.sort(
        key=lambda m: haversine_km(lat, lng, m["lat"], m["lng"])
    )
    out = candidates[:MAX_MARKETS]
    return out or None


async def _route_info(src_lat: float, src_lng: float, dst_lat: float, dst_lng: float) -> tuple[float, float | None, str]:
    """Returns (distance_km, travel_minutes|None, source)."""
    key = settings.google_maps_server_key
    if key:
        url = "https://routes.googleapis.com/directions/v2:computeRoutes"
        body = {
            "origin": {"location": {"latLng": {"latitude": src_lat, "longitude": src_lng}}},
            "destination": {"location": {"latLng": {"latitude": dst_lat, "longitude": dst_lng}}},
            "travelMode": "DRIVE",
            "routingPreference": "TRAFFIC_AWARE",
        }
        headers = {
            "X-Goog-Api-Key": key,
            "X-Goog-FieldMask": "routes.distanceMeters,routes.duration",
        }
        try:
            async with httpx.AsyncClient(timeout=TIMEOUT) as client:
                r = await client.post(url, json=body, headers=headers)
                if r.status_code == 200:
                    routes = r.json().get("routes") or []
                    if routes:
                        dist = routes[0].get("distanceMeters", 0) / 1000.0
                        dur = routes[0].get("duration")
                        minutes = float(dur[:-1]) / 60.0 if dur and dur.endswith("s") else None
                        return dist, minutes, src.GOOGLE_ROUTES
        except Exception:
            pass

    dist = haversine_km(src_lat, src_lng, dst_lat, dst_lng)
    minutes = round(dist / AVG_SPEED_KMPH * 60.0, 1)
    return dist, minutes, src.DERIVED   # straight-line + labelled speed estimate


async def find_markets(lat: float, lng: float, district: str | None, state: str | None) -> dict:
    places = await _google_places(lat, lng)
    place_source = src.GOOGLE_PLACES
    if places is None:
        places = await _osm_markets(lat, lng)
        place_source = src.OSM_OVERPASS if places else src.NOT_AVAILABLE
    if not places:
        return {"status": "NOT_AVAILABLE", "source": src.NOT_AVAILABLE, "markets": []}

    markets = []
    for m in places[:MAX_MARKETS]:
        dist_km, minutes, dist_src = await _route_info(lat, lng, m["lat"], m["lng"])
        markets.append({
            "market_name": m["name"],
            "latitude": m["lat"], "longitude": m["lng"],
            "district": district, "state": state,
            "distance_km": round(dist_km, 3),
            "travel_time": minutes,                   # minutes
            "distance_source": dist_src,
            "place_source": place_source,
        })
    return {"status": "OK", "source": place_source, "markets": markets}
