"""Explainable weighted crop-suitability engine (spec sections 20 and 46).

score = Σ weight_i × score_i − risk penalty, normalized to 0–100
Weights configurable via RECOMMENDER_WEIGHTS env (config.settings.weights).
Every factor records value + source + human-readable reason → explainable.
Missing data is reported, never invented; predictions are never observations.
"""
from __future__ import annotations

from typing import Any

from ..config import settings
from .. import provenance as src

DEFAULT_WEIGHTS = {
    "soil": 0.15, "ph": 0.15, "temp": 0.15, "rainfall": 0.12,
    "water": 0.08, "season": 0.12, "location": 0.05,
    "market": 0.13, "risk": 0.05,
}


def _lin(value: float, lo: float, hi: float, tol: float) -> float:
    """100 inside [lo,hi]; linearly falls to 0 over `tol` units outside."""
    if value is None:
        return 0.0
    if lo <= value <= hi:
        return 100.0
    if value < lo:
        return max(0.0, 100.0 * (1 - (lo - value) / max(tol, 1e-9)))
    return max(0.0, 100.0 * (1 - (value - hi) / max(tol, 1e-9)))


def _texture_score(suitable_text: str, soil_type: str | None) -> float:
    if not suitable_text or not soil_type:
        return 0.0
    suit = suitable_text.lower()
    soil = soil_type.lower()
    tokens = ["clay", "loam", "silt", "sand"]
    matched = [t for t in tokens if t in suit and t in soil]
    if matched:
        return 100.0 if "loam" in matched or len(matched) >= 2 else 75.0
    return 40.0    # not matching known suitable families — not a hard zero


