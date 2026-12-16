"""GeoFarm FastAPI backend — REST API for the React frontend.

Run:  cd backend && uvicorn app.main:app --reload --port 8000
All secrets come from environment/.env — never from frontend code.
"""
from __future__ import annotations

import html
import json
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, PlainTextResponse

from .config import settings
from .db import read_conn, transaction
from .pipeline import PipelineError, run_onboarding
from .schemas import OnboardingRequest

app = FastAPI(
    title="GeoFarm API",
    description="Intelligent Geospatial Agricultural Decision Support Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    """Confirms backend is up AND Oracle connectivity works."""
    try:
        with read_conn() as conn:
            cur = conn.cursor()
            cur.execute("SELECT COUNT(*) FROM crop")
            crop_count = cur.fetchone()[0]
            cur.execute("SELECT TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM dual")
            db_now = cur.fetchone()[0]
            cur.close()
        db = {"status": "OK", "server_time": db_now}
    except Exception as e:  # pragma: no cover
        db = {"status": "ERROR", "detail": str(e)}
    return {
        "status": "OK" if db["status"] == "OK" else "DEGRADED",
        "oracle": db,
        "crop_master_rows": crop_count if db["status"] == "OK" else None,
        "server_time": datetime.now().isoformat(timespec="seconds"),
        "providers": {
            "google_maps_server_key": bool(settings.google_maps_server_key),
            "data_gov_api_key": bool(settings.data_gov_api_key),
            "soilgrids": "open",
            "open_meteo": "open",
            "nominatim": "open",
        },
    }


@app.get("/api/crops")
def list_crops() -> list[dict]:
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT crop_id, crop_name, crop_type, scientific_name, growing_duration, "
            "       water_requirement, temperature_requirement, suitable_soil_type, "
            "       min_ph, max_ph, rainfall_requirement, suitability_score "
            "FROM crop ORDER BY crop_name"
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    return rows


@app.post("/api/onboarding")
async def onboarding(req: OnboardingRequest) -> dict:
    """The complete 28-step CREATE FARM PROFILE pipeline (spec section 40)."""
    try:
        return await run_onboarding(req)
    except PipelineError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:  # unexpected — still no half-written data (rolled back)
        raise HTTPException(status_code=500, detail=f"Pipeline failed: {e}") from e


def serialize_row(row_dict):
    if not row_dict:
        return row_dict
    for k, v in list(row_dict.items()):
        if v is None:
            continue
        if hasattr(v, 'read'):
            row_dict[k] = str(v.read())
        elif hasattr(v, 'isoformat'):
            row_dict[k] = v.isoformat()
    return row_dict

@app.get("/api/parcels/{parcel_id}")
def get_parcel(parcel_id: int) -> dict:
    with read_conn() as conn:
        cur = conn.cursor()
        
        # 1. Parcel & Farmer
        cur.execute(
            "SELECT p.parcel_id, p.farmer_id, p.area, p.latitude, p.longitude, p.elevation, "
            "       p.village, p.district, p.state, p.country, p.location_name, p.perimeter_km, "
            "       f.name, f.phone, f.email "
            "FROM land_parcel p JOIN farmer f ON f.farmer_id = p.farmer_id "
            "WHERE p.parcel_id = :id",
            {"id": parcel_id},
        )
        row = cur.fetchone()
        if not row:
            cur.close()
            raise HTTPException(status_code=404, detail="Parcel not found")
        cols = [d[0].lower() for d in cur.description]
        parcel = serialize_row(dict(zip(cols, row)))
        farmer_id = parcel["farmer_id"]

        # 2. Recommendation
        cur.execute(
            "SELECT r.recommendation_id, r.recommendation_text, r.confidence_score, "
            "       r.recommendation_date, r.factors, c.crop_name, cs.season, cs.year, "
            "       cs.sowing_date, cs.harvest_date "
            "FROM recommendation r "
            "JOIN crop_season cs ON cs.parcel_id = r.parcel_id "
            "JOIN crop c ON c.crop_id = cs.crop_id "
            "WHERE r.parcel_id = :id AND r.recommendation_type = 'CROP_RECOMMENDATION' "
            "ORDER BY r.recommendation_date DESC, r.recommendation_id DESC",
            {"id": parcel_id},
        )
        rec = cur.fetchone()
        recommendation = None
        if rec:
            recommendation = serialize_row(dict(zip([d[0].lower() for d in cur.description], rec)))
            try:
                recommendation["factors"] = json.loads(recommendation.get("factors") or "{}")
            except Exception:
                recommendation["factors"] = {}

        # 3. Markets
        cur.execute(
            "SELECT market_name, distance_km, travel_time, latitude, longitude "
            "FROM market WHERE parcel_id = :id ORDER BY distance_km NULLS LAST",
            {"id": parcel_id},
        )
        markets = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 4. Disasters / Risks
        cur.execute(
            "SELECT disaster_name, disaster_category, risk_level, probability, "
            "       warning_message, event_status, prediction_date "
            "FROM disaster WHERE parcel_id = :id",
            {"id": parcel_id},
        )
        risks = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 5. Soil Profile
        cur.execute(
            "SELECT sample_date, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, is_estimated "
            "FROM soil_profile WHERE parcel_id = :id ORDER BY sample_date DESC",
            {"id": parcel_id},
        )
        soil_profiles = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 6. Weather Data
        cur.execute(
            "SELECT record_date, data_type, temperature, rainfall, humidity, wind_speed, source, confidence "
            "FROM weather_data WHERE parcel_id = :id ORDER BY record_date DESC",
            {"id": parcel_id},
        )
        weather_data = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 7. Farmer Schemes
        cur.execute(
            "SELECT scheme_name, eligibility FROM farmer_scheme WHERE farmer_id = :id",
            {"id": farmer_id},
        )
        schemes = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 8. Irrigation
        cur.execute(
            "SELECT irrigation_date, source_type as water_source, duration as duration_minutes, water_used as quantity_liters, method "
            "FROM irrigation WHERE parcel_id = :id ORDER BY irrigation_date DESC",
            {"id": parcel_id},
        )
        irrigation = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 9. Pest Observations
        cur.execute(
            "SELECT observation_date, pest_name, severity, affected_area as affected_area_pct, pest_description as notes "
            "FROM pest_observation WHERE parcel_id = :id ORDER BY observation_date DESC",
            {"id": parcel_id},
        )
        pest_observations = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 10. Disease Observations
        cur.execute(
            "SELECT observation_date, disease_name, severity, affected_area as affected_area_pct, disease_description as notes "
            "FROM disease_observation WHERE parcel_id = :id ORDER BY observation_date DESC",
            {"id": parcel_id},
        )
        disease_observations = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 11. Input Usage
        cur.execute(
            "SELECT usage_date, input_type, input_name, quantity, unit, cost "
            "FROM input_usage WHERE parcel_id = :id ORDER BY usage_date DESC",
            {"id": parcel_id},
        )
        input_usage = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        # 12. Crop Seasons & Yield
        cur.execute(
            "SELECT cs.season, cs.year, cs.sowing_date, cs.harvest_date, c.crop_name, y.quantity as yield_amount, y.unit "
            "FROM crop_season cs "
            "JOIN crop c ON c.crop_id = cs.crop_id "
            "LEFT JOIN crop_yield y ON y.crop_season_id = cs.crop_season_id "
            "WHERE cs.parcel_id = :id ORDER BY cs.year DESC, cs.sowing_date DESC",
            {"id": parcel_id},
        )
        crop_seasons = [serialize_row(dict(zip([d[0].lower() for d in cur.description], r))) for r in cur.fetchall()]

        cur.close()
        
    return {
        "parcel": parcel,
        "recommendation": recommendation,
        "markets": markets,
        "risks": risks,
        "soil_profiles": soil_profiles,
        "weather_data": weather_data,
        "schemes": schemes,
        "irrigation": irrigation,
        "pest_observations": pest_observations,
        "disease_observations": disease_observations,
        "input_usage": input_usage,
        "crop_seasons": crop_seasons
    }


@app.get("/api/farmers/{farmer_id}/parcels")
def farmer_parcels(farmer_id: int) -> list[dict]:
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT parcel_id, area, village, district, state, latitude, longitude "
            "FROM land_parcel WHERE farmer_id = :id ORDER BY parcel_id",
            {"id": farmer_id},
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    return rows


@app.get("/api/reports/{report_id}")
def get_report(report_id: int) -> dict:
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT report_id, farmer_id, parcel_id, report_type, generated_date, report_data "
            "FROM report WHERE report_id = :id",
            {"id": report_id},
        )
        row = cur.fetchone()
        cur.close()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")
    cols = ["report_id", "farmer_id", "parcel_id", "report_type", "generated_date", "report_data"]
    data = dict(zip(cols, row))
    
    if hasattr(data["generated_date"], "isoformat"):
        data["generated_date"] = data["generated_date"].isoformat()
    
    # Handle CLOB data
    report_data = data.get("report_data")
    if report_data is not None:
        if hasattr(report_data, 'read'):
            # It's a LOB object, read the content
            report_data = report_data.read()
        else:
            # It's already a string
            report_data = str(report_data)
    
    try:
        data["report_data"] = json.loads(report_data or "{}")
    except Exception:
        data["report_data"] = {}
    
    return data


@app.get("/api/reports/{report_id}/export", response_class=HTMLResponse)
def export_report(report_id: int):
    """Printable HTML farm assessment report (Download Report button)."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT report_type, generated_date, report_data FROM report WHERE report_id = :id",
            {"id": report_id},
        )
        row = cur.fetchone()
        cur.close()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")
    rtype, gdate, rdata = row
    
    # Handle CLOB data
    if rdata is not None:
        if hasattr(rdata, 'read'):
            # It's a LOB object, read the content
            rdata = rdata.read()
        else:
            # It's already a string
            rdata = str(rdata)
    
    try:
        d = json.loads(rdata or "{}")
    except Exception:
        d = {}

    def fmt(v):
        if v is None:
            return "<em>Not available</em>"
        return html.escape(str(v))

    farmer = d.get("farmer", {})
    land = d.get("land", {})
    soil = d.get("soil", {})
    weather = d.get("weather", {})
    rec = (d.get("crop_recommendation", {}) or {}).get("best") or {}
    season = d.get("crop_season", {}) or {}
    rows_html = []

    def section(title: str, items: list[tuple[str, object]]):
        rows_html.append(f"<h2>{html.escape(title)}</h2><table>")
        for k, v in items:
            rows_html.append(f"<tr><th>{html.escape(k)}</th><td>{fmt(v)}</td></tr>")
        rows_html.append("</table>")

    section("Farmer", [("Name", farmer.get("name")), ("Phone", farmer.get("phone")),
                       ("Email", farmer.get("email"))])
    section("Land", [
        ("Area (ha)", land.get("area_ha")), ("Perimeter (km)", land.get("perimeter_km")),
        ("Centroid", f"{land.get('centroid',{}).get('lat')}, {land.get('centroid',{}).get('lng')}"),
        ("Elevation (m)", (land.get("elevation") or {}).get("elevation_m")),
        ("Village", (land.get("location") or {}).get("village")),
        ("District", (land.get("location") or {}).get("district")),
        ("State", (land.get("location") or {}).get("state")),
        ("Country", (land.get("location") or {}).get("country")),
        ("Location name", (land.get("location") or {}).get("location_name")),
    ])
    section("Soil", [
        ("Soil type", soil.get("soil_type")), ("pH", soil.get("ph")),
        ("Organic carbon", soil.get("organic_carbon")), ("Nitrogen", soil.get("nitrogen")),
        ("Phosphorus", soil.get("phosphorus") or "NOT_AVAILABLE"),
        ("Potassium", soil.get("potassium") or "NOT_AVAILABLE"),
        ("Moisture", soil.get("moisture") or "NOT_AVAILABLE"),
        ("Source", soil.get("source")),
    ])
    cur_w = weather.get("current") or {}
    section("Weather", [
        ("Temperature (°C)", cur_w.get("temperature")), ("Rainfall (mm)", cur_w.get("rainfall")),
        ("Humidity (%)", cur_w.get("humidity")), ("Wind speed", cur_w.get("wind_speed")),
        ("Source", weather.get("source")),
    ])
    section("Crop Recommendation", [
        ("Recommended crop", rec.get("crop_name")),
        ("Suitability score", f"{rec.get('suitability_score')}%" if rec.get("suitability_score") else None),
        ("Confidence", rec.get("confidence_score")),
        ("Reasons", " | ".join(rec.get("reasons") or []) or None),
        ("Warnings", " | ".join(rec.get("warnings") or []) or None),
        ("Season", season.get("season")), ("Year", season.get("year")),
        ("Sowing date", season.get("sowing_date")), ("Harvest date", season.get("harvest_date")),
    ])
    mk = d.get("markets") or []
    section("Nearby Markets", [
        (m.get("market_name"), f"{m.get('distance_km')} km, ~{m.get('travel_time')} min")
        for m in mk
    ] or [("Markets", "NOT_AVAILABLE")])
    px = d.get("market_prices") or []
    section("Market Prices (AGMARKNET)", [
        (f"{p.get('market_name') or 'mandi'} @ {p.get('price_date')}",
         f"modal Rs {p.get('modal_price')} (min {p.get('minimum_price')} / max {p.get('maximum_price')})")
        for p in px
    ] or [("Prices", "NOT_AVAILABLE — no official price rows for this crop")])
    rk = d.get("risks") or []
    section("Risks (predicted)", [
        (r.get("disaster_name"), f"{r.get('risk_level')} ({r.get('probability')}%) — {r.get('warning_message')}")
        for r in rk
    ] or [("Current risk", "No significant predicted risk from forecast")])
    sc = d.get("schemes") or []
    section("Government Schemes", [
        (s.get("scheme_name"), s.get("eligibility")) for s in sc
    ] or [("Schemes", "NOT_AVAILABLE")])
    section("Data Sources", [
        (s.get("source"), s.get("status")) for s in (d.get("data_sources") or [])
    ])

    doc = f"""<!doctype html><html><head><meta charset="utf-8">
<title>GeoFarm Report #{report_id}</title>
<style>
body{{font-family:Segoe UI,Arial,sans-serif;max-width:900px;margin:24px auto;color:#1a1a1a;padding:0 16px}}
h1{{color:#1b5e20;border-bottom:3px solid #1b5e20;padding-bottom:8px}}
h2{{color:#2e7d32;margin-top:28px;font-size:1.05rem}}
table{{border-collapse:collapse;width:100%;margin-bottom:8px}}
th{{text-align:left;width:230px;vertical-align:top;padding:6px 10px;background:#f1f8e9;border:1px solid #dcedc8}}
td{{padding:6px 10px;border:1px solid #dcedc8}}
.meta{{color:#555;font-size:.9rem}}
@media print{{body{{margin:0}}}}
</style></head><body>
<h1>GeoFarm — Initial Farm Assessment</h1>
<p class="meta">Report ID: {report_id} &nbsp;|&nbsp; Type: {html.escape(str(rtype))} &nbsp;|&nbsp;
Generated: {html.escape(str(gdate))} &nbsp;|&nbsp; Generated by the GeoFarm application at runtime.</p>
{''.join(rows_html)}
<p class="meta">Values marked <em>Not available</em> were not obtainable from a legitimate source
and were never fabricated.</p>
</body></html>"""
    return HTMLResponse(doc)


