"""
llm_client.py - Provider-agnostic LLMClient interface and Gemini free-tier adapter.
Enforces AGENTS.md §2 & §7:
- All model calls flow behind LLMClient so provider/model swap needs only env changes.
- API keys remain server-side in env vars and are never placed in query URLs or logs.
- Timeouts raise LLMTimeoutError so callers can switch immediately to keyword fallback.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
import asyncio
import json
from typing import AsyncIterator, Sequence
import httpx

from app.config import AIServiceSettings, settings


class LLMTimeoutError(TimeoutError):
    """Raised when the upstream model exceeds configured response latency."""


class LLMUnavailableError(RuntimeError):
    """Raised when the LLM key is unconfigured or upstream returns an error."""


class ChatTurn(dict):
    """Lightweight dict shape {'role': 'user'|'assistant', 'content': '...'}."""


class LLMClient(ABC):
    """Abstract interface hiding the LLM vendor implementation."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        raise NotImplementedError

    @property
    @abstractmethod
    def model_name(self) -> str:
        raise NotImplementedError

    @property
    @abstractmethod
    def is_configured(self) -> bool:
        raise NotImplementedError

    @abstractmethod
    async def stream_generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        history: Sequence[dict[str, str]] | None = None,
    ) -> AsyncIterator[str]:
        """Yields incremental plain-text chunks."""
        raise NotImplementedError

    async def generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        history: Sequence[dict[str, str]] | None = None,
    ) -> str:
        chunks: list[str] = []
        async for chunk in self.stream_generate(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            history=history,
        ):
            chunks.append(chunk)
        return "".join(chunks)


class GeminiLLMClient(LLMClient):
    """Google Gemini REST API client (defaults to Gemini free tier via env LLM_MODEL)."""

    BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"

    def __init__(
        self,
        *,
        model: str,
        api_key: str,
        timeout_seconds: float = 8.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self._model = model.strip() or "gemini-2.5-flash"
        self._api_key = api_key.strip()
        self._timeout_seconds = max(0.5, float(timeout_seconds))
        self._transport = transport

    @property
    def provider_name(self) -> str:
        return "gemini"

    @property
    def model_name(self) -> str:
        return self._model

    @property
    def is_configured(self) -> bool:
        return bool(self._api_key)

    def _build_payload(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        history: Sequence[dict[str, str]] | None = None,
    ) -> dict:
        contents: list[dict] = []
        if history:
            for turn in history[-6:]:
                role = "model" if turn.get("role") == "assistant" else "user"
                text = (turn.get("content") or "").strip()
                if text:
                    contents.append({"role": role, "parts": [{"text": text}]})

        contents.append({"role": "user", "parts": [{"text": user_prompt}]})
        return {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {
                "temperature": 0.15,
                "maxOutputTokens": 450,
            },
        }

    async def stream_generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        history: Sequence[dict[str, str]] | None = None,
    ) -> AsyncIterator[str]:
        if not self.is_configured:
            raise LLMUnavailableError("Gemini API key is not configured.")

        url = f"{self.BASE_URL}/{self._model}:streamGenerateContent"
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self._api_key,
        }
        payload = self._build_payload(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            history=history,
        )
        timeout = httpx.Timeout(
            connect=min(4.0, self._timeout_seconds),
            read=self._timeout_seconds,
            write=5.0,
            pool=5.0,
        )

        try:
            async with httpx.AsyncClient(
                timeout=timeout,
                transport=self._transport,
            ) as client:
                async with client.stream(
                    "POST",
                    url,
                    params={"alt": "sse"},
                    headers=headers,
                    json=payload,
                ) as response:
                    if response.status_code >= 400:
                        raise LLMUnavailableError(
                            f"Gemini upstream status {response.status_code}"
                        )

                    async for raw_line in response.aiter_lines():
                        line = raw_line.strip()
                        if not line or not line.startswith("data:"):
                            continue
                        data_str = line[5:].strip()
                        if data_str == "[DONE]":
                            break
                        try:
                            parsed = json.loads(data_str)
                        except json.JSONDecodeError:
                            continue

                        candidates = parsed.get("candidates") or []
                        for cand in candidates:
                            parts = ((cand.get("content") or {}).get("parts")) or []
                            for part in parts:
                                chunk_text = part.get("text")
                                if chunk_text:
                                    yield chunk_text
        except (httpx.TimeoutException, asyncio.TimeoutError) as exc:
            raise LLMTimeoutError("LLM response timed out.") from exc
        except httpx.HTTPError as exc:
            raise LLMUnavailableError("LLM HTTP request failed.") from exc


class ScriptedLLMClient(LLMClient):
    """Deterministic in-memory client for unit tests and provider-swap verification."""

    def __init__(
        self,
        *,
        chunks: Sequence[str] = (),
        provider: str = "stub",
        model: str = "stub-model",
        delay_seconds: float = 0.0,
        timeout_after: bool = False,
        configured: bool = True,
    ) -> None:
        self._chunks = list(chunks)
        self._provider = provider
        self._model = model
        self._delay_seconds = delay_seconds
        self._timeout_after = timeout_after
        self._configured = configured

    @property
    def provider_name(self) -> str:
        return self._provider

    @property
    def model_name(self) -> str:
        return self._model

    @property
    def is_configured(self) -> bool:
        return self._configured

    async def stream_generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        history: Sequence[dict[str, str]] | None = None,
    ) -> AsyncIterator[str]:
        if self._delay_seconds > 0:
            await asyncio.sleep(self._delay_seconds)
        if self._timeout_after:
            raise LLMTimeoutError("Simulated LLM timeout.")
        for chunk in self._chunks:
            yield chunk


def get_llm_client(cfg: AIServiceSettings | None = None) -> LLMClient:
    """Builds active LLMClient strictly from environment settings."""
    active = cfg or settings
    provider = (active.llm_provider or "gemini").strip().lower()

    if provider == "gemini":
        return GeminiLLMClient(
            model=active.llm_model,
            api_key=active.resolved_llm_api_key,
            timeout_seconds=active.ai_llm_timeout_seconds,
        )

    # Additional providers can be plugged in behind LLMClient without touching /chat.
    return ScriptedLLMClient(
        provider=provider,
        model=active.llm_model,
        configured=False,
    )
