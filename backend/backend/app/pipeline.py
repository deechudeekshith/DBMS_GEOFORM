"""Complete onboarding pipeline (spec section 40) — 28 steps, ONE transaction.

Every external call is failure-isolated: the pipeline continues and marks the
source NOT_AVAILABLE. Nothing is ever fabricated (spec section 37).
Critical failure => ROLLBACK, no half-created farmer profile (section 41).
"""
from __future__ import annotations

import json
from datetime import date, datetime
from typing import Any

from . import provenance as src
from .config import settings
from .db import insert_returning, transaction
from .geometry import GeometryError, compute_geometry
from .schemas import OnboardingRequest
from .services import markets as markets_svc
from .services import prices as prices_svc
from .services import recommender
from .services import risk as risk_svc
from .services import schemes as schemes_svc
from .services import season as season_svc
from .services import soil as soil_svc
from .services import weather as weather_svc
from .services.location import get_elevation, reverse_geocode
from .services.validator import (
    clean_elevation_response,
    clean_location_response,
    clean_markets_response,
    clean_risk_response,
    clean_schemes_response,
    clean_soil_response,
    clean_weather_response,
    validate_and_clean_coordinates,
)

IRRIGATION_SOURCES = {"well", "river", "reservoir", "borewell", "rainfed", "other"}
IRRIGATION_METHODS = {"drip", "sprinkler", "flood", "furrow"}


class PipelineError(Exception):
    """Fatal pipeline error -> transaction rolled back."""


def _status(source: str, status: str) -> dict:
    return {"source": source, "status": status}


