"""Fail-safe tests for LLM intent classification and booking entry."""
import unittest
from unittest.mock import AsyncMock, patch

from app.llm_service import LLMService


class ClassifierSafetyTests(unittest.IsolatedAsyncioTestCase):
    async def test_gemini_disabled_ollama_timeout_returns_no_actionable_intent(self):
        service = LLMService()
        service.gemini_keys = []
        with patch.object(service, "_classify_with_ollama", new=AsyncMock(return_value=None)):
            result = await service.classify_intent("đặt lịch sửa laptop", provider=None)
        self.assertIsNone(result)

    async def test_network_down_for_both_providers_returns_no_actionable_intent(self):
        service = LLMService()
        service.gemini_keys = ["dummy"]
        with (
            patch.object(service, "_classify_with_gemini", new=AsyncMock(return_value=None)),
            patch.object(service, "_classify_with_ollama", new=AsyncMock(return_value=None)),
        ):
            result = await service.classify_intent("đặt lịch sửa laptop")
        self.assertIsNone(result)

    async def test_gemini_invalid_json_falls_back_to_ollama(self):
        service = LLMService()
        service.gemini_keys = ["dummy"]
        valid = '{"intents":["technical_question"],"has_question":true,"explicit_booking_request":false,"booking_consent":false,"cancel_booking":false,"order_tracking":false}'
        with (
            patch.object(service, "_classify_with_gemini", new=AsyncMock(return_value="not json")),
            patch.object(service, "_classify_with_ollama", new=AsyncMock(return_value=valid)) as qwen,
        ):
            result = await service.classify_intent("pin tụt nhanh do đâu?")
        self.assertIsNotNone(result)
        qwen.assert_awaited_once()

    async def test_invalid_json_from_both_providers_returns_none(self):
        service = LLMService()
        service.gemini_keys = ["dummy"]
        with (
            patch.object(service, "_classify_with_gemini", new=AsyncMock(return_value="{")),
            patch.object(service, "_classify_with_ollama", new=AsyncMock(return_value="{}")),
        ):
            result = await service.classify_intent("đặt lịch")
        self.assertIsNone(result)

    async def test_consent_with_question_does_not_start_booking(self):
        from app.agent import RepairAgent

        agent = RepairAgent()
        classification = {
            "intents": ["booking_consent", "price_question"],
            "has_question": True,
            "explicit_booking_request": False,
            "booking_consent": True,
            "cancel_booking": False,
            "order_tracking": False,
        }
        with patch("app.agent.start_booking_flow") as start:
            response, state, handled = agent.handle(
                "đồng ý, mà thay pin bao nhiêu?",
                {"awaiting_booking_consent": True},
                intent_classification=classification,
            )
        self.assertEqual((response, state, handled), ("", {"awaiting_booking_consent": True}, False))
        start.assert_not_called()

    async def test_classifier_failure_bypasses_agent_and_continues_rag(self):
        from starlette.requests import Request
        from app import main

        session_id = "test-classifier-failure-no-form"
        main.session_store.pop(session_id, None)
        request = main.ChatRequest(message="Mình muốn đặt lịch sửa laptop", session_id=session_id)
        http_request = Request({"type": "http", "method": "POST", "path": "/chat", "headers": [], "query_string": b""})
        with (
            patch.object(main, "check_ai_chat_rate_limit"),
            patch.object(main.llm_service, "classify_intent", new=AsyncMock(return_value=None)),
            patch.object(main.repair_agent, "handle") as agent_handle,
            patch.object(main.rag_engine, "retrieve", return_value=[]),
            patch.object(main.rag_engine, "get_customer_service_docs", return_value=[]),
            patch.object(main.llm_service, "generate", new=AsyncMock(return_value="Dạ em có thể tư vấn thông tin trước ạ.")),
        ):
            response = await main.chat(request, http_request)
        agent_handle.assert_not_called()
        self.assertEqual(response.intent, "rag_chat")
        self.assertNotIn("flow", main.session_store.get(session_id, {}))
        main.session_store.pop(session_id, None)


if __name__ == "__main__":
    unittest.main()
