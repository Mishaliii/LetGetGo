from datetime import datetime, timezone
import time
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.config import settings
from app.intent_router import IntentRequest, IntentResponse, classify_intent_rules

app = FastAPI(
    title="LetGetGo AI Service",
    version=settings.version,
    description="FastAPI AI service for Kerala travel planning, intent routing, and itinerary synthesis."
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


@app.post("/api/v1/intent-router", response_model=IntentResponse, tags=["AI Router"])
def route_intent(payload: IntentRequest) -> IntentResponse:
    """
    Classifies free text user intent into flight, hotel, transfer, group_trip,
    itinerary, package, destination, or unknown, extracting structured parameters.
    """
    if not payload.query or not payload.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
    
    start_time = time.perf_counter()
    response = classify_intent_rules(payload.query)
    elapsed_ms = (time.perf_counter() - start_time) * 1000
    
    # Attach timing note to reasoning
    response.reasoning = f"{response.reasoning or ''} (processed in {elapsed_ms:.1f}ms)".strip()
    return response