async def run_onboarding(req: OnboardingRequest) -> dict:
    """Execute steps 1-28. Returns the full onboarding response."""
    today = date.today()                     # backend/server clock (never hard-coded)
    now_ts = datetime.now().isoformat(timespec="seconds")
    sources: list[dict] = []

    # STEP 1: validate farmer (Pydantic already validated; re-check minimum data)
    farmer = req.farmer
    if not farmer.name or not farmer.phone:
        raise PipelineError("Farmer name and phone are required.")

    # STEPS 2-7: polygon validation, area, perimeter, centroid, SDO_GEOMETRY
    try:
        geo = compute_geometry(req.points)
    except GeometryError as e:
        raise PipelineError(str(e)) from e

    # STEP 8: reverse geocoding (centroid)
    loc_raw = await reverse_geocode(geo.centroid_lat, geo.centroid_lng)
    loc = clean_location_response(loc_raw)
    sources.append(_status(loc["source"], loc["status"]))

    # STEP 9: elevation
    elev_raw = await get_elevation(geo.centroid_lat, geo.centroid_lng)
    elev = clean_elevation_response(elev_raw)
    sources.append(_status(elev["source"], elev["status"]))

    # STEP 10: soil data
    soil_raw = await soil_svc.fetch_soil(geo.centroid_lat, geo.centroid_lng)
    soil = clean_soil_response(soil_raw)
    sources.append(_status(soil["source"], soil["status"]))

    # STEPS 11-12: weather (current / forecast / historical)
    weather_raw = await weather_svc.fetch_weather(geo.centroid_lat, geo.centroid_lng)
    weather = clean_weather_response(weather_raw)
    sources.append(_status(weather["source"], weather["status"]))

    # STEP 13: agricultural season from server date
    season_info = season_svc.determine(today)
    sources.append(_status(src.DERIVED, season_info["season"]))

    # STEP 14: load candidate crops (master reference table)
    with transaction() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT crop_id, crop_name, crop_type, scientific_name, growing_duration, "
            "       water_requirement, temperature_requirement, suitable_soil_type, "
            "       min_ph, max_ph, rainfall_requirement, temperature_req_suitability, "
            "       suitability_score, min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm "
            "FROM crop ORDER BY crop_id"
        )
        cols = [d[0].lower() for d in cur.description]
        crops = [dict(zip(cols, row)) for row in cur.fetchall()]
        cur.close()
    if not crops:
        raise PipelineError("Crop master table is empty — run db/seed_crops.sql first.")

    # Weather/soil summary for the engine
    cur_w = weather.get("current") or {}
    fc_w = weather.get("forecast") or {}
    hist_w = weather.get("historical") or {}
    rainfall_14d = None
    if hist_w.get("rainfall") is not None or fc_w.get("rainfall") is not None:
        rainfall_14d = (hist_w.get("rainfall") or 0) + (fc_w.get("rainfall") or 0)

    # STEP 22 (early): risk assessment feeds the recommender penalty
    crop_rain_need = None
    risk_raw = risk_svc.assess_risk(weather, crop_req_mm=crop_rain_need)
    risk = clean_risk_response(risk_raw)
    sources.append(_status(risk["source"], risk["status"]))

    # STEPS 15-16: calculate suitability + select best crop
    env = {
        "soil_type": soil.get("soil_type"),
        "ph": soil.get("ph"),
        "temperature": cur_w.get("temperature") or fc_w.get("temperature"),
        "rainfall_mm": rainfall_14d,
        "forecast_rain_mm": fc_w.get("rainfall"),
        "season": season_info["season"],
        "irrigation_source": req.optional_answers.irrigation_source,
        "market_price_modal": {},     # filled after market step (pass 1 has no prices)
        "risks": risk.get("risks", []),
    }
    rec_pass1 = recommender.score_crops(crops, env)

    # STEP 17: nearby agricultural markets
    markets_raw = await markets_svc.find_markets(
        geo.centroid_lat, geo.centroid_lng, loc.get("district"), loc.get("state")
    )
    markets = clean_markets_response(markets_raw)
    sources.append(_status(markets["source"], markets["status"]))

    # STEP 18-20: market prices + distance + travel time
    best = rec_pass1.get("best")
    price_data = {"status": "NOT_AVAILABLE", "source": src.NOT_AVAILABLE, "prices": []}
    if best:
        price_data = await prices_svc.fetch_prices(best["crop_name"], None)
    sources.append(_status(price_data["source"], price_data["status"]))

    # Pass 2 with real prices if we got any
    if price_data["prices"] and best:
        price_map: dict[str, float] = {}
        for p in price_data["prices"]:
            if p.get("modal_price"):
                price_map.setdefault(best["crop_name"].lower(), float(p["modal_price"]))
        env["market_price_modal"] = price_map
        rec_pass1 = recommender.score_crops(crops, env)
        best = rec_pass1.get("best")

    # STEP 21: government schemes
    schemes_raw = schemes_svc.discover_schemes(loc.get("country"))
    schemes = clean_schemes_response(schemes_raw, loc.get("country"))
    sources.append(_status(schemes["source"], schemes["status"]))

    if not best:
        raise PipelineError("No crops available for recommendation.")

    # STEP 23-25: recommendation, crop season, report data (built below)
    crop_season_dates = season_svc.season_dates(
        season_info["season"], best.get("growing_duration") or 0, today
    )
    recommendation_text = (
        f"{best['crop_name']} is recommended for this land with a suitability score "
        f"of {best['suitability_score']}%. " + " ".join(best["reasons"][:5])
    )
    if rec_pass1["insufficient_data"]:
        recommendation_text += " NOTE: " + (rec_pass1["message"] or "")

    # ------------------------------------------------------------------
    # STEPS 26-27: insert valid records inside ONE transaction, then COMMIT
    # ------------------------------------------------------------------
    try:
        with transaction() as conn:
            # --- FARMER ---
            farmer_id = insert_returning(
                conn,
                "INSERT INTO farmer (farmer_id, name, phone, email) "
                "VALUES (seq_farmer.NEXTVAL, :name, :phone, :email) "
                "RETURNING farmer_id INTO :new_id",
                {"name": farmer.name, "phone": farmer.phone, "email": farmer.email},
            )

            # --- LAND_PARCEL (SDO_GEOMETRY + derived attributes) ---
            parcel_id = insert_returning(
                conn,
                "INSERT INTO land_parcel (parcel_id, farmer_id, boundary_geometry, area, "
                "  latitude, longitude, elevation, village, district, state, country, "
                "  location_name, perimeter_km, location_source, elevation_source) "
                "VALUES (seq_land_parcel.NEXTVAL, :farmer_id, " + geo.sdo_sql + ", "
                "  :area, :lat, :lng, :elev, :village, :district, :state, :country, "
                "  :locname, :perim, :locsrc, :elevsrc) "
                "RETURNING parcel_id INTO :new_id",
                {
                    "farmer_id": farmer_id, "area": geo.area_ha,
                    "lat": geo.centroid_lat, "lng": geo.centroid_lng,
                    "elev": elev.get("elevation_m"),
                    "village": loc.get("village"), "district": loc.get("district"),
                    "state": loc.get("state"), "country": loc.get("country"),
                    "locname": loc.get("location_name"),
                    "perim": geo.perimeter_km,
                    "locsrc": loc.get("source") or src.NOT_AVAILABLE,
                    "elevsrc": elev.get("source") or src.NOT_AVAILABLE,
                },
            )

            # --- SOIL_PROFILE (only when real data exists) ---
            if soil.get("status") == "OK":
                insert_returning(
                    conn,
                    "INSERT INTO soil_profile (soil_profile_id, parcel_id, sample_date, "
                    "  soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, "
                    "  moisture, source, is_estimated, confidence, unit_note) "
                    "VALUES (seq_soil_profile.NEXTVAL, :parcel_id, :sample_date, "
                    "  :soil_type, :ph, :oc, :n, :p, :k, :moisture, :source, 1, :conf, :note) "
                    "RETURNING soil_profile_id INTO :new_id",
                    {
                        "parcel_id": parcel_id, "sample_date": today,
                        "soil_type": soil.get("soil_type"),
                        "ph": soil.get("ph"), "oc": soil.get("organic_carbon"),
                        "n": soil.get("nitrogen"),
                        # P and K: SoilGrids does not provide them -> NULL (NOT fabricated)
                        "p": None, "k": None, "moisture": None,
                        "source": soil.get("source"), "conf": soil.get("confidence"),
                        "note": (soil.get("unit_note") or "")
                                + " | phosphorus, potassium, moisture: NOT_AVAILABLE "
                                  "(not provided by SoilGrids)",
                    },
                )

            # --- WEATHER_DATA (real rows only) ---
            for block in (weather.get("current"), weather.get("forecast"),
                          weather.get("historical")):
                if not block:
                    continue
                insert_returning(
                    conn,
                    "INSERT INTO weather_data (weather_id, parcel_id, record_date, data_type, "
                    "  temperature, rainfall, humidity, wind_speed, source, confidence) "
                    "VALUES (seq_weather_data.NEXTVAL, :parcel_id, :rd, :dt, :t, :r, :h, :w, "
                    "  :src, :conf) RETURNING weather_id INTO :new_id",
                    {
                        "parcel_id": parcel_id,
                        "rd": datetime.strptime(block["record_date"], "%Y-%m-%d").date(),
                        "dt": block["data_type"], "t": block.get("temperature"),
                        "r": block.get("rainfall"), "h": block.get("humidity"),
                        "w": block.get("wind_speed"),
                        "src": weather.get("source"), "conf": block.get("confidence"),
                    },
                )

            # --- CROP_SEASON (recommended crop; derived from runtime date) ---
            crop_season_id = insert_returning(
                conn,
                "INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, "
                "  sowing_date, harvest_date) "
                "VALUES (seq_crop_season.NEXTVAL, :parcel_id, :crop_id, :season, :year, "
                "  TO_DATE(:sow,'YYYY-MM-DD'), TO_DATE(:har,'YYYY-MM-DD')) "
                "RETURNING crop_season_id INTO :new_id",
                {
                    "parcel_id": parcel_id, "crop_id": best["crop_id"],
                    "season": crop_season_dates["season"], "year": crop_season_dates["year"],
                    "sow": crop_season_dates["sowing_date"],
                    "har": crop_season_dates["harvest_date"],
                },
            )

            # --- Optional USER-ENTERED records (only when the farmer answered) ---
            opt = req.optional_answers
            if opt.irrigation_source and opt.irrigation_source.strip().lower() in IRRIGATION_SOURCES:
                insert_returning(
                    conn,
                    "INSERT INTO irrigation (irrigation_id, parcel_id, source_type, method, "
                    "  irrigation_date, data_source) "
                    "VALUES (seq_irrigation.NEXTVAL, :parcel_id, :stype, :method, :dt, :src) "
                    "RETURNING irrigation_id INTO :new_id",
                    {
                        "parcel_id": parcel_id,
                        "stype": opt.irrigation_source.strip().title(),
                        "method": (opt.irrigation_method.strip().title()
                                   if opt.irrigation_method
                                   and opt.irrigation_method.strip().lower() in IRRIGATION_METHODS
                                   else None),
                        "dt": today, "src": src.USER_ENTERED,
                    },
                )
            if opt.pest_info and opt.pest_info.strip():
                insert_returning(
                    conn,
                    "INSERT INTO pest_observation (observation_id, parcel_id, pest_name, "
                    "  pest_description, observation_date, observation_status) "
                    "VALUES (seq_pest_obs.NEXTVAL, :parcel_id, :pname, :pdesc, :dt, 'OBSERVED') "
                    "RETURNING observation_id INTO :new_id",
                    {"parcel_id": parcel_id, "pname": opt.pest_info.strip()[:100],
                     "pdesc": opt.pest_info.strip(), "dt": today},
                )
            if opt.input_usage and "," in opt.input_usage:
                parts = [p.strip() for p in opt.input_usage.split(",")]
                if len(parts) >= 3:
                    insert_returning(
                        conn,
                        "INSERT INTO input_usage (usage_id, parcel_id, crop_season_id, "
                        "  input_name, input_type, unit, quantity, usage_date, cost, data_source) "
                        "VALUES (seq_input_usage.NEXTVAL, :parcel_id, :csid, :name, :itype, "
                        "  :unit, :qty, :dt, :cost, :src) RETURNING usage_id INTO :new_id",
                        {
                            "parcel_id": parcel_id, "csid": None,   # actual usage, not tied to recommendation
                            "name": parts[0][:120], "itype": "Other",
                            "unit": parts[2][:30] if len(parts) > 2 else None,
                            "qty": float(parts[1]) if _isnum(parts[1]) else None,
                            "dt": today,
                            "cost": float(parts[4]) if len(parts) > 4 and _isnum(parts[4]) else None,
                            "src": src.USER_ENTERED,
                        },
                    )

            # --- MARKET + MARKET_PRICE + CROP_MARKET_PRICE ---
            market_ids: list[tuple[int, str]] = []
            for m in markets.get("markets", []):
                mid = insert_returning(
                    conn,
                    "INSERT INTO market (market_id, parcel_id, market_name, latitude, longitude, "
                    "  district, state, distance_km, travel_time, distance_source, place_source) "
                    "VALUES (seq_market.NEXTVAL, :parcel_id, :name, :lat, :lng, :dist, :state, "
                    "  :km, :mins, :dsrc, :psrc) RETURNING market_id INTO :new_id",
                    {
                        "parcel_id": parcel_id, "name": m["market_name"],
                        "lat": m.get("latitude"), "lng": m.get("longitude"),
                        "dist": m.get("district"), "state": m.get("state"),
                        "km": m.get("distance_km"), "mins": m.get("travel_time"),
                        "dsrc": m.get("distance_source"), "psrc": m.get("place_source"),
                    },
                )
                market_ids.append((mid, m["market_name"]))

            for p in price_data.get("prices", []):
                # Link price to a discovered market when names match (no misattribution)
                target_id = None
                for mid, mname in market_ids:
                    if mname and p.get("market_name") and \
                       mname.strip().lower() in p["market_name"].strip().lower():
                        target_id = mid
                        break
                if target_id is None:
                    # Official price row from another mandi -> honest extra market row
                    # only when its state matches the parcel state (regional relevance).
                    pstate = (p.get("state") or "").strip().lower()
                    if not pstate or pstate != (loc.get("state") or "").strip().lower():
                        continue
                    target_id = insert_returning(
                        conn,
                        "INSERT INTO market (market_id, parcel_id, market_name, latitude, "
                        "  longitude, district, state, distance_km, travel_time, "
                        "  distance_source, place_source) "
                        "VALUES (seq_market.NEXTVAL, :parcel_id, :name, NULL, NULL, :dist, "
                        "  :state, NULL, NULL, 'NOT_AVAILABLE', 'AGMARKNET') "
                        "RETURNING market_id INTO :new_id",
                        {"parcel_id": parcel_id,
                         "name": (p.get("market_name") or "AGMARKNET mandi")[:150],
                         "dist": p.get("district"), "state": p.get("state")},
                    )
                    market_ids.append((target_id, p.get("market_name") or ""))

                price_id = insert_returning(
                    conn,
                    "INSERT INTO market_price (price_id, market_id, crop_id, price_date, "
                    "  minimum_price, maximum_price, modal_price, source) "
                    "VALUES (seq_market_price.NEXTVAL, :mid, :cid, "
                    "  TO_DATE(:pdate,'YYYY-MM-DD'), :mn, :mx, :modal, :src) "
                    "RETURNING price_id INTO :new_id",
                    {
                        "mid": target_id, "cid": best["crop_id"],
                        "pdate": str(p["price_date"])[:10],
                        "mn": p.get("minimum_price"), "mx": p.get("maximum_price"),
                        "modal": p.get("modal_price"),
                        "src": price_data.get("source"),
                    },
                )
                if p.get("modal_price") or p.get("minimum_price"):
                    insert_returning(
                        conn,
                        "INSERT INTO crop_market_price (crop_market_id, crop_id, market_id, "
                        "  price_date, price, quality_grade, source) "
                        "VALUES (seq_crop_market_px.NEXTVAL, :cid, :mid, "
                        "  TO_DATE(:pdate,'YYYY-MM-DD'), :price, :grade, :src) "
                        "RETURNING crop_market_id INTO :new_id",
                        {
                            "cid": best["crop_id"], "mid": target_id,
                            "pdate": str(p["price_date"])[:10],
                            "price": p.get("modal_price") or p.get("minimum_price"),
                            "grade": p.get("quality_grade"),
                            "src": price_data.get("source"),
                        },
                    )

            # --- FARMER_SCHEME (AVAILABLE, never claimed eligible) ---
            for s in schemes.get("schemes", []):
                cur = conn.cursor()
                cur.execute("SELECT scheme_id FROM scheme_catalog WHERE scheme_name = :sname", {"sname": s["scheme_name"]})
                sc_row = cur.fetchone()
                sc_id = sc_row[0] if sc_row else None
                cur.close()
                insert_returning(
                    conn,
                    "INSERT INTO farmer_scheme (farmer_scheme_id, farmer_id, scheme_id, scheme_name, "
                    "  scheme_description, eligibility, benefit, status, benefit_amount, "
                    "  active_status, source) "
                    "VALUES (seq_farmer_scheme.NEXTVAL, :fid, :scid, :sname, :sdesc, :elig, :sbenefit, "
                    "  'AVAILABLE', :amount, 'ACTIVE', :src) "
                    "RETURNING farmer_scheme_id INTO :new_id",
                    {
                        "fid": farmer_id, "scid": sc_id, "sname": s["scheme_name"],
                        "sdesc": s.get("scheme_description"), "elig": s.get("eligibility"),
                        "sbenefit": s.get("benefit"), "amount": s.get("benefit_amount"),
                        "src": schemes.get("source"),
                    },
                )

            # --- RECOMMENDATION ---
            factors_json = json.dumps({
                "weights": rec_pass1["weights"],
                "factors": best["factors"],
                "reasons": best["reasons"],
                "warnings": best["warnings"],
                "sources": best["sources"],
                "missing_environment": rec_pass1["missing_environment"],
                "data_completeness": best["data_completeness"],
                "ranking_top3": [
                    {"crop": r["crop_name"], "score": r["suitability_score"]}
                    for r in rec_pass1["ranking"][:3]
                ],
            }, default=str)
            insert_returning(
                conn,
                "INSERT INTO recommendation (recommendation_id, parcel_id, "
                "  recommendation_type, recommendation_date, recommendation_text, "
                "  confidence_score, factors, is_implemented) "
                "VALUES (seq_recommendation.NEXTVAL, :parcel_id, 'CROP_RECOMMENDATION', "
                "  :rdate, :text, :conf, :factors, 0) "
                "RETURNING recommendation_id INTO :new_id",
                {
                    "parcel_id": parcel_id, "rdate": today,
                    "text": recommendation_text[:4000],
                    "conf": best["confidence_score"], "factors": factors_json,
                },
            )

            # --- DISASTER (predicted risk rows only) ---
            for r in risk.get("risks", []):
                insert_returning(
                    conn,
                    "INSERT INTO disaster (disaster_id, parcel_id, disaster_name, "
                    "  disaster_category, disaster_severity, prediction_date, probability, "
                    "  risk_level, warning_message, event_status) "
                    "VALUES (seq_disaster.NEXTVAL, :parcel_id, :name, :cat, :sev, :pdate, "
                    "  :prob, :risk, :warn, 'PREDICTED_RISK') "
                    "RETURNING disaster_id INTO :new_id",
                    {
                        "parcel_id": parcel_id, "name": r["disaster_name"],
                        "cat": r["disaster_category"], "sev": r["disaster_severity"],
                        "pdate": today, "prob": r["probability"],
                        "risk": r["risk_level"], "warn": r["warning_message"][:1000],
                    },
                )

            # --- REPORT (INITIAL_FARM_ASSESSMENT JSON snapshot) ---
            report_payload = build_report_payload(
                farmer={"farmer_id": farmer_id, "name": farmer.name,
                        "phone": farmer.phone, "email": farmer.email},
                parcel={"parcel_id": parcel_id, "area_ha": geo.area_ha,
                        "perimeter_km": geo.perimeter_km,
                        "centroid": {"lat": geo.centroid_lat, "lng": geo.centroid_lng},
                        "elevation": elev, "location": loc},
                soil=soil, weather=weather, season=crop_season_dates,
                recommendation=best, ranking=rec_pass1["ranking"][:5],
                markets=markets.get("markets", []), prices=price_data.get("prices", []),
                risks=risk.get("risks", []), schemes=schemes.get("schemes", []),
                sources=sources, generated=today.isoformat(),
            )
            report_id = insert_returning(
                conn,
                "INSERT INTO report (report_id, farmer_id, parcel_id, report_type, "
                "  generated_date, report_data) "
                "VALUES (seq_report.NEXTVAL, :fid, :pid, 'INITIAL_FARM_ASSESSMENT', "
                "  :gdate, :data) RETURNING report_id INTO :new_id",
                {
                    "fid": farmer_id, "pid": parcel_id, "gdate": today,
                    "data": json.dumps(report_payload, default=str),
                },
            )
            # COMMIT happens here (transaction() context manager)
    except Exception as e:
        raise PipelineError(f"Database transaction failed and was rolled back: {e}") from e

    # STEP 28: return completed farm profile
    return {
        "status": "CREATED",
        "farmer_id": farmer_id,
        "parcel_id": parcel_id,
        "report_id": report_id,
        "area_ha": geo.area_ha,
        "perimeter_km": geo.perimeter_km,
        "centroid": {"lat": geo.centroid_lat, "lng": geo.centroid_lng},
        "boundary": [[lng, lat] for lng, lat in req.points],
        "location": loc,
        "elevation": elev,
        "soil": soil,
        "weather": weather,
        "season": {**crop_season_dates, "source": season_info["source"]},
        "recommendation": {
            "best": best,
            "ranking": rec_pass1["ranking"][:5],
            "insufficient_data": rec_pass1["insufficient_data"],
            "message": rec_pass1["message"],
            "weights": rec_pass1["weights"],
            "source": rec_pass1["source"],
        },
        "markets": markets.get("markets", []),
        "prices": price_data,
        "schemes": schemes,
        "risks": risk,
        "sources": sources,
        "generated_at": now_ts,
    }


def _isnum(v: str) -> bool:
    try:
        float(v)
        return True
    except Exception:
        return False


def build_report_payload(**kw) -> dict:
    """Structured report JSON stored in REPORT.report_data (spec section 48)."""
    return {
        "report_type": "INITIAL_FARM_ASSESSMENT",
        "generated_date": kw["generated"],
        "farmer": kw["farmer"],
        "land": kw["parcel"],
        "soil": kw["soil"],
        "weather": kw["weather"],
        "crop_recommendation": {
            "best": kw["recommendation"], "ranking": kw["ranking"],
        },
        "crop_season": kw["season"],
        "markets": kw["markets"],
        "market_prices": kw["prices"],
        "risks": kw["risks"],
        "schemes": kw["schemes"],
        "data_sources": kw["sources"],
    }
