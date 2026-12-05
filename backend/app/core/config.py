from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Persona API"
    app_env: str = "development"
    database_url: str = "postgresql+psycopg://localhost:5432/persona"
    frontend_origins: str = "http://localhost:5173"
    session_cookie_secure: bool = False
    session_max_age_seconds: int = 604800

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[3] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]

    @property
    def secure_session_cookie(self) -> bool:
        return self.session_cookie_secure or self.app_env.strip().lower() not in {
            "development",
            "test",
        }


@lru_cache
def get_settings() -> Settings:
    return Settings()
