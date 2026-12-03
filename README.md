# CropWise – Basic Crop Recommendation System

CropWise is an educational web application that ranks preliminary crop options using soil type, growing season, typical seasonal rainfall and irrigation-water availability. It includes English/Kannada UI text, browser location permission, a local 7-day weather forecast, a five-year historical seasonal-rainfall estimate, crop photographs and short crop guidance.

## Technology
- Front end: HTML, CSS and vanilla JavaScript
- Back end: Python 3 + Flask
- Recommendation logic: transparent rule-based scoring
- Weather provider: Open-Meteo forecast and archive APIs
- Optional database: Supabase (PostgreSQL)
- Hosting: Render
- Source control and CI: GitHub and GitHub Actions

## User features
- English is the default language; Kannada can be selected.
- Use my location asks the browser for permission. Coordinates are sent to the Flask weather endpoint and are not persisted.
- Current temperature, humidity, precipitation, wind, a 7-day forecast and a five-year typical seasonal-rainfall estimate are displayed when available.
- The season is suggested from the current calendar month; farmers should confirm the crop cycle.
- Soil type and irrigation-water availability remain user inputs because GPS cannot measure soil properties or identify a borewell, canal or irrigation access.
- Farm area in hectares is optional. It is recorded only in opted-in Supabase history; it does not currently change crop scores or calculate input quantities.
- Results are limited to the best four crops. A crop image opens in a larger dialog.
- Crop cards show match score, reasons, an approximate growing-duration range, qualitative water-need label and brief maintenance tips in English or Kannada.
- History is saved only when the user explicitly checks the optional consent box and Supabase credentials are configured.

## Weather data
The application calls the Open-Meteo Forecast API for current conditions and a daily 7-day forecast. It calls the Open-Meteo Historical Weather API for precipitation sums over the previous five completed years for the current suggested season.

The historical seasonal rainfall is an average estimate, not a guarantee for the coming growing season. When archive data are unavailable, the user must enter a local seasonal estimate. Weather is not used to infer soil type, irrigation infrastructure or the precise farm boundary.

## Recommendation logic
| Rule | Maximum points |
|---|---:|
| Soil profile match | 35 |
| Season profile match | 25 |
| Rainfall-band proximity | 25 |
| Water-level profile match | 15 |
| Total | 100 |

This is a match score, not a percentage probability of crop success, yield prediction or official agronomic threshold. The numerical rainfall bands and soil/water preferences are prototype assumptions. Only the best four eligible profiles are returned by default.

Growing-duration ranges and care notes are approximate educational guidance. The qualitative water label reflects the stored crop profile; it is not a measured irrigation-volume calculation. Confirm decisions with the local Krishi Vigyan Kendra (KVK), State Agricultural University or agriculture department.

## Supabase setup (optional)
1. Create a Supabase project.
2. Open the SQL Editor and run the file supabase/schema.sql.
3. In Render, add the environment variables SUPABASE_URL (your project URL) and SUPABASE_SERVICE_ROLE_KEY (your service-role secret).
4. Never add the service-role key to JavaScript, HTML, GitHub or a public environment file. Keep it only in Render's secret environment-variable settings.
5. History inserts occur only after explicit user opt-in. Exact GPS coordinates are not stored. Row-level security is enabled; no anonymous user policies are created.

Without these environment variables, the website still works; optional history saving reports that Supabase is not configured. No Supabase credentials have been committed.

## Local setup
Create and activate a Python virtual environment, install requirements.txt, then run python app.py. Open http://127.0.0.1:5000. Browser geolocation normally requires HTTPS, so use the Render HTTPS URL to test the location feature on a phone.

## Run tests
Run python -m unittest discover -s tests -v, python -m compileall -q app.py recommender.py crop_data.py crop_guidance.py weather_service.py tests, and node --check static/js/app.js.

## API endpoints
- GET / – website.
- GET /health – service health.
- POST /api/weather – validates coordinates and returns weather / historical rainfall data.
- POST /api/recommend – validates farm data and returns up to four ranked crops.

## Render deployment
The repository is linked to the Render web service. Build command: pip install -r requirements.txt. Start command: gunicorn app:app --bind 0.0.0.0:$PORT. Health check: /health. Pushes to main trigger deployment.

## References
- Open-Meteo Forecast API: https://open-meteo.com/en/docs
- Open-Meteo Historical Weather API: https://open-meteo.com/en/docs/historical-weather-api
- ICAR Karnataka agriculture and important crops: https://www.icar.gov.in/en/node/17269
- ICAR Kharif Agro-Advisories for Farmers 2025: https://icar.gov.in/sites/default/files/2025-10/ICAR-En-Kharif-Agro-Advisories-for-Farmers-2025.pdf
- Supabase Python client: https://supabase.com/docs/reference/python/introduction