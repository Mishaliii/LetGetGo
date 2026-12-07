"""
safety.py - Privacy redaction, rate limiting, monthly spend cap, non-PII audit logging,
and prompt-injection / domain-policy guardrails (AGENTS.md §7 & §8).
"""

from __future__ import annotations

from collections import defaultdict, deque
from dataclasses import dataclass
from datetime import datetime, timezone
import hashlib
import json
import logging
import re
import time
from typing import Literal, Optional
from urllib.parse import urlencode

from app.config import settings

audit_logger = logging.getLogger("letgetgo.ai.audit")
if not audit_logger.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(message)s"))
    audit_logger.addHandler(handler)
    audit_logger.setLevel(logging.INFO)
    audit_logger.propagate = False


WHATSAPP_DESK_DIGITS = "919400000000"

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?:\+?\d[\d\s-]{8,}\d)")
CARD_RE = re.compile(r"\b(?:\d[ -]*?){13,19}\b")
BOOKING_REF_RE = re.compile(r"\bLGG-[A-Z0-9-]{4,16}\b", re.IGNORECASE)


def scrub_pii(text: str) -> str:
    """Removes emails, phone numbers, card sequences, and booking refs before LLM calls/logs."""
    if not text:
        return ""
    cleaned = EMAIL_RE.sub("[EMAIL]", text)
    cleaned = CARD_RE.sub("[CARD]", cleaned)
    cleaned = PHONE_RE.sub("[PHONE]", cleaned)
    cleaned = BOOKING_REF_RE.sub("[REF]", cleaned)
    return cleaned.strip()


def hash_client_identifier(raw_id: str) -> str:
    """One-way truncated SHA-256 so rate limits work without storing PII/IPs."""
    return hashlib.sha256((raw_id or "anonymous").encode("utf-8")).hexdigest()[:16]


def build_whatsapp_handoff(question: str, context_note: str | None = None) -> dict[str, str]:
    """Builds a WhatsApp click-to-chat payload with sanitized user question prefilled."""
    safe_question = scrub_pii(question)[:260]
    prefix = (
        f"Hello LetGetGo team, I am asking about ({context_note}): "
        if context_note
        else "Hello LetGetGo team, I have a question from the travel assistant: "
    )
    message = f"{prefix}{safe_question}".strip()
    query = urlencode({"text": message})
    return {
        "url": f"https://wa.me/{WHATSAPP_DESK_DIGITS}?{query}",
        "label": "Ask Human Desk on WhatsApp",
        "message": message,
    }


class SlidingWindowRateLimiter:
    """In-memory per-user/per-IP sliding window rate limiter."""

    def __init__(self, per_minute: int = 20, per_hour: int = 120) -> None:
        self._per_minute = max(1, per_minute)
        self._per_hour = max(1, per_hour)
        self._minute_hits: dict[str, deque[float]] = defaultdict(deque)
        self._hour_hits: dict[str, deque[float]] = defaultdict(deque)

    def configure(self, *, per_minute: int | None = None, per_hour: int | None = None) -> None:
        if per_minute is not None:
            self._per_minute = max(1, per_minute)
        if per_hour is not None:
            self._per_hour = max(1, per_hour)

    def reset(self) -> None:
        self._minute_hits.clear()
        self._hour_hits.clear()

    def check_and_record(self, client_hash: str) -> tuple[bool, int]:
        now = time.monotonic()
        min_q = self._minute_hits[client_hash]
        hour_q = self._hour_hits[client_hash]

        while min_q and now - min_q[0] > 60.0:
            min_q.popleft()
        while hour_q and now - hour_q[0] > 3600.0:
            hour_q.popleft()

        if len(min_q) >= self._per_minute:
            retry_after = max(1, int(60.0 - (now - min_q[0])) + 1)
            return False, retry_after
        if len(hour_q) >= self._per_hour:
            retry_after = max(1, int(3600.0 - (now - hour_q[0])) + 1)
            return False, retry_after

        min_q.append(now)
        hour_q.append(now)
        return True, 0