@app.get("/api/time")
def server_time() -> dict:
    """Proof that dates come from the runtime clock (spec section 14)."""
    from datetime import date
    return {"date": date.today().isoformat(), "timestamp": datetime.now().isoformat()}


@app.get("/api/farmers")
def list_farmers(limit: int = 50) -> list[dict]:
    """List all farmers with basic info."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT farmer_id, name, phone, email, created_at "
            "FROM farmer ORDER BY created_at DESC "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("created_at"), "isoformat"):
            row["created_at"] = row["created_at"].isoformat()
    
    return rows


@app.get("/api/parcels")
def list_parcels(limit: int = 50) -> list[dict]:
    """List all parcels with basic info."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT p.parcel_id, p.farmer_id, f.name as farmer_name, p.area, "
            "       p.village, p.district, p.state, p.created_at "
            "FROM land_parcel p "
            "JOIN farmer f ON f.farmer_id = p.farmer_id "
            "ORDER BY p.created_at DESC "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("created_at"), "isoformat"):
            row["created_at"] = row["created_at"].isoformat()
    
    return rows


@app.get("/api/soil-profiles")
def list_soil_profiles(limit: int = 50) -> list[dict]:
    """List soil profile data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT s.soil_profile_id, s.parcel_id, p.village, p.district, "
            "       s.soil_type, s.ph, s.organic_carbon, s.nitrogen, "
            "       s.phosphorus, s.potassium, s.moisture, s.source, s.sample_date "
            "FROM soil_profile s "
            "JOIN land_parcel p ON p.parcel_id = s.parcel_id "
            "ORDER BY s.sample_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("sample_date"), "isoformat"):
            row["sample_date"] = row["sample_date"].isoformat()
    
    return rows


@app.get("/api/weather-data")
def list_weather_data(limit: int = 50) -> list[dict]:
    """List weather data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT w.weather_id, w.parcel_id, p.village, p.district, "
            "       w.data_type, w.temperature, w.rainfall, w.humidity, "
            "       w.wind_speed, w.source, w.record_date "
            "FROM weather_data w "
            "JOIN land_parcel p ON p.parcel_id = w.parcel_id "
            "ORDER BY w.record_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("record_date"), "isoformat"):
            row["record_date"] = row["record_date"].isoformat()
    
    return rows


