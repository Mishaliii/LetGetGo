from pydantic_settings import BaseSettings, SettingsConfigDict


class AIServiceSettings(BaseSettings):
    service_name: str = "letgetgo-ai-service"
    version: str = "0.1.0"
    environment: str = "development"
    ai_service_shared_secret: str = "placeholder_shared_secret"
    llm_provider: str = "gemini"
    llm_model: str = "gemini-1.5-flash"
    llm_api_key: str = "placeholder_api_key"
    ai_monthly_spend_cap: float = 50.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = AIServiceSettings()
