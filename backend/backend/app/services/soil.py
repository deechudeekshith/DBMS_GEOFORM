"""Soil data via ISRIC SoilGrids REST API (open access, no key required).

Real API contract (verified live):
  properties.layers[] -> { name, unit_measure: {d_factor, mapped_units, target_units},
                           depths[] -> { label, values: { mean } } }
  mean is expressed in mapped_units; target = mean / d_factor.

Honesty rules (spec section 37):
  * pH, organic carbon, nitrogen, texture -> real SoilGrids values when present
  * phosphorus, potassium                 -> SoilGrids does NOT provide them -> NULL
  * moisture (in-situ field moisture)     -> not provided         -> NULL
  * soil_type                             -> DERIVED from sand/silt/clay (USDA class)
  * null/no-data pixel                    -> status NOT_AVAILABLE (never invented)
"""
from __future__ import annotations

import httpx

from ..config import settings
from .. import provenance as src

TIMEOUT = max(settings.external_timeout_seconds, 30.0)
RETRIES = settings.external_retries + 1     # SoilGrids can be slow; retry more

BASE = "https://rest.isric.org/soilgrids/v2.0/properties/query"
PROPERTIES = ["phh2o", "soc", "nitrogen", "clay", "sand", "silt"]
TOPSOIL = "0-5cm"


def classify_texture(clay: float, sand: float, silt: float) -> str | None:
    """USDA soil texture class from % fractions (DERIVED from SoilGrids texture).

    Ordered USDA triangle rules; inputs are % of the fine-earth fraction.
    """
    if clay is None or sand is None or silt is None:
        return None
    tot = clay + sand + silt
    if tot <= 0:
        return None
    clay, sand, silt = 100.0 * clay / tot, 100.0 * sand / tot, 100.0 * silt / tot
    s_c = silt + 1.5 * clay      # USDA helpers
    s_cc = silt + 2.0 * clay

    if sand >= 85 and s_c < 15:
        return "Sand"
    if s_c >= 15 and s_cc < 30 and sand >= 43:
        return "Loamy sand"
    if clay >= 40 and silt >= 40:
        return "Silty clay"
    if clay >= 35 and sand >= 45:
        return "Sandy clay"
    if clay >= 40:
        return "Clay"
    if clay >= 27:
        if silt >= 45 and sand <= 20:
            return "Silty clay loam"
        if sand > 45 and silt < 28:
            return "Sandy clay loam"
        return "Clay loam"
    if clay >= 20 and sand >= 45 and silt < 28:
        return "Sandy clay loam"
    if silt >= 80 and clay < 12:
        return "Silt"
    if silt >= 50 and clay < 27:
        return "Silt loam"
    if 7 <= clay < 27 and 28 <= silt < 50 and sand <= 52:
        return "Loam"
    if clay < 20 and sand >= 43 and silt < 50:
        return "Sandy loam"
    if s_cc < 30 and sand >= 43:
        return "Sandy loam"
    if silt < 28 and sand > 52 and clay < 27:
        return "Sandy loam"
    return "Loam"


def _layer_value(layer: dict) -> tuple[float | None, str | None]:
    """(value in target units, target unit) for the topsoil layer, via d_factor."""
    um = layer.get("unit_measure") or {}
    d_factor = float(um.get("d_factor") or 1)
    target = um.get("target_units")
    depths = layer.get("depths") or []
    for depth in depths:
        if depth.get("label") == TOPSOIL:
            mean = (depth.get("values") or {}).get("mean")
            if mean is None:
                return None, target
            return float(mean) / d_factor, target
    if depths:
        mean = (depths[0].get("values") or {}).get("mean")
        if mean is not None:
            return float(mean) / d_factor, target
    return None, target


async def fetch_soil(lat: float, lng: float) -> dict:
    result = {
        "status": "NOT_AVAILABLE", "source": src.NOT_AVAILABLE,
        "soil_type": None, "ph": None, "organic_carbon": None, "nitrogen": None,
        "phosphorus": None, "potassium": None, "moisture": None,
        "texture": {}, "unit_note": None, "confidence": None,
        "unavailable": ["phosphorus", "potassium", "moisture"],
        "detail": None,
    }

    params: list[tuple[str, str]] = [("lon", str(lng)), ("lat", str(lat))]
    for p in PROPERTIES:
        params.append(("property", p))
    params.append(("value", "mean"))

    data = None
    all_null = False
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        for _ in range(RETRIES):
            try:
                r = await client.get(BASE, params=params)
                if r.status_code == 200 and r.text.strip():
                    candidate = r.json()
                    layers = ((candidate.get("properties") or {}).get("layers")) or []
                    has_value = any(
                        _layer_value(l)[0] is not None for l in layers if l.get("name")
                    )
                    if layers and has_value:
                        data = candidate
                        break
                    # API answered but every value is null — SoilGrids does this
                    # intermittently; retry before declaring NOT_AVAILABLE.
                    all_null = True
                    data = candidate
                    continue
            except Exception:
                continue

    if not data:
        result["detail"] = "SoilGrids unreachable after retries"
        return result

    layers = ((data.get("properties") or {}).get("layers")) or []
    if not layers:
        result["detail"] = "SoilGrids returned no layers"
        return result

    parsed: dict[str, tuple[float | None, str | None]] = {}
    for layer in layers:
        name = layer.get("name")
        if name:
            parsed[name] = _layer_value(layer)

    got_any = any(v[0] is not None for v in parsed.values())
    if not got_any:
        # API responded but this grid pixel (or the retry) had no data
        # -> honest NOT_AVAILABLE, never invented.
        result["detail"] = (
            "SoilGrids has no data coverage at this exact location"
            if not all_null else
            "SoilGrids returned no data at this location after retries"
        )
        return result

    result["status"] = "OK"
    result["source"] = src.SOILGRIDS
    result["confidence"] = 0.7            # global model grid, ~250 m resolution
    notes = []

    # pH (target unit '-', already divided by d_factor=10)
    ph, _ = parsed.get("phh2o", (None, None))
    if ph is not None:
        result["ph"] = round(ph, 2)

    # Organic carbon: target g/kg -> store % w/w (exact mass-fraction conversion)
    soc, soc_u = parsed.get("soc", (None, None))
    if soc is not None:
        if soc_u == "g/kg":
            result["organic_carbon"] = round(soc / 10.0, 3)
            notes.append("organic_carbon %(w/w) converted from SoilGrids g/kg")
        else:
            result["organic_carbon"] = round(soc, 3)
            notes.append(f"organic_carbon raw {soc_u}")

    # Total nitrogen: keep SoilGrids target unit (g/kg), noted for traceability
    nit, nit_u = parsed.get("nitrogen", (None, None))
    if nit is not None:
        result["nitrogen"] = round(nit, 3)
        notes.append(f"nitrogen {nit_u or 'g/kg'} (SoilGrids total N)")

    # Texture (target units are %) -> soil type DERIVED, never guessed
    clay, _ = parsed.get("clay", (None, None))
    sand, _ = parsed.get("sand", (None, None))
    silt, _ = parsed.get("silt", (None, None))
    tex = {k: (round(v, 1) if v is not None else None)
           for k, v in {"clay": clay, "sand": sand, "silt": silt}.items()}
    result["texture"] = tex
    if clay is not None and sand is not None and silt is not None:
        result["soil_type"] = classify_texture(clay, sand, silt)
        notes.append("soil_type DERIVED from SoilGrids texture via USDA class")

    notes.append("phosphorus, potassium, moisture: NOT_AVAILABLE (not provided by SoilGrids)")
    result["unit_note"] = "; ".join(notes)
    return result