@app.get("/api/markets")
def list_markets(limit: int = 50) -> list[dict]:
    """List market data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT m.market_id, m.parcel_id, p.village as parcel_village, "
            "       m.market_name, m.district, m.state, m.distance_km, "
            "       m.travel_time, m.distance_source "
            "FROM market m "
            "JOIN land_parcel p ON p.parcel_id = m.parcel_id "
            "ORDER BY m.distance_km NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    return rows


@app.get("/api/crop-seasons")
def list_crop_seasons(limit: int = 50) -> list[dict]:
    """List crop season data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT cs.crop_season_id, cs.parcel_id, p.village, p.district, "
            "       c.crop_name, cs.season, cs.year, cs.sowing_date, cs.harvest_date "
            "FROM crop_season cs "
            "JOIN land_parcel p ON p.parcel_id = cs.parcel_id "
            "JOIN crop c ON c.crop_id = cs.crop_id "
            "ORDER BY cs.year DESC, cs.crop_season_id DESC "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("sowing_date"), "isoformat"):
            row["sowing_date"] = row["sowing_date"].isoformat()
        if hasattr(row.get("harvest_date"), "isoformat"):
            row["harvest_date"] = row["harvest_date"].isoformat()
    
    return rows


@app.get("/api/recommendations")
def list_recommendations(limit: int = 50) -> list[dict]:
    """List recommendations."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT r.recommendation_id, r.parcel_id, p.village, p.district, "
            "       r.recommendation_type, r.recommendation_text, r.confidence_score, "
            "       r.recommendation_date, r.is_implemented "
            "FROM recommendation r "
            "JOIN land_parcel p ON p.parcel_id = r.parcel_id "
            "ORDER BY r.recommendation_date DESC "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("recommendation_date"), "isoformat"):
            row["recommendation_date"] = row["recommendation_date"].isoformat()
    
    return rows


@app.get("/api/disasters")
def list_disasters(limit: int = 50) -> list[dict]:
    """List disaster/risk data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT d.disaster_id, d.parcel_id, p.village, p.district, "
            "       d.disaster_name, d.disaster_category, d.risk_level, "
            "       d.probability, d.warning_message, d.event_status, d.prediction_date "
            "FROM disaster d "
            "JOIN land_parcel p ON p.parcel_id = d.parcel_id "
            "ORDER BY d.prediction_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("prediction_date"), "isoformat"):
            row["prediction_date"] = row["prediction_date"].isoformat()
    
    return rows


