"""Market prices from official government open data (data.gov.in AGMARKNET).

Requires DATA_GOV_API_KEY (free at https://api.data.gov.in — key shows exactly
where it must be added in .env). Without a key prices are NOT_AVAILABLE and the
pipeline continues honestly — sample/random prices are never used.
"""
from __future__ import annotations

from datetime import date

import httpx

from ..config import settings
from .. import provenance as src

# data.gov.in "Current Daily Price of Various Commodities from Various Markets (Mandi)"
AGMARKNET_RESOURCE = "9ef84268-d588-465a-a308-a864a43d0070"
TIMEOUT = settings.external_timeout_seconds
RETRIES = settings.external_retries

# Our crop master -> AGMARKNET commodity display names
CROP_TO_AGMARKNET = {
    "rice": "Rice", "wheat": "Wheat", "maize": "Maize", "groundnut": "Groundnut",
    "cotton": "Cotton", "sugarcane": "Sugar cane", "soybean": "Soybean",
    "chickpea (gram)": "Gram", "mustard": "Mustard",
    "pigeon pea (tur)": "Tur", "onion": "Onion", "tomato": "Tomato",
    "pearl millet (bajra)": "Bajra", "potato": "Potato",
}


async def fetch_prices(crop_name: str, market_name: str | None) -> dict:
    """Latest official mandi price rows for a crop (optionally at one market)."""
    out = {"status": "NOT_AVAILABLE", "source": src.NOT_AVAILABLE, "prices": []}
    if not settings.data_gov_api_key:
        out["detail"] = "DATA_GOV_API_KEY not configured"
        return out

    commodity = CROP_TO_AGMARKNET.get(crop_name.strip().lower())
    if not commodity:
        out["detail"] = f"No AGMARKNET commodity mapping for '{crop_name}'"
        return out

    params = {
        "api-key": settings.data_gov_api_key,
        "format": "json",
        "limit": "20",
        "sort[0][arrival_date]": "desc",
        "filters[commodity]": commodity,
    }
    if market_name:
        params["filters[market]"] = market_name

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        data = None
        for attempt in range(RETRIES + 1):
            try:
                r = await client.get(
                    f"https://api.data.gov.in/resource/{AGMARKNET_RESOURCE}",
                    params=params,
                )
                if r.status_code == 200:
                    data = r.json()
                    break
            except Exception:
                if attempt == RETRIES:
                    return out

    if not data:
        out["detail"] = "data.gov.in unreachable"
        return out

    records = data.get("records") or []
    if not records:
        out["detail"] = "no official price rows for this crop/market"
        return out

    for rec in records:
        try:
            modal = float(rec.get("modal_price") or 0) or None
            mn = float(rec.get("min_price") or 0) or None
            mx = float(rec.get("max_price") or 0) or None
        except (TypeError, ValueError):
            continue
        if modal is None and mn is None and mx is None:
            continue
        out["prices"].append({
            "price_date": (rec.get("arrival_date") or date.today().isoformat()),
            "minimum_price": mn,
            "maximum_price": mx,
            "modal_price": modal,
            "market_name": rec.get("market"),
            "state": rec.get("state"),
            "district": rec.get("district"),
            "quality_grade": rec.get("grade") or None,
        })

    if out["prices"]:
        out["status"] = "OK"
        out["source"] = src.AGMARKNET
        out["dataset"] = src.DATA_GOV_IN
    return out
