"""Pydantic request/response schemas (parameterized SQL everywhere; no string-built queries)."""
from __future__ import annotations

import re
from typing import Any, Optional

from pydantic import BaseModel, Field, field_validator

PHONE_RE = re.compile(r"^[0-9+\-\s()]{7,20}$")


class OptionalFarmAnswers(BaseModel):
    """Compact optional questions (spec section 39) — asked only when needed/wanted."""
    irrigation_source: Optional[str] = None      # Well|River|Reservoir|Borewell|Rainfed|Other
    irrigation_method: Optional[str] = None      # Drip|Sprinkler|Flood|Furrow
    current_crop: Optional[str] = None           # crop name if already cultivated
    pest_info: Optional[str] = None              # farmer-reported pest/disease only
    input_usage: Optional[str] = None            # e.g. "Urea,50,kg,2026-09-20,450"


class FarmerIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=20)
    email: Optional[str] = Field(default=None, max_length=150)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        v = re.sub(r"\s+", " ", v).strip()
        if not re.match(r"^[A-Za-z .'\-]+$", v):
            raise ValueError("Name contains invalid characters.")
        return v

    @field_validator("phone")
    @classmethod
    def clean_phone(cls, v: str) -> str:
        v = v.strip()
        if not PHONE_RE.match(v):
            raise ValueError("Invalid phone number format.")
        return v

    @field_validator("email")
    @classmethod
    def clean_email(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v.strip() == "":
            return None
        v = v.strip()
        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$", v):
            raise ValueError("Invalid email address.")
        return v


class OnboardingRequest(BaseModel):
    farmer: FarmerIn
    # [lng, lat] pairs as produced by the Google Maps click handler
    points: list[tuple[float, float]] = Field(min_length=4, max_length=15)
    optional_answers: OptionalFarmAnswers = OptionalFarmAnswers()

    @field_validator("points")
    @classmethod
    def no_duplicate_tail(cls, v: list[tuple[float, float]]) -> list[tuple[float, float]]:
        if len(v) > 1 and v[0] == v[-1]:
            return v[:-1]
        return v


class SourceStatus(BaseModel):
    """Honest per-provider status returned with every external call."""
    source: str
    status: str                 # OK | NOT_AVAILABLE | ERROR | SKIPPED
    detail: Optional[str] = None


class OnboardingResponse(BaseModel):
    status: str
    farmer_id: int
    parcel_id: int
    report_id: Optional[int] = None
    area_ha: float
    perimeter_km: float
    centroid: dict[str, float]
    location: dict[str, Any]
    elevation: dict[str, Any]
    soil: dict[str, Any]
    weather: dict[str, Any]
    season: dict[str, Any]
    recommendation: dict[str, Any]
    markets: list[dict[str, Any]]
    prices: list[dict[str, Any]]
    schemes: list[dict[str, Any]]
    risks: list[dict[str, Any]]
    sources: list[SourceStatus]
    generated_at: str