@app.get("/api/crop-yield")
def list_crop_yield(limit: int = 50) -> list[dict]:
    """List crop yield data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT cy.yield_id, cs.parcel_id, p.village, p.district, "
            "       c.crop_name, cs.season, cs.year, cy.quantity, "
            "       cy.unit, cy.quality_grade, cy.yield_type, cy.record_date "
            "FROM crop_yield cy "
            "JOIN crop_season cs ON cs.crop_season_id = cy.crop_season_id "
            "JOIN crop c ON c.crop_id = cs.crop_id "
            "JOIN land_parcel p ON p.parcel_id = cs.parcel_id "
            "ORDER BY cy.record_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("record_date"), "isoformat"):
            row["record_date"] = row["record_date"].isoformat()
    
    return rows


@app.get("/api/irrigation")
def list_irrigation(limit: int = 50) -> list[dict]:
    """List irrigation data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT i.irrigation_id, i.parcel_id, p.village, p.district, "
            "       i.source_type, i.source_availability, i.source_capacity, "
            "       i.water_quality, i.method, i.irrigation_date, i.duration, "
            "       i.water_used, i.data_source "
            "FROM irrigation i "
            "JOIN land_parcel p ON p.parcel_id = i.parcel_id "
            "ORDER BY i.irrigation_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("irrigation_date"), "isoformat"):
            row["irrigation_date"] = row["irrigation_date"].isoformat()
    
    return rows


