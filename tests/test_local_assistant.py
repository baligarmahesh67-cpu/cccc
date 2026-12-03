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


    def test_alluvial_summer_case_returns_four_and_translates_details(self):
        farm = {
            "soil_type": "alluvial", "season": "Summer",
            "rainfall_mm": 49.8, "water_availability": "high", "farm_area_ha": 50
        }
        crops = recommend_crops(farm, limit=8, include_ineligible=True)
        reply, _ = local_farming_reply("ನನ್ನ ಹೊಲದ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ", "kn", farm, crops)
        numbered = [line for line in reply.splitlines() if line[:1].isdigit() and ". " in line]
        self.assertEqual(len(numbered), 4)
        self.assertIn("ಮೆಕ್ಕಲು ಮಣ್ಣು", reply)
        self.assertIn("ಬೇಸಿಗೆ ಋತು", reply)
        self.assertIn("ಹೆಚ್ಚು", reply)
        self.assertNotIn("ಮಣ್ಣು – alluvial", reply)
        self.assertNotIn("ಋತು – Summer", reply)
        self.assertNotIn("Summer ಋತು", reply)
        self.assertIn("ಸಾಪೇಕ್ಷ ನೀರಿನ ಸೂಚ್ಯಂಕ", reply)
        self.assertIn("ಅಂದಾಜು ಬೆಳೆಯುವ ಅವಧಿ", reply)
        self.assertIn("ನಾಲ್ಕನೇ ಬೆಳೆಯನ್ನು ಹೋಲಿಕೆಗಾಗಿ ಮಾತ್ರ ಸೇರಿಸಲಾಗಿದೆ", reply)

