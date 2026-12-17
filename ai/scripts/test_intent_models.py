"""Run the fixed 50-case intent corpus against one provider at a time.

Examples (from ai/):
  .venv/Scripts/python.exe scripts/test_intent_models.py --provider gemini
  .venv/Scripts/python.exe scripts/test_intent_models.py --provider ollama
"""
import argparse
import asyncio
import json
from pathlib import Path
import sys

AI_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AI_DIR))
from app.llm_service import llm_service


async def run(provider: str, model: str = "") -> int:
    corpus_path = AI_DIR / "tests" / "intent_cases.json"
    cases = json.loads(corpus_path.read_text(encoding="utf-8"))
    if provider == "ollama":
        await llm_service.check_availability()
        if model:
            llm_service.active_model = model
    failures = []
    for case in cases:
        result = await llm_service.classify_intent(
            message=case["message"],
            history=case.get("history", []),
            session_state=case.get("session_state", {}),
            provider=provider,
        )
        if result is None:
            failures.append((case["id"], "classifier unavailable or invalid JSON", None))
            print(f"FAIL {case['id']} {case['message']} => unavailable/invalid JSON")
            continue
        mismatches = {
            key: {"expected": expected, "actual": result.get(key)}
            for key, expected in case["expected"].items()
            if result.get(key) != expected
        }
        if mismatches:
            failures.append((case["id"], case["message"], mismatches))
            print(f"FAIL {case['id']} {case['message']} => {json.dumps(mismatches, ensure_ascii=False)}")
        else:
            print(f"PASS {case['id']}")
    model_label = f" ({model})" if model else ""
    print(f"\n{provider.upper()}{model_label}: {len(cases) - len(failures)}/{len(cases)} passed; {len(failures)} failed")
    if failures:
        print("Failed case IDs: " + ", ".join(item[0] for item in failures))
    return 1 if failures else 0


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser()
    parser.add_argument("--provider", choices=("gemini", "ollama"), required=True)
    parser.add_argument("--model", default="", help="Optional Ollama model override for this run")
    args = parser.parse_args()
    return asyncio.run(run(args.provider, args.model))


if __name__ == "__main__":
    raise SystemExit(main())