@app.get("/api/input-usage")
def list_input_usage(limit: int = 50) -> list[dict]:
    """List input usage data (fertilizers, pesticides, seeds)."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT iu.usage_id, iu.parcel_id, p.village, p.district, "
            "       iu.input_type, iu.input_name, iu.quantity, iu.unit, "
            "       iu.cost, iu.usage_date, iu.data_source "
            "FROM input_usage iu "
            "JOIN land_parcel p ON p.parcel_id = iu.parcel_id "
            "ORDER BY iu.usage_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("usage_date"), "isoformat"):
            row["usage_date"] = row["usage_date"].isoformat()
    
    return rows


@app.get("/api/pest-observations")
def list_pest_observations(limit: int = 50) -> list[dict]:
    """List pest observation data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT po.observation_id, po.parcel_id, p.village, p.district, "
            "       po.pest_name, po.pest_type, po.severity, po.affected_area, "
            "       po.observation_date, po.observation_status, po.pest_description "
            "FROM pest_observation po "
            "JOIN land_parcel p ON p.parcel_id = po.parcel_id "
            "ORDER BY po.observation_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates and serialize LOBs
    for row in rows:
        if hasattr(row.get("observation_date"), "isoformat"):
            row["observation_date"] = row["observation_date"].isoformat()
        row = serialize_row(row)
    
    return rows


