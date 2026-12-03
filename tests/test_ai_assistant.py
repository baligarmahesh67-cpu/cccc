import json
import unittest
from io import BytesIO
from urllib.error import HTTPError
from unittest.mock import patch

from ai_assistant import (
    AssistantQuotaError,
    AssistantRateLimitError,
    AssistantServiceError,
    _extract_reply_and_sources,
    is_configured,
    raise_for_provider_429,
)


class AssistantTests(unittest.TestCase):
    def test_extracts_reply_and_unique_citations(self):
        payload = {
            "output": [{
                "type": "message",
                "content": [{
                    "type": "output_text",
                    "text": "Ragi may match the supplied profile.",
                    "annotations": [
                        {"type": "url_citation", "url": "https://icar.gov.in/", "title": "ICAR"},
                        {"type": "url_citation", "url": "https://icar.gov.in/", "title": "duplicate"},
                    ],
                }],
            }]
        }
        reply, sources = _extract_reply_and_sources(payload)
        self.assertIn("Ragi", reply)
        self.assertEqual(len(sources), 1)
        self.assertEqual(sources[0]["url"], "https://icar.gov.in/")

    def test_empty_provider_response_raises(self):
        with self.assertRaises(AssistantServiceError):
            _extract_reply_and_sources({"output": []})

    def test_quota_error_is_distinguished_from_rate_limit(self):
        body = {
            "error": {
                "type": "insufficient_quota",
                "code": "credit_balance_exhausted",
                "message": "You exceeded your current quota."
            }
        }
        error = HTTPError("https://api.openai.com/v1/responses", 429, "Too Many Requests", {}, BytesIO(json.dumps(body).encode()))
        with self.assertRaises(AssistantQuotaError):
            raise_for_provider_429(error)

    def test_project_spend_limit_is_classified_as_quota(self):
        body = {"error": {"type": "invalid_request_error", "code": "project_spend_limit_exceeded", "message": "Project limit reached"}}
        error = HTTPError("https://api.openai.com/v1/responses", 429, "Too Many Requests", {}, BytesIO(json.dumps(body).encode()))
        with self.assertRaises(AssistantQuotaError):
            raise_for_provider_429(error)

    def test_rate_limit_error_is_distinguished_from_quota(self):
        body = {"error": {"type": "requests", "code": "rate_limit_exceeded", "message": "Rate limit reached"}}
        error = HTTPError("https://api.openai.com/v1/responses", 429, "Too Many Requests", {}, BytesIO(json.dumps(body).encode()))
        with self.assertRaises(AssistantRateLimitError):
            raise_for_provider_429(error)

    def test_unknown_429_stays_generic(self):
        error = HTTPError("https://api.openai.com/v1/responses", 429, "Too Many Requests", {}, BytesIO(b"not-json"))
        with self.assertRaises(AssistantServiceError) as raised:
            raise_for_provider_429(error)
        self.assertNotIsInstance(raised.exception, AssistantQuotaError)
        self.assertNotIsInstance(raised.exception, AssistantRateLimitError)

    def test_api_key_is_read_from_environment(self):
        with patch.dict("os.environ", {"OPENAI_API_KEY": "test-key"}):
            self.assertTrue(is_configured())
        with patch.dict("os.environ", {"OPENAI_API_KEY": ""}):
            self.assertFalse(is_configured())


if __name__ == "__main__":
    unittest.main()