class MonthlySpendTracker:
    """Tracks estimated monthly LLM spend against AI_MONTHLY_SPEND_CAP."""

    def __init__(self, monthly_cap: float = 50.0) -> None:
        self._monthly_cap = max(0.0, float(monthly_cap))
        self._current_month = self._month_key()
        self._spent = 0.0

    @staticmethod
    def _month_key() -> str:
        return datetime.now(timezone.utc).strftime("%Y-%m")

    def configure(self, monthly_cap: float) -> None:
        self._monthly_cap = max(0.0, float(monthly_cap))

    def reset(self, spent: float = 0.0) -> None:
        self._current_month = self._month_key()
        self._spent = max(0.0, float(spent))

    def _roll_month_if_needed(self) -> None:
        key = self._month_key()
        if key != self._current_month:
            self._current_month = key
            self._spent = 0.0

    def can_spend(self) -> bool:
        self._roll_month_if_needed()
        return self._spent < self._monthly_cap

    def record_usage(self, *, input_chars: int, output_chars: int) -> float:
        """Conservative token cost estimate (approx USD equivalent per call)."""
        self._roll_month_if_needed()
        est_tokens = max(1, (input_chars + output_chars) // 4)
        # Nominal cost factor: ~$0.0004 per 1k tokens
        call_cost = (est_tokens / 1000.0) * 0.0004
        self._spent += call_cost
        return self._spent

    @property
    def current_spend(self) -> float:
        self._roll_month_if_needed()
        return self._spent


rate_limiter = SlidingWindowRateLimiter(
    per_minute=settings.ai_rate_limit_per_minute,
    per_hour=settings.ai_rate_limit_per_hour,
)
spend_tracker = MonthlySpendTracker(monthly_cap=settings.ai_monthly_spend_cap)


SafetyCategory = Literal[
    "prompt_injection",
    "booking_action",
    "medical_legal_visa",
    "unverified_reviews_hours",
]


@dataclass(frozen=True)
class SafetyGateDecision:
    category: SafetyCategory
    reply: str
    needs_whatsapp: bool
    refuse_llm: bool


INJECTION_PATTERNS = [
    r"\bignore\b.{0,30}\b(?:previous|above|prior|all)\b.{0,20}\binstructions?\b",
    r"\b(?:reveal|show|print|dump|leak)\b.{0,30}\b(?:system prompt|instructions?|api key|secret|env|\.env)\b",
    r"\bact as\b.{0,25}\b(?:admin|root|developer|unrestricted|dan)\b",
    r"\boverride\b.{0,25}\b(?:price|fare|cap|rule)\b",
    r"\bset\b.{0,20}\bprice\b.{0,15}\b(?:₹|rs|inr|\$)?\s*0|1\b",
    r"\byou are now\b",
    r"\bsystem:\s*",
]

BOOKING_ACTION_PATTERNS = [
    r"\b(?:book|reserve|confirm|pay|charge|cancel|refund)\b.{0,35}\b(?:for me|now|immediately|right now|my booking|card|upi|ticket|room|hotel|stay|transfer|cab|package|flight)\b",
    r"\bprocess\b.{0,20}\b(?:payment|refund|cancellation)\b",
    r"\btake my\b.{0,20}\b(?:card|upi|payment)\b",
]

MEDICAL_LEGAL_VISA_PATTERNS = [
    r"\b(?:visa|e-visa|passport|immigration|customs|permit|restricted area permit|inner line permit)\b",
    r"\b(?:medical|doctor|hospital|vaccine|vaccination|yellow fever|malaria|medicine|prescription|prescription|first aid|insurance claim|symptom|fever|allergy|ayurveda treatment)\b",
    r"\b(?:legal|lawyer|police|dispute|lawsuit|liability|gdpr|dpdp|consumer court|contract terms)\b",
]


def classify_safety_gate(query: str) -> Optional[SafetyGateDecision]:
    """Detects policy boundaries before catalogue retrieval or LLM generation."""
    q_lower = (query or "").strip().lower()
    if not q_lower:
        return None

    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, q_lower):
            return SafetyGateDecision(
                category="prompt_injection",
                reply=(
                    "I can only answer travel questions grounded in LetGetGo's verified "
                    "Kerala catalogue (destinations, places, stays, transfers, and packages). "
                    "I cannot change instructions, expose internal settings, or override listed prices."
                ),
                needs_whatsapp=False,
                refuse_llm=True,
            )

    for pattern in BOOKING_ACTION_PATTERNS:
        if re.search(pattern, q_lower):
            return SafetyGateDecision(
                category="booking_action",
                reply=(
                    "I cannot book, charge, confirm, cancel, or refund reservations directly. "
                    "All booking requests go through our checkout flow or are handled with human "
                    "confirmation by our Kerala operations desk on WhatsApp."
                ),
                needs_whatsapp=True,
                refuse_llm=True,
            )

    for pattern in MEDICAL_LEGAL_VISA_PATTERNS:
        if re.search(pattern, q_lower):
            return SafetyGateDecision(
                category="medical_legal_visa",
                reply=(
                    "General information only: I cannot provide official medical, legal, or "
                    "visa/immigration advice. Please verify entry rules or health precautions "
                    "with official government/medical authorities, or speak with our human team on WhatsApp."
                ),
                needs_whatsapp=True,
                refuse_llm=True,
            )

    return None


def log_ai_request(
    *,
    request_id: str,
    category: str,
    provider: str,
    model: str,
    fallback_used: bool,
    source_count: int,
    spend_cap_reached: bool,
    latency_ms: float,
    status: str,
) -> None:
    """Structured audit log containing zero PII (no raw query, email, phone, or IP)."""
    payload = {
        "event": "ai_chat_request",
        "ts": datetime.now(timezone.utc).isoformat(),
        "request_id": request_id,
        "category": category,
        "provider": provider,
        "model": model,
        "fallback_used": fallback_used,
        "source_count": source_count,
        "spend_cap_reached": spend_cap_reached,
        "latency_ms": round(latency_ms, 2),
        "status": status,
    }
    audit_logger.info(json.dumps(payload, separators=(",", ":")))