@app.get("/api/disease-observations")
def list_disease_observations(limit: int = 50) -> list[dict]:
    """List disease observation data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT do.observation_id, do.parcel_id, p.village, p.district, "
            "       do.disease_name, do.symptoms, do.severity, do.affected_area, "
            "       do.observation_date, do.observation_status, do.disease_description "
            "FROM disease_observation do "
            "JOIN land_parcel p ON p.parcel_id = do.parcel_id "
            "ORDER BY do.observation_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates and serialize LOBs
    for row in rows:
        if hasattr(row.get("observation_date"), "isoformat"):
            row["observation_date"] = row["observation_date"].isoformat()
        row = serialize_row(row)
    
    return rows


@app.get("/api/analytics/dashboard")
def dashboard_analytics() -> dict:
    """Provide dashboard analytics and statistics."""
    with read_conn() as conn:
        cur = conn.cursor()
        
        # Total counts
        cur.execute("SELECT COUNT(*) FROM farmer")
        total_farmers = cur.fetchone()[0]
        
        cur.execute("SELECT COUNT(*) FROM land_parcel")
        total_parcels = cur.fetchone()[0]
        
        cur.execute("SELECT SUM(area) FROM land_parcel WHERE area IS NOT NULL")
        total_area = cur.fetchone()[0] or 0
        
        cur.execute("SELECT COUNT(*) FROM recommendation WHERE is_implemented = 1")
        implemented_recommendations = cur.fetchone()[0]
        
        # Recent activity
        cur.execute("""
            SELECT COUNT(*) FROM farmer 
            WHERE created_at >= SYSDATE - 30
        """)
        new_farmers_30d = cur.fetchone()[0]
        
        cur.execute("""
            SELECT COUNT(*) FROM land_parcel 
            WHERE created_at >= SYSDATE - 30
        """)
        new_parcels_30d = cur.fetchone()[0]
        
        # Crop distribution
        cur.execute("""
            SELECT c.crop_name, COUNT(*) as count
            FROM crop_season cs
            JOIN crop c ON c.crop_id = cs.crop_id
            WHERE cs.year = EXTRACT(YEAR FROM SYSDATE)
            GROUP BY c.crop_name
            ORDER BY count DESC
            FETCH FIRST 10 ROWS ONLY
        """)
        crop_dist = [dict(zip(['crop_name', 'count'], r)) for r in cur.fetchall()]
        
        # Regional distribution
        cur.execute("""
            SELECT state, COUNT(*) as parcel_count, ROUND(SUM(area), 2) as total_area
            FROM land_parcel 
            WHERE state IS NOT NULL
            GROUP BY state
            ORDER BY parcel_count DESC
            FETCH FIRST 10 ROWS ONLY
        """)
        regional_dist = [dict(zip(['state', 'parcel_count', 'total_area'], r)) for r in cur.fetchall()]
        
        # Risk assessment summary
        cur.execute("""
            SELECT risk_level, COUNT(*) as count
            FROM disaster
            WHERE event_status IN ('PREDICTED', 'ACTIVE')
            GROUP BY risk_level
            ORDER BY CASE risk_level 
                WHEN 'CRITICAL' THEN 1 
                WHEN 'HIGH' THEN 2 
                WHEN 'MEDIUM' THEN 3 
                WHEN 'LOW' THEN 4 
                ELSE 5 END
        """)
        risk_summary = [dict(zip(['risk_level', 'count'], r)) for r in cur.fetchall()]
        
        cur.close()
        
    return {
        "overview": {
            "total_farmers": total_farmers,
            "total_parcels": total_parcels,
            "total_area_ha": float(total_area),
            "implemented_recommendations": implemented_recommendations
        },
        "recent_activity": {
            "new_farmers_30d": new_farmers_30d,
            "new_parcels_30d": new_parcels_30d
        },
        "crop_distribution": crop_dist,
        "regional_distribution": regional_dist,
        "risk_summary": risk_summary
    }


@app.get("/api/market-prices")
def list_market_prices(limit: int = 50) -> list[dict]:
    """List market price data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT mp.price_id, mp.market_id, m.market_name, mp.crop_id, "
            "       c.crop_name, mp.price_date, mp.minimum_price, mp.maximum_price, "
            "       mp.modal_price, mp.source "
            "FROM market_price mp "
            "JOIN market m ON m.market_id = mp.market_id "
            "JOIN crop c ON c.crop_id = mp.crop_id "
            "ORDER BY mp.price_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates
    for row in rows:
        if hasattr(row.get("price_date"), "isoformat"):
            row["price_date"] = row["price_date"].isoformat()
    
    return rows


@app.get("/api/schemes")
def list_schemes(limit: int = 50) -> list[dict]:
    """List government schemes data."""
    with read_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT fs.farmer_scheme_id, fs.farmer_id, f.name as farmer_name, "
            "       fs.scheme_name, fs.scheme_description, fs.eligibility, fs.benefit, "
            "       fs.application_date, fs.status, fs.benefit_amount, fs.active_status, fs.source "
            "FROM farmer_scheme fs "
            "JOIN farmer f ON f.farmer_id = fs.farmer_id "
            "ORDER BY fs.application_date DESC NULLS LAST "
            "FETCH FIRST :limit ROWS ONLY",
            {"limit": limit}
        )
        cols = [d[0].lower() for d in cur.description]
        rows = [dict(zip(cols, r)) for r in cur.fetchall()]
        cur.close()
    
    # Format dates and serialize LOBs
    for row in rows:
        if hasattr(row.get("application_date"), "isoformat"):
            row["application_date"] = row["application_date"].isoformat()
        row = serialize_row(row)
    
    return rows
