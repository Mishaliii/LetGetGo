from datetime import datetime, timezone
import time
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

from app.chat import ChatRequest, ChatResponsePayload, execute_chat_json, stream_chat_sse
from app.config import settings
from app.intent_router import IntentRequest, IntentResponse, classify_intent_rules
from app.itinerary_planner import (
    PlanRequest,
    PlanResponse,
    generate_deterministic_itinerary,
    stream_itinerary_events,
)

app = FastAPI(
    title="LetGetGo AI Service",
    version=settings.version,
    description="FastAPI AI service for Kerala travel planning, intent routing, and grounded chat.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-AI-Service-Secret"],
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
        environment=settings.environment,
    )


@app.get("/", tags=["Root"])
def get_root():
    return {
        "name": settings.service_name,
        "version": settings.version,
        "docs": "/docs",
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

    response.reasoning = f"{response.reasoning or ''} (processed in {elapsed_ms:.1f}ms)".strip()
    return response


@app.post("/api/v1/plan", response_model=PlanResponse, tags=["AI Planner"])
def create_plan(payload: PlanRequest) -> PlanResponse:
    """
    Synthesizes a structured Kerala day-by-day itinerary grounded in verified pilot
    destinations and places with deterministic fallback and mandatory AI disclosure.
    """
    return generate_deterministic_itinerary(payload)


@app.post("/api/v1/plan/stream", tags=["AI Planner"])
async def stream_plan(payload: PlanRequest):
    """
    Streams a structured Kerala itinerary as Server-Sent Events (SSE).
    Events emitted: start, day, done.
    """
    return StreamingResponse(
        stream_itinerary_events(payload),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/chat", tags=["AI Chat"])
@app.post("/api/v1/chat", tags=["AI Chat"])
async def chat_endpoint(payload: ChatRequest, request: Request, stream: bool = True):
    """
    Database-grounded Kerala travel chat assistant.
    Streams SSE events (sources, delta, done, error) by default, or returns JSON when ?stream=false.
    """
    client_ip = request.client.host if request.client else "unknown"

    if not stream:
        result: ChatResponsePayload = await execute_chat_json(
            payload,
            client_ip=client_ip,
        )
        return JSONResponse(content=result.model_dump())

    return StreamingResponse(
        stream_chat_sse(payload, client_ip=client_ip),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
