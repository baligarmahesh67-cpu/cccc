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

## AI farming chatbot
The website includes a circular floating AI Farm Assistant launcher on the right side. It opens a chat panel. The Analyze action displays the farm details it will use so the farmer can review or edit the main form before asking questions. It sends the user's current farm form details to the Flask server, calculates all eight crop comparisons, and explains why crops matched or ranked lower. It supports English and Kannada and uses the OpenAI Responses API with web search for current agricultural questions. Conversation history is kept only for the current chat session.

To enable live AI answers, add OPENAI_API_KEY as a secret environment variable in Render. OPENAI_MODEL is optional and defaults to gpt-6.2-sol. Never commit the API key to GitHub. The Responses API and web-search tool may incur usage charges. Without the key, the chat panel displays a clear setup message.

## Water-demand indicator
Crop cards include a visible bar and an illustrative relative water-demand index range (for example, 30–40% or 85–100%) alongside a qualitative water category. This is a prototype comparison scale only, not the actual percentage of a crop's total water use, not litres or mm, and not an irrigation schedule. FAO explains that crop water needs vary with climate, crop type and growth stage; crop evapotranspiration is commonly calculated as ETc = Kc × ETo. A location- and growth-stage-specific irrigation estimate requires additional agronomic inputs and validated data.


## Troubleshooting AI API HTTP 429 errors
The chatbot now distinguishes API quota/spend-limit failures from temporary request/token rate limits by reading the provider's structured error code. For quota errors, check the API organization's prepaid credit balance and organization/project/API-key spend limits. For rate-limit errors, reduce request bursts and wait before retrying. ChatGPT subscriptions and API Platform billing are separate. The chatbot does not retry 429 requests automatically, to avoid repeated cost or quota-consuming requests.


## No-cost local chatbot fallback
If the OpenAI API key is not configured, or the provider returns quota, rate-limit or service errors, the chat endpoint automatically uses the local deterministic crop-scoring engine. It explains the best four suitable crops, the supplied soil/season/rainfall/water match reasons, stored water-demand index ranges, approximate duration and maintenance notes. It also handles named-crop questions (for example, "Why Ragi?") in English and Kannada. Responses are clearly labelled as local rule-based guidance and do not claim to be live AI or web search. This fallback does not use OpenAI credits.


## Quota-safe chatbot operation
When the OpenAI API project is out of quota, rate-limited, missing its key or unavailable, the chatbot automatically falls back to the local CropWise ranking/guidance engine and continues to answer without API charges. The interface labels those answers as local, rule-based guidance and links the saved crop references. It does not claim that local fallback answers are generated by a live AI model or current web search. Add API credits only if live AI-generated research answers are required.

The browser remembers local-fallback mode for the rest of the chat session after the first provider failure, so follow-up questions do not repeatedly call a quota-exhausted API project.


## Local fallback four-crop display
If fewer than four crop profiles match the preferred soil or season, the local assistant still displays four comparison options. It marks any additional crop as a lower-fit comparison option instead of presenting it as a strong recommendation. The initial farm analysis includes the saved relative water-demand index and approximate growing duration for each displayed crop. Kannada farm input values are localized in the summary.