def score_crops(crops: list[dict], env: dict) -> dict:
    """Rank crops for the given environment; returns best + full ranking.

    env keys:
      soil_type, ph, temperature, rainfall_mm (recent 14d), forecast_rain_mm,
      season, irrigation_source, market_price_modal (dict crop->price), risks
    """
    weights = settings.weights or DEFAULT_WEIGHTS
    season = env.get("season")
    price_map: dict[str, float] = env.get("market_price_modal") or {}
    max_price = max(price_map.values()) if price_map else None
    risk_rows = env.get("risks") or []
    worst_risk = "NONE"
    for r in risk_rows:
        lvl = (r.get("risk_level") or "LOW").upper()
        if lvl == "HIGH":
            worst_risk = "HIGH"
        elif lvl == "MEDIUM" and worst_risk != "HIGH":
            worst_risk = "MEDIUM"
        elif lvl == "LOW" and worst_risk == "NONE":
            worst_risk = "LOW"
    risk_penalty = {"NONE": 0.0, "LOW": 3.0, "MEDIUM": 8.0, "HIGH": 15.0}[worst_risk]

    ranking: list[dict] = []
    missing_env = [k for k, v in {
        "soil_type": env.get("soil_type"), "ph": env.get("ph"),
        "temperature": env.get("temperature"), "rainfall": env.get("rainfall_mm"),
    }.items() if v is None]

    for crop in crops:
        factors: dict[str, Any] = {}
        reasons: list[str] = []
        warnings: list[str] = []
        used_sources: dict[str, str] = {}
        present = 0
        total = 8

        # 1. Soil compatibility
        st = env.get("soil_type")
        s_score = _texture_score(crop.get("suitable_soil_type") or "", st)
        if st:
            present += 1
            used_sources["soil"] = src.SOILGRIDS
            if s_score >= 90:
                reasons.append(f"Suitable soil type ({st} for {crop['crop_name']})")
            elif s_score >= 70:
                reasons.append(f"Acceptable soil type ({st})")
            else:
                warnings.append(f"Soil type {st} is not the preferred soil for {crop['crop_name']}")
        else:
            warnings.append("Soil type unavailable — soil factor skipped")
        factors["soil"] = {"score": s_score, "value": st}

        # 2. pH compatibility
        ph = env.get("ph")
        if ph is not None:
            present += 1
            lo, hi = crop.get("min_ph"), crop.get("max_ph")
            p_score = _lin(float(ph), float(lo or 0), float(hi or 0), 1.5)
            used_sources["ph"] = src.SOILGRIDS
            if p_score >= 90:
                reasons.append(f"Suitable pH ({ph} within {lo}-{hi})")
            elif p_score < 50:
                warnings.append(f"pH {ph} outside preferred {lo}-{hi} for {crop['crop_name']}")
            factors["ph"] = {"score": p_score, "value": ph, "range": [lo, hi]}
        else:
            warnings.append("Soil pH unavailable — pH factor skipped")
            factors["ph"] = {"score": None, "value": None}

        # 3. Temperature compatibility
        temp = env.get("temperature")
        if temp is not None:
            present += 1
            t_score = _lin(float(temp), float(crop.get("min_temp_c") or 0),
                           float(crop.get("max_temp_c") or 0), 8.0)
            used_sources["temp"] = src.OPEN_METEO
            if t_score >= 90:
                reasons.append(f"Suitable temperature ({temp}°C)")
            elif t_score < 50:
                warnings.append(f"Temperature {temp}°C near/outside {crop['temperature_requirement']}")
            factors["temp"] = {"score": t_score, "value": temp,
                               "range": [crop.get("min_temp_c"), crop.get("max_temp_c")]}
        else:
            warnings.append("Temperature unavailable — temperature factor skipped")
            factors["temp"] = {"score": None, "value": None}

        # 4. Rainfall compatibility (recent observed + forecast as current signal)
        rain = env.get("rainfall_mm")
        fc = env.get("forecast_rain_mm")
        signal = None
        if rain is not None or fc is not None:
            signal = (rain or 0) + (fc or 0)
            present += 1
            lo = float(crop.get("min_rainfall_mm") or 0)
            hi = float(crop.get("max_rainfall_mm") or lo + 400)
            # signal is 14-day observed+forecast; season-total need scaled ~2x
            scaled = signal * 2.0
            r_score = _lin(scaled, lo, hi, 400.0)
            used_sources["rainfall"] = src.OPEN_METEO
            if r_score >= 90:
                reasons.append(f"Suitable rainfall ({signal:.0f} mm observed+forecast)")
            elif r_score < 50:
                warnings.append(f"Rainfall {signal:.0f} mm (14d) is low for {crop['crop_name']}"
                                f" (needs {lo:.0f}-{hi:.0f} mm/season)")
            factors["rainfall"] = {"score": r_score, "value_mm": signal, "range_mm": [lo, hi]}
        else:
            warnings.append("Rainfall data unavailable — rainfall factor skipped")
            factors["rainfall"] = {"score": None, "value": None}

        # 5. Water requirement vs known irrigation
        irrig = (env.get("irrigation_source") or "").strip().lower()
        wr = float(crop.get("water_requirement") or 0)
        if irrig:
            present += 1
            if irrig == "rainfed":
                w_score = 100.0 if wr <= 500 else (60.0 if wr <= 800 else 25.0)
                if w_score < 60:
                    warnings.append(f"{crop['crop_name']} needs {wr:.0f} mm but farm is rainfed")
                else:
                    reasons.append(f"Water requirement fits rainfed system ({wr:.0f} mm)")
            else:
                w_score = 100.0
                reasons.append(f"Irrigation source available ({irrig}) for {wr:.0f} mm need")
            used_sources["water"] = src.USER_ENTERED
            factors["water"] = {"score": w_score, "crop_mm": wr, "irrigation": irrig}
        else:
            w_score = 60.0    # neutral — no claim either way
            warnings.append("Irrigation source unknown — neutral water score used")
            factors["water"] = {"score": w_score, "crop_mm": wr, "irrigation": None}
            total -= 1        # don't penalize confidence for data we never asked

        # 6. Current agricultural season
        ct = (crop.get("crop_type") or "").lower()
        if season:
            present += 1
            s_match = season.lower()
            if s_match in ct:
                se_score, why = 100.0, f"Recommended sowing season matches ({season})"
            elif "whole year" in ct:
                se_score, why = 80.0, "Can be grown year-round"
            else:
                se_score, why = 45.0, f"{crop['crop_name']} is a {crop['crop_type']} crop"
                warnings.append(f"{crop['crop_name']} is normally grown in {crop['crop_type']}, current season is {season}")
            if se_score >= 80:
                reasons.append(why)
            used_sources["season"] = src.DERIVED
            factors["season"] = {"score": se_score, "value": season}
        else:
            warnings.append("Season unavailable — season factor skipped")
            factors["season"] = {"score": None, "value": None}

        # 7. Location suitability (climatic fit at this location, derived)
        temp_sc = (factors["temp"] or {}).get("score")
        rain_sc = (factors["rainfall"] or {}).get("score")
        if temp_sc is not None and rain_sc is not None:
            present += 1
            loc_score = 0.5 * (temp_sc + rain_sc)
            used_sources["location"] = src.DERIVED
            factors["location"] = {"score": loc_score,
                                   "note": "climatic fit at parcel centroid"}
        else:
            loc_score = None
            factors["location"] = {"score": None,
                                   "note": "insufficient climate data"}

        # 8. Market opportunity
        pname = (crop.get("crop_name") or "").lower()
        price = price_map.get(pname)
        if price is not None and max_price:
            present += 1
            m_score = 40.0 + 60.0 * (price / max_price)
            used_sources["market"] = src.AGMARKNET
            reasons.append(f"Current modal price Rs {price:.0f} at nearby market")
            factors["market"] = {"score": m_score, "modal_price": price}
        else:
            m_score = 60.0    # neutral, explicitly flagged
            warnings.append("Market price unavailable — neutral market score used")
            total -= 1
            factors["market"] = {"score": m_score, "modal_price": None}

        # Compose weighted score
        def w(name: str, value: float | None) -> float:
            if value is None:
                return 0.0
            return weights.get(name, DEFAULT_WEIGHTS[name]) * value

        raw = (w("soil", factors["soil"]["score"])
               + w("ph", (factors["ph"] or {}).get("score"))
               + w("temp", (factors["temp"] or {}).get("score"))
               + w("rainfall", (factors["rainfall"] or {}).get("score"))
               + w("water", factors["water"]["score"])
               + w("season", (factors["season"] or {}).get("score"))
               + w("location", loc_score)
               + w("market", m_score))
        score = max(0.0, min(100.0, raw - weights.get("risk", 0.05) * risk_penalty))

        # Confidence reflects both score AND how much real data was available
        completeness = present / max(total, 1)
        confidence = round(score * completeness, 2)

        if worst_risk != "NONE":
            warnings.append(f"Regional {worst_risk} risk factored into score")

        ranking.append({
            "crop_id": crop.get("crop_id"),
            "crop_name": crop.get("crop_name"),
            "crop_type": crop.get("crop_type"),
            "growing_duration": crop.get("growing_duration"),
            "suitability_score": round(score, 2),
            "confidence_score": confidence,
            "factors": factors,
            "reasons": reasons,
            "warnings": warnings,
            "sources": used_sources,
            "data_completeness": round(completeness, 2),
        })

    ranking.sort(key=lambda r: r["suitability_score"], reverse=True)

    insufficient = len(ranking) > 0 and ranking[0]["data_completeness"] < 0.5
    result = {
        "ranking": ranking,
        "best": ranking[0] if ranking else None,
        "weights": weights,
        "missing_environment": missing_env,
        "insufficient_data": insufficient,
        "message": (
            "Insufficient data for a high-confidence recommendation. Missing: "
            + ", ".join(missing_env)
            if insufficient else None
        ),
        "source": src.MODEL_PREDICTION,
    }
    return result
