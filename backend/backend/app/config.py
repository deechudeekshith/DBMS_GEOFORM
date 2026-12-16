"""Application settings — every secret comes from the environment / .env file.

Never hard-code credentials. The password is NEVER sent to the frontend.
"""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # --- Oracle (required) ---
    oracle_user: str = "GEOFARM"
    oracle_password: str = ""
    oracle_dsn: str = "localhost:1521/ORCLPDB"

    # --- Google (optional; services degrade gracefully when absent) ---
    google_maps_server_key: str = ""   # SERVER-side only (Geocoding/Elevation/Places/Routes)

    # --- Data providers (optional) ---
    data_gov_api_key: str = ""         # data.gov.in AGMARKNET market prices
    soil_data_api_key: str = ""        # ISRIC SoilGrids (v1 open access, key not required)

    # --- App ---
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    external_timeout_seconds: float = 20.0
    external_retries: int = 2

    # Weighted crop-suitability engine (configurable, never hard-coded in logic)
    recommender_weights: str = (
        '{"soil":0.15,"ph":0.15,"temp":0.15,"rainfall":0.12,'
        '"water":0.08,"season":0.12,"location":0.05,"market":0.13,"risk":0.05}'
    )

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def weights(self) -> dict[str, float]:
        import json

        try:
            w = json.loads(self.recommender_weights)
            if abs(sum(w.values()) - 1.0) < 0.05:
                return w
        except Exception:
            pass
        return {
            "soil": 0.15, "ph": 0.15, "temp": 0.15, "rainfall": 0.12,
            "water": 0.08, "season": 0.12, "location": 0.05,
            "market": 0.13, "risk": 0.05,
        }


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
