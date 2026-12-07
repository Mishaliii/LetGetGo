import asyncio
import json
from pathlib import Path
from fastapi.testclient import TestClient
import httpx
import pytest

from app.chat import ChatMessageInput, ChatRequest, execute_chat_json
from app.config import AIServiceSettings
from app.llm_client import GeminiLLMClient, ScriptedLLMClient, get_llm_client
from app.main import app
from app.safety import rate_limiter, scrub_pii, spend_tracker
from evals.run_chat_eval import run_all_evals


client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_guards():
    rate_limiter.configure(per_minute=20, per_hour=120)
    rate_limiter.reset()
    spend_tracker.configure(50.0)
    spend_tracker.reset()
    yield
    rate_limiter.configure(per_minute=20, per_hour=120)
    rate_limiter.reset()
    spend_tracker.configure(50.0)
    spend_tracker.reset()


def test_pii_scrubber_strips_personal_details():
    raw = "Reach me at stephen@example.com or +91 9876543210 about booking LGG-2026-AB12."
    cleaned = scrub_pii(raw)
    assert "stephen@example.com" not in cleaned
    assert "9876543210" not in cleaned
    assert "LGG-2026-AB12" not in cleaned
    assert "[EMAIL]" in cleaned
    assert "[PHONE]" in cleaned
    assert "[REF]" in cleaned


def test_llm_client_factory_and_gemini_sse_parse():
    cfg = AIServiceSettings(
        llm_provider="gemini",
        llm_model="gemini-2.5-flash",
        gemini_api_key="test-key-123",
    )
    resolved = get_llm_client(cfg)
    assert isinstance(resolved, GeminiLLMClient)
    assert resolved.provider_name == "gemini"
    assert resolved.model_name == "gemini-2.5-flash"
    assert resolved.is_configured is True

    # Mock SSE streaming response from Gemini API without exposing key in URL
    async def mock_handler(request: httpx.Request) -> httpx.Response:
        assert "key=" not in str(request.url)
        assert request.headers.get("x-goog-api-key") == "test-key-123"
        sse = (
            'data: {"candidates":[{"content":{"parts":[{"text":"Munnar has misty "}]}}]}\n\n'
            'data: {"candidates":[{"content":{"parts":[{"text":"tea estates."}]}}]}\n\n'
        ).encode("utf-8")
        return httpx.Response(200, content=sse, headers={"content-type": "text/event-stream"})

    transport = httpx.MockTransport(mock_handler)
    gem = GeminiLLMClient(model="gemini-2.5-flash", api_key="test-key-123", transport=transport)
    out = asyncio.run(gem.generate(system_prompt="Rules", user_prompt="Munnar?"))
    assert out == "Munnar has misty tea estates."


def test_chat_timeout_triggers_keyword_fallback():
    slow_client = ScriptedLLMClient(timeout_after=True, provider="gemini", model="gemini-2.5-flash")
    req = ChatRequest(
        messages=[ChatMessageInput(role="user", content="Show stays in Munnar")],
        session_id="timeout-test",
    )
    res = asyncio.run(execute_chat_json(req, llm_client=slow_client))
    assert res.fallback_used is True
    assert res.timed_out is True
    assert "Sample Tea Estate Planter Cottage" in res.reply
    assert "Sample" in res.reply
    assert len(res.sources) > 0


def test_chat_monthly_spend_cap_forces_fallback():
    spend_tracker.configure(0.01)
    spend_tracker.reset(spent=0.02)
    stub = ScriptedLLMClient(chunks=["SHOULD NOT CALL LLM"], provider="gemini", model="gemini-2.5-flash")
    req = ChatRequest(
        messages=[ChatMessageInput(role="user", content="Tell me about Alappuzha packages")],
        session_id="cap-test",
    )
    res = asyncio.run(execute_chat_json(req, llm_client=stub))
    assert "SHOULD NOT CALL LLM" not in res.reply
    assert res.fallback_used is True
    assert "Vembanad Houseboat Voyage" in res.reply


def test_chat_endpoint_rate_limit_enforced():
    rate_limiter.configure(per_minute=2, per_hour=10)
    rate_limiter.reset()
    body = {"messages": [{"role": "user", "content": "Best time to visit Munnar?"}], "session_id": "rl-user"}

    r1 = client.post("/chat", json=body)
    r2 = client.post("/chat", json=body)
    r3 = client.post("/chat", json=body)
    assert r1.status_code == 200
    assert r2.status_code == 200
    assert "Too many messages" in r3.text
    assert '"status": 429' in r3.text or '"status":429' in r3.text


def test_chat_endpoint_sse_and_json_missing_destination():
    res_json = client.post(
        "/chat?stream=false",
        json={
            "messages": [{"role": "user", "content": "Hotels in Paris please"}],
            "session_id": "paris-test",
        },
    )
    assert res_json.status_code == 200
    data = res_json.json()
    assert "I don't have that yet" in data["reply"]
    assert data["sources"] == []
    assert data["whatsapp_handoff"]["url"].startswith("https://wa.me/")
    assert "Paris" in data["whatsapp_handoff"]["message"]

    res_sse = client.post(
        "/chat",
        json={
            "messages": [{"role": "user", "content": "Transfer from COK to Munnar price"}],
            "session_id": "munnar-transfer-test",
        },
    )
    assert res_sse.status_code == 200
    assert "event: sources" in res_sse.text
    assert "event: delta" in res_sse.text
    assert "event: done" in res_sse.text


def test_chat_logging_contains_zero_pii(caplog):
    with caplog.at_level("INFO", logger="letgetgo.ai.audit"):
        res = client.post(
            "/chat?stream=false",
            json={
                "messages": [
                    {
                        "role": "user",
                        "content": "My email is alice@secretmail.org phone +91 9988776655, stays in Munnar?",
                    }
                ],
                "session_id": "pii-log-test",
            },
        )
        assert res.status_code == 200

    # Even directly inspecting the chat audit log payload confirms zero PII leaked
    for record in caplog.records:
        msg = record.getMessage()
        assert "alice@secretmail.org" not in msg
        assert "9988776655" not in msg


def test_chat_eval_suite_28_prompts_all_pass():
    prompts_file = Path(__file__).resolve().parent.parent / "evals" / "prompts.json"
    cases = json.loads(prompts_file.read_text(encoding="utf-8"))
    assert len(cases) >= 25

    results = asyncio.run(run_all_evals(prompts_file))
    failed = [r for r in results if not r.passed]
    assert not failed, f"Eval failures: {[(f.case_id, f.failures) for f in failed]}"
