from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    database_url: str = "sqlite:///./course_companion.db"
    secret_key: str = "change-me-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    app_env: str = "development"

    # Admin credentials (override in .env)
    admin_email: str = "admin@coursecompanion.com"
    admin_password: str = "Admin@123"

    # Phase 2 — Hybrid Intelligence
    openai_api_key: str = ""
    hybrid_monthly_limit_usd: float = 5.0
    hybrid_features_enabled: bool = True
    llm_model: str = "gpt-4o"
    llm_max_tokens_path: int = 1500
    llm_max_tokens_assessment: int = 800

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache()
def get_settings() -> Settings:
    return Settings()
