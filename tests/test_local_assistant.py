import unittest

from local_assistant import local_farming_reply
from recommender import recommend_crops


class LocalAssistantTests(unittest.TestCase):
    def setUp(self):
        self.farm = {
            "soil_type": "red",
            "season": "Kharif",
            "rainfall_mm": 700,
            "water_availability": "low",
            "farm_area_ha": 1.5,
        }
        self.crops = recommend_crops(self.farm, limit=8, include_ineligible=True)

    def test_initial_analysis_returns_four_crops_and_reference_links(self):
        reply, sources = local_farming_reply(
            "Analyse my submitted farm details", "en", self.farm, self.crops
        )
        self.assertIn("four highest-ranked suitable crops", reply)
        self.assertIn("/100", reply)
        self.assertTrue(sources)
        self.assertTrue(all(item["url"].startswith("https://") for item in sources))

    def test_named_crop_followup_explains_reasons_water_and_duration(self):
        reply, _ = local_farming_reply(
            "Why Ragi? How much water and how many days?", "en", self.farm, self.crops
        )
        self.assertIn("match score:", reply)
        self.assertIn("relative project index", reply)
        self.assertIn("Approximate growing duration", reply)

    def test_kannada_followup_uses_kannada_crop_guidance(self):
        reply, _ = local_farming_reply(
            "ರಾಗಿ ಏಕೆ ಸೂಕ್ತ? ನೀರು ಎಷ್ಟು ಬೇಕು?", "kn", self.farm, self.crops
        )
        self.assertIn("ರಾಗಿ", reply)
        self.assertIn("ನೀರಿನ ಮಟ್ಟ", reply)

    def test_local_mode_discloses_no_live_ai(self):
        reply, _ = local_farming_reply(
            "Hi", "en", self.farm, self.crops
        )
        self.assertIn("does not use live AI or web search", reply)

    def test_unknown_crop_question_returns_ranked_options(self):
        reply, _ = local_farming_reply(
            "Which crops are best?", "en", self.farm, self.crops
        )
        self.assertIn("highest-ranked suitable crops", reply)


if __name__ == "__main__":
    unittest.main()
