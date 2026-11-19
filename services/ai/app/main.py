from datetime import datetime, timezone
from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.config import settings

app = FastAPI(
    title="LetGetGo AI Service",
    version=settings.version,
    description="FastAPI AI service for Kerala travel planning and itinerary synthesis."
)


class HealthResponse(BaseModel):
    status: str = Field(default="ok", description="Service health status")
    service: str = Field(default=settings.service_name, description="Service identifier")
    version: str = Field(default=settings.version, description="Semantic version")
    timestamp: str = Field(..., description="ISO 8601 UTC timestamp")
    environment: str = Field(default=settings.environment, description="Execution environment")


@app.get("/health", response_model=HealthResponse, tags=["Observability"])
def get_health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service=settings.service_name,
        version=settings.version,
        timestamp=datetime.now(timezone.utc).isoformat(),
        environment=settings.environment
    )


@app.get("/", tags=["Root"])
def get_root():
    return {
        "name": settings.service_name,
        "version": settings.version,
        "docs": "/docs"
    }
