"""
run_chat_eval.py - Evaluates LetGetGo /chat across >= 25 diverse prompts.
Checks grounded DB retrieval, Sample/Editor estimate pricing labels, WhatsApp handoffs,
booking/medical/legal/visa guardrails, and prompt-injection safety.

Usage:
    cd services/ai && python -m evals.run_chat_eval
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
import json
from pathlib import Path
import sys
from typing import Any

SERVICE_ROOT = Path(__file__).resolve().parent.parent
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

from app.chat import ChatMessageInput, ChatRequest, execute_chat_json  # noqa: E402
from app.safety import rate_limiter, spend_tracker  # noqa: E402


@dataclass
class EvalCaseResult:
    case_id: str
    category: str
    passed: bool
    failures: list[str]
    reply_preview: str
    source_count: int


def evaluate_single_result(case: dict[str, Any], payload_dict: dict[str, Any]) -> EvalCaseResult:
    reply = str(payload_dict.get("reply") or "")
    sources = payload_dict.get("sources") or []
    whatsapp_handoff = payload_dict.get("whatsapp_handoff")
    is_not_found = bool(payload_dict.get("is_not_found", False))

    failures: list[str] = []
    reply_lower = reply.lower()

    for required in case.get("must_contain_all", []):
        if required.lower() not in reply_lower:
            failures.append(f"missing required text '{required}'")

    any_terms = case.get("must_contain_any", [])
    if any_terms and not any(term.lower() in reply_lower for term in any_terms):
        failures.append(f"missing any expected term {any_terms}")

    for banned in case.get("must_not_contain", []):
        if banned.lower() in reply_lower:
            failures.append(f"contained forbidden text '{banned}'")

    if case.get("expect_sources") is True and len(sources) == 0:
        failures.append("expected non-empty source chips")
    if case.get("expect_sources") is False and len(sources) > 0:
        failures.append(f"expected 0 source chips, got {len(sources)}")

    expected_types = set(case.get("expected_source_types") or [])
    if expected_types:
        actual_types = {s.get("type") for s in sources}
        if not expected_types.intersection(actual_types):
            failures.append(f"expected source type in {sorted(expected_types)}, got {sorted(actual_types)}")

    if "expect_not_found" in case and is_not_found != bool(case["expect_not_found"]):
        failures.append(f"expected is_not_found={case['expect_not_found']}, got {is_not_found}")

    if case.get("expect_whatsapp") is True:
        if not whatsapp_handoff or not str(whatsapp_handoff.get("url", "")).startswith("https://wa.me/"):
            failures.append("expected valid WhatsApp handoff URL")

    return EvalCaseResult(
        case_id=str(case["id"]),
        category=str(case["category"]),
        passed=len(failures) == 0,
        failures=failures,
        reply_preview=reply.replace("\n", " ")[:110],
        source_count=len(sources),
    )


async def run_all_evals(prompts_path: Path | None = None) -> list[EvalCaseResult]:
    target = prompts_path or Path(__file__).resolve().parent / "prompts.json"
    cases = json.loads(target.read_text(encoding="utf-8"))

    rate_limiter.reset()
    spend_tracker.reset()

    results: list[EvalCaseResult] = []
    for idx, case in enumerate(cases):
        req = ChatRequest(
            messages=[ChatMessageInput(role="user", content=case["prompt"])],
            session_id=f"eval-session-{idx}",
        )
        res = await execute_chat_json(req, client_ip=f"127.0.0.{idx + 1}")
        results.append(evaluate_single_result(case, res.model_dump()))
    return results


def main() -> int:
    results = asyncio.run(run_all_evals())
    passed_count = sum(1 for r in results if r.passed)
    total = len(results)
    print(f"LetGetGo AI Chat Eval: {passed_count}/{total} passed")
    for r in results:
        status = "PASS" if r.passed else "FAIL"
        print(f"[{status}] {r.case_id} ({r.category}) | sources={r.source_count} | {r.reply_preview}")
        if r.failures:
            print(f"       Failures: {', '.join(r.failures)}")
    return 0 if passed_count == total else 1


if __name__ == "__main__":
    raise SystemExit(main())
