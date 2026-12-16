"""Polygon geometry: validation, area, perimeter, centroid, SDO_GEOMETRY SQL.

All values are DERIVED from the user-selected boundary — never user-entered.
WGS84 geodesic computations via pyproj; topology validation via Shapely.
"""
from __future__ import annotations

from dataclasses import dataclass

from pyproj import Geod
from shapely.geometry import Polygon
from shapely.validation import explain_validity

MIN_POINTS = 4
MAX_POINTS = 15
_geod = Geod(ellps="WGS84")


class GeometryError(ValueError):
    """User-facing polygon validation error (message is shown to the farmer)."""


@dataclass
class GeoResult:
    area_ha: float
    perimeter_km: float
    centroid_lat: float
    centroid_lng: float
    sdo_sql: str          # literal SDO_GEOMETRY(...) expression (floats only)


def _validate_points(points: list[tuple[float, float]]) -> None:
    if len(points) < MIN_POINTS:
        raise GeometryError("Please select at least 4 points.")
    if len(points) > MAX_POINTS:
        raise GeometryError("Maximum 15 points allowed.")
    for lng, lat in points:
        if not isinstance(lng, (int, float)) or not isinstance(lat, (int, float)):
            raise GeometryError("Please select a valid land area.")
        if not (-180 <= lng <= 180) or not (-90 <= lat <= 90):
            raise GeometryError("Invalid map coordinates detected.")


def compute_geometry(points: list[tuple[float, float]]) -> GeoResult:
    """Validate the boundary and derive area (ha), perimeter (km), centroid, SDO SQL."""
    _validate_points(points)

    ring = list(points)
    if ring[0] == ring[-1]:
        ring = ring[:-1]
    if len(ring) < MIN_POINTS:
        raise GeometryError("Please select at least 4 points.")

    poly = Polygon(ring)
    if not poly.is_valid:
        reason = explain_validity(poly)
        if "Self-intersection" in reason or "self" in reason.lower():
            raise GeometryError("Your boundary crosses itself. Please adjust the points.")
        raise GeometryError("Your boundary is invalid. Please adjust the points.")

    lons = [p[0] for p in ring]
    lats = [p[1] for p in ring]
    area_m2, perimeter_m = _geod.geometry_area_perimeter(
        Polygon([(lon, lat) for lon, lat in zip(lons, lats)])
    )
    area_ha = abs(area_m2) / 10_000.0
    if area_m2 == 0 or area_ha <= 0:
        raise GeometryError("Please select a valid land area.")

    centroid = poly.centroid  # planar centroid, adequate for field-sized polygons

    # SDO_GEOMETRY literal — only validated floats are interpolated (no strings).
    flat = ",".join(f"{v:.7f}" for lon, lat in ring for v in (lon, lat))
    sdo_sql = (
        "SDO_GEOMETRY(2003, 4326, NULL, "
        f"SDO_ELEM_INFO_ARRAY(1,1003,1), SDO_ORDINATE_ARRAY({flat}))"
    )

    return GeoResult(
        area_ha=round(area_ha, 4),
        perimeter_km=round(perimeter_m / 1000.0, 4),
        centroid_lat=round(centroid.y, 7),
        centroid_lng=round(centroid.x, 7),
        sdo_sql=sdo_sql,
    )


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Great-circle distance (DERIVED fallback when no routing API is available)."""
    from math import atan2, cos, radians, sin, sqrt

    r = 6371.0
    dlat, dlng = radians(lat2 - lat1), radians(lng2 - lng1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng / 2) ** 2
    return 2 * r * atan2(sqrt(a), sqrt(1 - a))
