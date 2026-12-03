import unittest
from unittest.mock import patch

from ai_assistant import AssistantServiceError, _extract_reply_and_sources, is_configured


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

    def test_api_key_is_read_from_environment(self):
        with patch.dict("os.environ", {"OPENAI_API_KEY": "test-key"}):
            self.assertTrue(is_configured())
        with patch.dict("os.environ", {"OPENAI_API_KEY": ""}):
            self.assertFalse(is_configured())


if __name__ == "__main__":
    unittest.main()
