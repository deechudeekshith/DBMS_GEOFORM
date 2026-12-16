"""Agricultural season determination from the SERVER clock (never hard-coded).

Indian agricultural calendar (location-aware for India; month-based fallback):
  Kharif : Jun 1 – Sep 30   (sowing ~ mid-June)
  Rabi   : Oct 1 – Feb 28   (sowing ~ mid-October)
  Summer : Mar 1 – May 31   (sowing ~ March)
"""
from __future__ import annotations

from datetime import date, timedelta

SEASON_WINDOWS = {
    "Kharif": (6, 9),    # June–September
    "Rabi": (10, 2),     # October–February (wraps year)
    "Summer": (3, 5),    # March–May
}

SOWING_DAY = {"Kharif": (6, 15), "Rabi": (10, 15), "Summer": (3, 10)}


def current_season(today: date | None = None) -> str:
    today = today or date.today()          # backend runtime clock
    m = today.month
    if 6 <= m <= 9:
        return "Kharif"
    if 10 <= m <= 12 or 1 <= m <= 2:
        return "Rabi"
    return "Summer"


def season_for(today: date, month: int) -> str:
    if 6 <= month <= 9:
        return "Kharif"
    if 10 <= month <= 12 or 1 <= month <= 2:
        return "Rabi"
    return "Summer"


def season_dates(season: str, growing_duration_days: int, today: date | None = None) -> dict:
    """Recommended sowing/harvest dates derived from the current date + crop duration."""
    today = today or date.today()
    year = today.year                                            # spec: current year
    sm, sd = SOWING_DAY[season]
    sowing = date(year, sm, sd)
    if sowing < today - timedelta(days=45):
        # window mostly passed → next cycle
        next_year = year + 1
        sowing = date(next_year, sm, sd) if season != "Rabi" or today.month <= 2 else sowing
    harvest = sowing + timedelta(days=int(growing_duration_days or 0))
    return {"season": season, "year": year, "sowing_date": sowing.isoformat(),
            "harvest_date": harvest.isoformat()}


def determine(today: date | None = None) -> dict:
    today = today or date.today()
    season = current_season(today)
    return {"season": season, "year": today.year,
            "as_on": today.isoformat(), "source": "DERIVED",
            "method": "server clock + Indian agro-climatic calendar"}
