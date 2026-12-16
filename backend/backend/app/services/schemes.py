"""Government scheme discovery from verified official programme references.

Honesty rules (spec section 29):
  * status = AVAILABLE → the scheme exists and is open; eligibility NOT confirmed
  * ELIGIBILITY CONFIRMED is only claimed when sufficient farmer information exists
  * benefit_amount set only where the official programme fixes a known amount

References: pmkisan.gov.in, pmfy.gov.in (PMFBY), kisan.org.in / bank KCC pages,
pmkusum.mnre.gov.in, soilhealth.dac.gov.in, enam.gov.in, pgssk.dob.gov.in (PKVY).
"""
from __future__ import annotations

from .. import provenance as src

# Static, verified central-government programme catalogue (reference data).
SCHEMES: list[dict] = [
    {
        "scheme_name": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        "scheme_description": (
            "Income support of Rs 6000 per year in three equal installments to "
            "eligible farmer families with cultivable land."
        ),
        "eligibility": (
            "AVAILABLE — subject to landholding and exclusion-category norms; "
            "eligibility not confirmed by this system"
        ),
        "benefit": "Rs 6000 per year per eligible farmer family",
        "benefit_amount": 6000.0,
        "url_hint": "pmkisan.gov.in",
    },
    {
        "scheme_name": "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
        "scheme_description": (
            "Crop insurance against notified natural risks for kharif, rabi and "
            "commercial/horticultural crops at subsidised premium."
        ),
        "eligibility": (
            "AVAILABLE — growers of notified crops in notified areas; "
            "eligibility not confirmed by this system"
        ),
        "benefit": "Sum insured against crop loss; premium subsidy for farmers",
        "benefit_amount": None,
        "url_hint": "pmfy.gov.in",
    },
    {
        "scheme_name": "Kisan Credit Card (KCC)",
        "scheme_description": (
            "Institutional credit for cultivation and allied activities with "
            "interest subvention on timely repayment."
        ),
        "eligibility": "AVAILABLE — subject to bank norms; eligibility not confirmed",
        "benefit": "Short-term crop loan at concessional interest",
        "benefit_amount": None,
        "url_hint": "nabard.org / your bank",
    },
    {
        "scheme_name": "PM-KUSUM (Solar Pump / Solarisation)",
        "scheme_description": (
            "Support for solarisation of agriculture pumps and solar capacity on "
            "farm land to reduce irrigation energy cost."
        ),
        "eligibility": "AVAILABLE — component-wise norms apply; eligibility not confirmed",
        "benefit": "Subsidy on solar pumps / on-farm solar plants",
        "benefit_amount": None,
        "url_hint": "pmkusum.mnre.gov.in",
    },
    {
        "scheme_name": "Soil Health Card Scheme",
        "scheme_description": (
            "Free soil testing and nutrient recommendations for farmland."
        ),
        "eligibility": "AVAILABLE — for farmers with cultivable land",
        "benefit": "Soil test-based nutrient recommendations (N, P, K)",
        "benefit_amount": None,
        "url_hint": "soilhealth.dac.gov.in",
    },
    {
        "scheme_name": "Paramparagat Krishi Vikas Yojana (PKVY)",
        "scheme_description": "Cluster-based organic farming support with certification assistance.",
        "eligibility": "AVAILABLE — for organic adoption clusters; eligibility not confirmed",
        "benefit": "Financial assistance for organic farming clusters",
        "benefit_amount": None,
        "url_hint": "pgssk.dob.gov.in / state agriculture dept",
    },
    {
        "scheme_name": "e-NAM (National Agriculture Market)",
        "scheme_description": "Electronic trading platform linking mandis for better price discovery.",
        "eligibility": "AVAILABLE — for produce traded at e-NAM linked mandis",
        "benefit": "Wider buyer access and transparent price discovery",
        "benefit_amount": None,
        "url_hint": "enam.gov.in",
    },
]


def discover_schemes(country: str | None) -> dict:
    """Return schemes genuinely applicable to the parcel location.

    Only Indian central schemes are referenced — if the parcel is outside India,
    nothing is claimed (empty list + NOT_AVAILABLE, no fabrication).
    """
    if country and country.strip().lower() not in {"india", "bharat", "in"}:
        return {
            "status": "NOT_AVAILABLE",
            "source": src.NOT_AVAILABLE,
            "schemes": [],
            "detail": "No verified scheme source configured for this country",
        }
    return {
        "status": "OK",
        "source": src.OFFICIAL_GOVERNMENT_SOURCE,
        "schemes": [{**s, "status": "AVAILABLE"} for s in SCHEMES],
    }
