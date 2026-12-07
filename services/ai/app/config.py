from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


PLACEHOLDER_KEYS = {
    "",
    "placeholder_api_key",
    "placeholder_llm_api_key",
    "your_gemini_api_key_here",
}


class AIServiceSettings(BaseSettings):
    service_name: str = "letgetgo-ai-service"
    version: str = "0.1.0"
    environment: str = "development"
    ai_service_shared_secret: str = "placeholder_shared_secret"

    # LLM configuration behind LLMClient interface
    llm_provider: str = Field(default="gemini")
    llm_model: str = Field(default="gemini-2.5-flash")
    gemini_api_key: str = Field(default="")
    llm_api_key: str = Field(default="")
    ai_llm_timeout_seconds: float = Field(default=8.0, ge=0.5, le=60.0)

    # Spend cap & rate limiting (AGENTS.md §7)
    ai_monthly_spend_cap: float = Field(default=50.0, ge=0.0)
    ai_rate_limit_per_minute: int = Field(default=20, ge=1)
    ai_rate_limit_per_hour: int = Field(default=120, ge=1)

    # Read-only public Supabase catalogue configuration
    next_public_supabase_url: str = Field(default="")
    next_public_supabase_anon_key: str = Field(default="")
    next_public_supabase_publishable_key: str = Field(default="")

    # Provider mode flags
    hotel_provider: str = Field(default="demo")
    flight_provider: str = Field(default="demo")
    transfer_provider: str = Field(default="demo")

    # CORS origins (comma-separated) for standalone/Render deployments
    allowed_origins: str = Field(
        default="http://localhost:3000,http://127.0.0.1:3000"
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def resolved_llm_api_key(self) -> str:
        """Returns active Gemini/LLM API key if configured, else empty string."""
        for candidate in (self.gemini_api_key, self.llm_api_key):
            cleaned = (candidate or "").strip()
            if cleaned and cleaned not in PLACEHOLDER_KEYS:
                return cleaned
        return ""

    @property
    def resolved_supabase_anon_key(self) -> str:
        for candidate in (
            self.next_public_supabase_publishable_key,
            self.next_public_supabase_anon_key,
        ):
            cleaned = (candidate or "").strip()
            if cleaned and "placeholder" not in cleaned.lower():
                return cleaned
        return ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = AIServiceSettings()
