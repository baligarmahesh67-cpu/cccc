import unittest

from weather_service import _completed_season_end_years, season_for_month


class WeatherServiceTests(unittest.TestCase):
    def test_month_to_season(self):
        for month in (6, 7, 8, 9, 10):
            self.assertEqual(season_for_month(month), "Kharif")
        for month in (11, 12, 1, 2, 3):
            self.assertEqual(season_for_month(month), "Rabi")
        for month in (4, 5):
            self.assertEqual(season_for_month(month), "Summer")

    def test_five_completed_kharif_seasons_exclude_current_incomplete_season(self):
        self.assertEqual(list(_completed_season_end_years("Kharif", 2026, 9)), [2021, 2022, 2023, 2024, 2025])
        self.assertEqual(list(_completed_season_end_years("Kharif", 2026, 12)), [2022, 2023, 2024, 2025, 2026])

    def test_rabi_uses_latest_completed_season(self):
        self.assertEqual(list(_completed_season_end_years("Rabi", 2026, 12)), [2022, 2023, 2024, 2025, 2026])
        self.assertEqual(list(_completed_season_end_years("Rabi", 2026, 2)), [2021, 2022, 2023, 2024, 2025])

    def test_summer_uses_latest_completed_season(self):
        self.assertEqual(list(_completed_season_end_years("Summer", 2026, 12)), [2022, 2023, 2024, 2025, 2026])
        self.assertEqual(list(_completed_season_end_years("Summer", 2026, 5)), [2021, 2022, 2023, 2024, 2025])


if __name__ == "__main__":
    unittest.main()
