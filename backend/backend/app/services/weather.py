"""Weather via Open-Meteo (no API key): CURRENT, FORECAST and HISTORICAL rows.

Google Weather is not offered as a standalone public Maps Platform API, so the
spec-permitted "reliable weather/climate provider" (Open-Meteo) is used.
Live data only — never fabricated.
"""
from __future__ import annotations

from datetime import date, timedelta

import httpx

from ..config import settings
from .. import provenance as src

TIMEOUT = settings.external_timeout_seconds
RETRIES = settings.external_retries


async def fetch_weather(lat: float, lng: float) -> dict:
    """Returns CURRENT / FORECAST / HISTORICAL dicts + honest status."""
    out = {"status": "NOT_AVAILABLE", "source": src.NOT_AVAILABLE,
           "current": None, "forecast": None, "historical": None}

    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": lat, "longitude": lng,
        "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
        "daily": "precipitation_sum,temperature_2m_max,temperature_2m_min,wind_speed_10m_max",
        "past_days": 7,
        "forecast_days": 7,
        "timezone": "auto",
    }

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        data = None
        for attempt in range(RETRIES + 1):
            try:
                r = await client.get(url, params=params)
                if r.status_code == 200:
                    data = r.json()
                    break
            except Exception:
                if attempt == RETRIES:
                    return out

    if not data:
        return out

    out["status"] = "OK"
    out["source"] = src.OPEN_METEO

    cur = data.get("current", {}) or {}
    daily = data.get("daily", {}) or {}
    times: list[str] = daily.get("time", []) or []
    today = date.today().isoformat()

    # CURRENT — server runtime date (never hard-coded)
    if cur:
        today_rain = None
        if today in times:
            idx = times.index(today)
            precip = daily.get("precipitation_sum") or []
            if idx < len(precip):
                today_rain = precip[idx]
        out["current"] = {
            "record_date": today,
            "data_type": "CURRENT",
            "temperature": cur.get("temperature_2m"),
            "rainfall": today_rain,
            "humidity": cur.get("relative_humidity_2m"),
            "wind_speed": cur.get("wind_speed_10m"),
            "confidence": 0.9,
        }

    # FORECAST — next 7 days
    future = [(t, i) for i, t in enumerate(times) if t > today]
    if future:
        temps, rains, hums, winds = [], [], [], []
        tmax = daily.get("temperature_2m_max") or []
        tmin = daily.get("temperature_2m_min") or []
        prcp = daily.get("precipitation_sum") or []
        wmax = daily.get("wind_speed_10m_max") or []
        for _, i in future:
            if i < len(tmax) and i < len(tmin):
                temps.append((tmax[i] + tmin[i]) / 2)
            if i < len(prcp):
                rains.append(prcp[i] or 0)
            if i < len(wmax):
                winds.append(wmax[i] or 0)
        if cur.get("relative_humidity_2m") is not None:
            hums.append(cur["relative_humidity_2m"])
        out["forecast"] = {
            "record_date": (date.today() + timedelta(days=1)).isoformat(),
            "data_type": "FORECAST",
            "temperature": round(sum(temps) / len(temps), 2) if temps else None,
            "rainfall": round(sum(rains), 2) if rains else None,   # 7-day total, mm
            "humidity": round(sum(hums) / len(hums), 2) if hums else None,
            "wind_speed": round(max(winds), 2) if winds else None,
            "confidence": 0.8,
        }

    # HISTORICAL — previous 7 observed days (past_days=7 minus today)
    past = [(t, i) for i, t in enumerate(times) if t < today]
    if past:
        temps, rains, winds = [], [], []
        tmax = daily.get("temperature_2m_max") or []
        tmin = daily.get("temperature_2m_min") or []
        prcp = daily.get("precipitation_sum") or []
        wmax = daily.get("wind_speed_10m_max") or []
        for _, i in past:
            if i < len(tmax) and i < len(tmin):
                temps.append((tmax[i] + tmin[i]) / 2)
            if i < len(prcp):
                rains.append(prcp[i] or 0)
            if i < len(wmax):
                winds.append(wmax[i] or 0)
        out["historical"] = {
            "record_date": (date.today() - timedelta(days=1)).isoformat(),
            "data_type": "HISTORICAL",
            "temperature": round(sum(temps) / len(temps), 2) if temps else None,
            "rainfall": round(sum(rains), 2) if rains else None,   # 7-day total, mm
            "humidity": cur.get("relative_humidity_2m"),
            "wind_speed": round(max(winds), 2) if winds else None,
            "confidence": 0.85,
        }

    if not any(out[k] for k in ("current", "forecast", "historical")):
        out["status"] = "NOT_AVAILABLE"
    return out
