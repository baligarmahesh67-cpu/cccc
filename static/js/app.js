(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('recommend-form'), submit = $('submit-button'), empty = $('empty-state');
  const loading = $('loading-state'), error = $('error-state'), resultState = $('recommendation-state');
  const resultsList = $('recommendation-list'), weatherStatus = $('weather-status');
  let language = 'en', lastWeather = null, lastPayload = null;

  const dict = {
    en: {
      heroTitle:'Find crops that fit<br><span>your field.</span>', weatherLoaded:'Local weather loaded. Please still confirm your soil type and irrigation water.',
      weatherFailed:'Could not load location weather. Please try again or enter rainfall manually.',
      permissionDenied:'Location permission was denied. Allow location access in browser settings, or enter rainfall manually.',
      locationUnsupported:'This browser does not support location. Enter rainfall manually.',
      locating:'Getting your location and checking nearby weather…', archiveUnavailable:'Historical seasonal rainfall is unavailable. Please enter a local seasonal estimate.',
      season:'Seasonal context', current:'CURRENT WEATHER', humidity:'Humidity', rain:'Rain now', wind:'Wind',
      seven:'7-day forecast', score:'Match score', why:'Why it matches', duration:'Growing duration', water:'Water need', waterIndex:'Estimated relative water-demand range', waterIndexNote:'This is a rough comparison index, not the actual percentage of total crop water or an irrigation volume. Real water need changes with weather, soil, crop variety and growth stage.', waterLess:'Lower', waterMore:'Higher',
      care:'Simple care tips', photo:'Photo credit', reference:'Agricultural reference', matches:'crop matches',
      disclaimer:'This is a rule-based match score, not a percentage chance of crop success or a yield prediction.',
      saved:'Recommendation history saved.', notSaved:'Recommendation was not saved. The result is still available.',
      noMatches:'No crop profile matched the selected soil or season. Ask a local agriculture expert for guidance.',
      error:'Could not get recommendations. Please try again.'
    },
    kn: {
      heroTitle:'ನಿಮ್ಮ ಹೊಲಕ್ಕೆ ಹೊಂದುವ<br><span>ಬೆಳೆಗಳನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.</span>',
      weatherLoaded:'ಸ್ಥಳೀಯ ಹವಾಮಾನ ಲಭ್ಯವಾಗಿದೆ. ಮಣ್ಣಿನ ಪ್ರಕಾರ ಮತ್ತು ನೀರಾವರಿ ನೀರನ್ನು ಇನ್ನೂ ದೃಢಪಡಿಸಿ.',
      weatherFailed:'ಸ್ಥಳೀಯ ಹವಾಮಾನ ಪಡೆಯಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಮಳೆಯ ಅಂದಾಜನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.',
      permissionDenied:'ಸ್ಥಳ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಮಳೆಯ ಅಂದಾಜನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.',
      locationUnsupported:'ಈ ಬ್ರೌಸರ್ ಸ್ಥಳ ಸೇವೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. ಮಳೆಯ ಅಂದಾಜನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.',
      locating:'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಪಡೆದು ಹವಾಮಾನ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…', archiveUnavailable:'ಹಿಂದಿನ ಋತುಮಾನದ ಮಳೆಯ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ಸ್ಥಳೀಯ ಮಳೆಯ ಅಂದಾಜನ್ನು ನಮೂದಿಸಿ.',
      season:'ಋತುಮಾನದ ಮಾಹಿತಿ', current:'ಪ್ರಸ್ತುತ ಹವಾಮಾನ', humidity:'ತೇವಾಂಶ', rain:'ಪ್ರಸ್ತುತ ಮಳೆ', wind:'ಗಾಳಿ',
      seven:'7 ದಿನಗಳ ಹವಾಮಾನ', score:'ಹೊಂದಾಣಿಕೆ ಅಂಕ', why:'ಹೊಂದಾಣಿಕೆಯ ಕಾರಣ', duration:'ಬೆಳೆಯುವ ಅವಧಿ',
      water:'ನೀರಿನ ಅವಶ್ಯಕತೆ', waterIndex:'ಅಂದಾಜು ಸಾಪೇಕ್ಷ ನೀರಿನ ಬೇಡಿಕೆ ಪ್ರಮಾಣ', waterIndexNote:'ಇದು ಹೋಲಿಕೆ ಅಂದಾಜು ಮಾತ್ರ; ಒಟ್ಟು ನೀರಿನ ನಿಖರ ಶೇಕಡಾವಾರು ಅಥವಾ ನೀರಾವರಿ ಪ್ರಮಾಣವಲ್ಲ. ನಿಜವಾದ ನೀರಿನ ಅಗತ್ಯ ಹವಾಮಾನ, ಮಣ್ಣು, ತಳಿ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಂತದಿಂದ ಬದಲಾಗುತ್ತದೆ.', waterLess:'ಕಡಿಮೆ', waterMore:'ಹೆಚ್ಚು', care:'ಸರಳ ಆರೈಕೆ ಸಲಹೆಗಳು', photo:'ಚಿತ್ರದ ಕೃಪೆ', reference:'ಕೃಷಿ ಉಲ್ಲೇಖ',
      matches:'ಬೆಳೆ ಹೊಂದಾಣಿಕೆಗಳು', disclaimer:'ಇದು ನಿಯಮಾಧಾರಿತ ಹೊಂದಾಣಿಕೆ ಅಂಕ ಮಾತ್ರ. ಬೆಳೆ ಯಶಸ್ಸಿನ ಶೇಕಡಾವಾರು ಸಾಧ್ಯತೆ ಅಥವಾ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ಅಲ್ಲ.',
      saved:'ಶಿಫಾರಸು ಇತಿಹಾಸವನ್ನು ಉಳಿಸಲಾಗಿದೆ.', notSaved:'ಶಿಫಾರಸನ್ನು ಉಳಿಸಲಾಗಿಲ್ಲ. ಫಲಿತಾಂಶ ಲಭ್ಯವಿದೆ.',
      noMatches:'ಆಯ್ಕೆ ಮಾಡಿದ ಮಣ್ಣು ಅಥವಾ ಋತುವಿಗೆ ಬೆಳೆ ಹೊಂದಿಕೆಯಾಗಲಿಲ್ಲ. ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      error:'ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
    }
  };
  function t(key) { return (dict[language] && dict[language][key]) || dict.en[key] || key; }

  const labels = {
    en: {
      systemName:'BASIC CROP RECOMMENDATION SYSTEM', heroEyebrow:'SMARTER CROP PLANNING',
      heroDescription:'Get a local weather view and a simple shortlist of crops that match your farm conditions.',
      heroPoint1:'✓ English and Kannada',heroPoint2:'✓ Local weather context',heroPoint3:'✓ Clear crop guidance',
      locationStep:'LOCATION WEATHER',weatherTitle:'Check weather near your farm',
      weatherIntro:'Allow location access to view current conditions, a 7-day forecast and typical seasonal rainfall.',
      useLocation:'Use my location',locationPrivacy:'Your location is used only to request weather information. Exact GPS coordinates are not saved.',
      currentWeather:'CURRENT WEATHER',yourArea:'Your area',seasonalContext:'SEASONAL CONTEXT',
      fiveYearAverage:'Average seasonal rainfall over the previous five completed years (when available).',
      sevenDayForecast:'7-day forecast',stepOne:'STEP 01',farmDetails:'Tell us about your farm',required:'* Required',
      soilLabel:'Soil type *',selectSoil:'Select soil type',redSoil:'Red soil',blackSoil:'Black soil',alluvialSoil:'Alluvial soil',
      claySoil:'Clay soil',sandySoil:'Sandy soil',loamySoil:'Loamy soil',lateriteSoil:'Laterite soil',
      seasonLabel:'Growing season *',selectSeason:'Select season',kharif:'Kharif (monsoon)',rabi:'Rabi (winter)',summer:'Summer',
      seasonHelp:'Location can suggest the current season. Please confirm it for your crop cycle.',
      rainfallLabel:'Expected seasonal rainfall *',rainfallHelp:'Location may fill a five-year typical seasonal average. You can edit it using local information.',
      waterLabel:'Water available for irrigation *',selectWater:'Select water availability',lowWater:'Low – limited irrigation',
      moderateWater:'Moderate',highWater:'High – reliable irrigation',
      waterHelp:'GPS cannot detect your borewell, canal or irrigation supply. Please select this yourself.',
      areaLabel:'Farm area (optional)',areaHelp:'Enter the area in hectares. The current crop score does not change with farm size.',
      saveHistory:'Save my recommendation details in project history (optional)',recommendButton:'Show my best 4 crops',
      privacyNote:'Details are processed for this result. History is saved only when you opt in and Supabase is configured.',
      stepTwo:'STEP 02',matchesAppear:'Your best crop matches will appear here',
      completeForm:'Complete the farm details and select Show my best 4 crops.',
      farmInputs:'Farm inputs',cropProfiles:'Crop profiles',topMatches:'Top matches',
      checkingConditions:'Checking your farm conditions…',topCropRecommendations:'Your best crop recommendations',
      changeDetails:'Change farm details',howItWorks:'HOW IT WORKS',simpleSteps:'Simple steps for crop planning',
      stepLocation:'Check local weather',stepLocationText:'Allow location access to view local weather and seasonal rainfall context.',
      stepSoil:'Choose soil',stepSoilText:'Select the soil type found in your field.',
      stepWater:'Confirm water',stepWaterText:'Select the water available for irrigation and check the farm area if needed.',
      stepReview:'Review four crops',stepReviewText:'Compare crop images, match scores and simple growing guidance.',
      referencesTitle:'Agricultural references',
      referencesNote:'Crop profiles are a preliminary educational guide. Weather information is not a guarantee of future rainfall. Confirm planting decisions with local agricultural experts.',
      academicPrototype:'Academic project prototype',expertAdvice:'Verify final decisions with local agricultural experts.'
    },
    kn: {
      systemName:'ಮೂಲ ಬೆಳೆ ಶಿಫಾರಸು ವ್ಯವಸ್ಥೆ',heroEyebrow:'ಉತ್ತಮ ಬೆಳೆ ಯೋಜನೆ',
      heroDescription:'ನಿಮ್ಮ ಹೊಲದ ಪರಿಸ್ಥಿತಿಗೆ ಹೊಂದುವ ಬೆಳೆಗಳ ಪಟ್ಟಿ ಮತ್ತು ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಿರಿ.',
      heroPoint1:'✓ ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ',heroPoint2:'✓ ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮಾಹಿತಿ',heroPoint3:'✓ ಸರಳ ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ',
      locationStep:'ಸ್ಥಳೀಯ ಹವಾಮಾನ',weatherTitle:'ನಿಮ್ಮ ಹೊಲದ ಹವಾಮಾನ ಪರಿಶೀಲಿಸಿ',
      weatherIntro:'ಪ್ರಸ್ತುತ ಹವಾಮಾನ, 7 ದಿನಗಳ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಸಾಮಾನ್ಯ ಋತುಮಾನದ ಮಳೆಯ ಮಾಹಿತಿಗೆ ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ.',
      useLocation:'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ',locationPrivacy:'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹವಾಮಾನ ಮಾಹಿತಿ ಪಡೆಯಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ನಿಖರ GPS ಸ್ಥಳವನ್ನು ಉಳಿಸುವುದಿಲ್ಲ.',
      currentWeather:'ಪ್ರಸ್ತುತ ಹವಾಮಾನ',yourArea:'ನಿಮ್ಮ ಪ್ರದೇಶ',seasonalContext:'ಋತುಮಾನದ ಮಾಹಿತಿ',
      fiveYearAverage:'ಲಭ್ಯವಿದ್ದರೆ ಹಿಂದಿನ ಐದು ಪೂರ್ಣ ವರ್ಷಗಳ ಸರಾಸರಿ ಋತುಮಾನದ ಮಳೆ.',
      sevenDayForecast:'7 ದಿನಗಳ ಹವಾಮಾನ',stepOne:'ಹಂತ 01',farmDetails:'ನಿಮ್ಮ ಹೊಲದ ಮಾಹಿತಿ ನೀಡಿ',required:'* ಕಡ್ಡಾಯ',
      soilLabel:'ಮಣ್ಣಿನ ಪ್ರಕಾರ *',selectSoil:'ಮಣ್ಣಿನ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ',redSoil:'ಕೆಂಪು ಮಣ್ಣು',blackSoil:'ಕಪ್ಪು ಮಣ್ಣು',
      alluvialSoil:'ಮೆಕ್ಕಲು ಮಣ್ಣು',claySoil:'ಜೇಡಿ ಮಣ್ಣು',sandySoil:'ಮರಳು ಮಣ್ಣು',loamySoil:'ಲೋಮಿ ಮಣ್ಣು',lateriteSoil:'ಲ್ಯಾಟರೈಟ್ ಮಣ್ಣು',
      seasonLabel:'ಬೆಳೆಯುವ ಋತು *',selectSeason:'ಋತು ಆಯ್ಕೆಮಾಡಿ',kharif:'ಖರೀಫ್ (ಮಳೆಗಾಲ)',rabi:'ರಬಿ (ಚಳಿಗಾಲ)',summer:'ಬೇಸಿಗೆ',
      seasonHelp:'ಸ್ಥಳದ ಆಧಾರದ ಮೇಲೆ ಋತುವನ್ನು ಸೂಚಿಸಬಹುದು. ನಿಮ್ಮ ಬೆಳೆ ಚಕ್ರಕ್ಕೆ ಸರಿಹೊಂದುವುದನ್ನು ದೃಢಪಡಿಸಿ.',
      rainfallLabel:'ನಿರೀಕ್ಷಿತ ಋತುಮಾನದ ಮಳೆ *',rainfallHelp:'ಸ್ಥಳದ ಆಧಾರದ ಮೇಲೆ ಐದು ವರ್ಷದ ಸಾಮಾನ್ಯ ಮಳೆಯ ಅಂದಾಜು ತುಂಬಬಹುದು. ಸ್ಥಳೀಯ ಮಾಹಿತಿಯಿಂದ ಬದಲಾಯಿಸಬಹುದು.',
      waterLabel:'ನೀರಾವರಿಗೆ ಲಭ್ಯವಿರುವ ನೀರು *',selectWater:'ನೀರಿನ ಲಭ್ಯತೆ ಆಯ್ಕೆಮಾಡಿ',lowWater:'ಕಡಿಮೆ – ಸೀಮಿತ ನೀರಾವರಿ',
      moderateWater:'ಮಧ್ಯಮ',highWater:'ಹೆಚ್ಚು – ನಿರಂತರ ನೀರಾವರಿ',
      waterHelp:'GPS ಮೂಲಕ ಬೋರ್‌ವೆಲ್, ಕಾಲುವೆ ಅಥವಾ ನೀರಾವರಿ ಲಭ್ಯತೆ ತಿಳಿಯುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ನೀವೇ ಆಯ್ಕೆಮಾಡಿ.',
      areaLabel:'ಹೊಲದ ವಿಸ್ತೀರ್ಣ (ಐಚ್ಛಿಕ)',areaHelp:'ವಿಸ್ತೀರ್ಣವನ್ನು ಹೆಕ್ಟೇರ್‌ನಲ್ಲಿ ನಮೂದಿಸಿ. ಪ್ರಸ್ತುತ ಬೆಳೆ ಅಂಕವು ವಿಸ್ತೀರ್ಣದಿಂದ ಬದಲಾಗುವುದಿಲ್ಲ.',
      saveHistory:'ನನ್ನ ಶಿಫಾರಸು ವಿವರಗಳನ್ನು ಯೋಜನೆಯ ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿಸಿ (ಐಚ್ಛಿಕ)',recommendButton:'ಉತ್ತಮ 4 ಬೆಳೆಗಳನ್ನು ತೋರಿಸಿ',
      privacyNote:'ವಿವರಗಳನ್ನು ಈ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಬಳಸಲಾಗುತ್ತದೆ. ನೀವು ಒಪ್ಪಿ Supabase ಹೊಂದಿಸಿದರೆ ಮಾತ್ರ ಇತಿಹಾಸ ಉಳಿಸಲಾಗುತ್ತದೆ.',
      stepTwo:'ಹಂತ 02',matchesAppear:'ನಿಮ್ಮ ಉತ್ತಮ ಬೆಳೆ ಹೊಂದಾಣಿಕೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ',
      completeForm:'ಹೊಲದ ವಿವರಗಳನ್ನು ತುಂಬಿ ಉತ್ತಮ 4 ಬೆಳೆಗಳನ್ನು ತೋರಿಸಿ ಆಯ್ಕೆಮಾಡಿ.',
      farmInputs:'ಹೊಲದ ವಿವರಗಳು',cropProfiles:'ಬೆಳೆಗಳ ಪ್ರೊಫೈಲ್',topMatches:'ಉತ್ತಮ ಹೊಂದಾಣಿಕೆಗಳು',
      checkingConditions:'ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',topCropRecommendations:'ನಿಮ್ಮ ಉತ್ತಮ ಬೆಳೆ ಶಿಫಾರಸುಗಳು',
      changeDetails:'ಹೊಲದ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಿ',howItWorks:'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',simpleSteps:'ಬೆಳೆ ಯೋಜನೆಗೆ ಸರಳ ಹಂತಗಳು',
      stepLocation:'ಸ್ಥಳೀಯ ಹವಾಮಾನ ನೋಡಿ',stepLocationText:'ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮತ್ತು ಋತುಮಾನದ ಮಳೆಯ ಮಾಹಿತಿ ಪಡೆಯಲು ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ.',
      stepSoil:'ಮಣ್ಣನ್ನು ಆಯ್ಕೆಮಾಡಿ',stepSoilText:'ನಿಮ್ಮ ಹೊಲದಲ್ಲಿರುವ ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      stepWater:'ನೀರನ್ನು ದೃಢಪಡಿಸಿ',stepWaterText:'ನೀರಾವರಿಗೆ ಲಭ್ಯವಿರುವ ನೀರನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಅಗತ್ಯವಿದ್ದರೆ ಹೊಲದ ವಿಸ್ತೀರ್ಣ ನೀಡಿ.',
      stepReview:'ನಾಲ್ಕು ಬೆಳೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',stepReviewText:'ಬೆಳೆಗಳ ಚಿತ್ರಗಳು, ಹೊಂದಾಣಿಕೆ ಅಂಕಗಳು ಮತ್ತು ಸರಳ ಕೃಷಿ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ.',
      referencesTitle:'ಕೃಷಿ ಉಲ್ಲೇಖಗಳು',
      referencesNote:'ಬೆಳೆ ವಿವರಗಳು ಪ್ರಾಥಮಿಕ ಶೈಕ್ಷಣಿಕ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ. ಹವಾಮಾನ ಮಾಹಿತಿ ಭವಿಷ್ಯದ ಮಳೆಯ ಖಾತರಿಯಲ್ಲ. ಬಿತ್ತನೆ ನಿರ್ಧಾರಕ್ಕೆ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      academicPrototype:'ಶೈಕ್ಷಣಿಕ ಯೋಜನೆಯ ಮಾದರಿ',expertAdvice:'ಅಂತಿಮ ನಿರ್ಧಾರಕ್ಕೆ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
    }
  };

  function setLanguage(value) {
    language = value === 'kn' ? 'kn' : 'en';
    document.documentElement.lang = language === 'kn' ? 'kn' : 'en';
    const map = labels[language];
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const text = map[node.dataset.i18n] || labels.en[node.dataset.i18n];
      if (text) {
        if (node.dataset.i18n === 'heroTitle') node.innerHTML = text;
        else node.textContent = text;
      }
    });
    document.querySelectorAll('option[data-i18n]').forEach((node) => {
      const text = map[node.dataset.i18n] || labels.en[node.dataset.i18n];
      if (text) node.textContent = text;
    });
    $('language-select').value = language;
    if (lastWeather) renderWeather(lastWeather);
    if (lastPayload) renderResults(lastPayload);
    try { localStorage.setItem('cropwise-language', language); } catch (_) {}
  }
  function showOnly(target) {
    [empty, loading, error, resultState].forEach((node) => { node.hidden = node !== target; });
  }
  function addText(parent, tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = String(value == null ? '' : value);
    parent.appendChild(node);
    return node;
  }

  function renderWeather(data) {
    lastWeather = data;
    $('weather-grid').hidden = false;
    $('forecast-wrap').hidden = false;
    $('current-temperature').textContent = data.current.temperature_c == null ? '—' : Math.round(data.current.temperature_c) + '°C';
    $('current-humidity').textContent = data.current.humidity_percent == null ? '—' : data.current.humidity_percent + '%';
    $('current-rain').textContent = data.current.precipitation_mm == null ? '—' : data.current.precipitation_mm + ' mm';
    $('current-wind').textContent = data.current.wind_speed_kmh == null ? '—' : Math.round(data.current.wind_speed_kmh) + ' km/h';
    $('current-season').textContent = t('season') + ': ' + data.season;
    $('season').value = data.season;
    $('seasonal-rainfall').textContent = data.seasonal_rainfall_mm == null ? t('archiveUnavailable') :
      data.seasonal_rainfall_mm + ' mm (' + (language === 'kn' ? '5 ವರ್ಷದ ಸರಾಸರಿ' : 'five-year average') + ')';
    if (data.seasonal_rainfall_mm != null) $('rainfall_mm').value = data.seasonal_rainfall_mm;
    const forecastList = $('forecast-list');
    forecastList.replaceChildren();
    (data.forecast || []).forEach((day) => {
      const card = document.createElement('article'); card.className = 'forecast-day';
      const date = new Date(day.date + 'T12:00:00');
      addText(card,'strong','',new Intl.DateTimeFormat(language === 'kn' ? 'kn-IN' : 'en-IN',{weekday:'short'}).format(date));
      addText(card,'span','',(day.high_c == null ? '—' : Math.round(day.high_c)) + '° / ' + (day.low_c == null ? '—' : Math.round(day.low_c)) + '°');
      addText(card,'small','',(day.rain_mm == null ? '—' : day.rain_mm) + ' mm · ' + (day.rain_probability == null ? '—' : day.rain_probability) + '%');
      forecastList.appendChild(card);
    });
  }

  $('language-select').addEventListener('change', (event) => setLanguage(event.target.value));
  $('location-button').addEventListener('click', () => {
    if (!navigator.geolocation) { weatherStatus.textContent = t('locationUnsupported'); return; }
    weatherStatus.textContent = t('locating');
    $('location-button').disabled = true;
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const response = await fetch('/api/weather',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify({latitude:position.coords.latitude,longitude:position.coords.longitude})});
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t('weatherFailed'));
        renderWeather(data); weatherStatus.textContent = t('weatherLoaded');
      } catch (err) { weatherStatus.textContent = err.message || t('weatherFailed'); }
      finally { $('location-button').disabled = false; }
    }, (err) => {
      weatherStatus.textContent = err.code === 1 ? t('permissionDenied') : t('weatherFailed');
      $('location-button').disabled = false;
    },{enableHighAccuracy:false,timeout:15000,maximumAge:300000});
  });

  function openCropImage(src, alt) {
    $('dialog-image').src = src; $('dialog-image').alt = alt;
    $('dialog-caption').textContent = alt; $('crop-dialog').showModal();
  }
  $('dialog-close').addEventListener('click', () => $('crop-dialog').close());
  $('crop-dialog').addEventListener('click', (event) => { if (event.target === $('crop-dialog')) $('crop-dialog').close(); });

  function renderResults(payload) {
    lastPayload = payload;
    if (!payload || !Array.isArray(payload.recommendations)) throw new Error('Invalid recommendation response.');
    resultsList.replaceChildren();
    $('result-count').textContent = payload.count + ' ' + t('matches');
    $('result-notice').textContent = (payload.notice || '') + ' ' + t('disclaimer');
    $('history-message').textContent = payload.history_message || '';
    if (!payload.recommendations.length) { addText(resultsList,'div','error-state',t('noMatches')); return; }
    payload.recommendations.slice(0,4).forEach((crop) => {
      const card = document.createElement('article'); card.className = 'crop-card';
      const imageButton = document.createElement('button'); imageButton.type = 'button'; imageButton.className = 'crop-image-button';
      const cropName = language === 'kn' ? crop.name_kn : crop.name;
      imageButton.setAttribute('aria-label',cropName);
      const img = document.createElement('img'); img.src = crop.image_url; img.alt = cropName; img.loading = 'lazy';
      img.onerror = () => { img.onerror = null; img.src = '/static/crop-placeholder.svg'; };
      imageButton.appendChild(img); imageButton.addEventListener('click',() => openCropImage(img.src,cropName)); card.appendChild(imageButton);
      const top = document.createElement('div'); top.className = 'crop-card-top';
      addText(top,'h3','',cropName); addText(top,'span','score',t('score') + ': ' + Math.round(crop.match_score) + '/100');
      card.appendChild(top);
      const track = document.createElement('div'); track.className = 'score-track';
      const fill = document.createElement('div'); fill.className = 'score-fill';
      fill.style.width = Math.min(100,Math.max(0,Number(crop.match_score)||0)) + '%'; track.appendChild(fill); card.appendChild(track);
      addText(card,'p','crop-description',language === 'kn' ? crop.description_kn : crop.description);
      addText(card,'strong','why-title',t('why'));
      const reasons = document.createElement('ul'); reasons.className = 'crop-reasons';
      (language === 'kn' ? crop.reasons_kn : crop.reasons || []).slice(0,4).forEach((reason) => addText(reasons,'li','',reason));
      card.appendChild(reasons);
      const guidance = document.createElement('div'); guidance.className = 'crop-guidance';
      const duration = document.createElement('div'); duration.className = 'guidance-row';
      addText(duration,'span','guidance-label',t('duration'));
      addText(duration,'strong','',language === 'kn' ? crop.duration_kn : crop.duration_days); guidance.appendChild(duration);
      const water = document.createElement('div'); water.className = 'guidance-row';
      addText(water,'span','guidance-label',t('water'));
      addText(water,'strong','',language === 'kn' ? crop.water_need_kn : crop.water_need); guidance.appendChild(water);
      const waterIndex = document.createElement('div'); waterIndex.className = 'guidance-row';
      addText(waterIndex,'span','guidance-label',t('waterIndex'));
      const waterMin = Number(crop.water_demand_index_min_pct);
      const waterMax = Number(crop.water_demand_index_max_pct);
      addText(waterIndex,'strong','water-index-value',`${waterMin}–${waterMax}%`);
      guidance.appendChild(waterIndex);
      const waterTrack = document.createElement('div'); waterTrack.className = 'water-index-track';
      waterTrack.setAttribute('role','img');
      waterTrack.setAttribute('aria-label',`${t('waterIndex')}: ${waterMin}–${waterMax}%`);
      const waterFill = document.createElement('div'); waterFill.className = 'water-index-fill';
      waterFill.style.width = `${Math.min(100,Math.max(0,(waterMin+waterMax)/2))}%`;
      waterTrack.appendChild(waterFill); guidance.appendChild(waterTrack);
      const waterLegend = document.createElement('div'); waterLegend.className = 'water-index-legend';
      addText(waterLegend,'span','',t('waterLess')); addText(waterLegend,'span','',t('waterMore'));
      guidance.appendChild(waterLegend);
      addText(guidance,'p','water-index-note',t('waterIndexNote'));
      addText(guidance,'span','guidance-label',t('care'));
      addText(guidance,'p','maintenance-text',language === 'kn' ? crop.maintenance_kn : crop.maintenance);
      card.appendChild(guidance);
      const evidence = document.createElement('div'); evidence.className = 'evidence';
      const credit = addText(evidence,'a','',t('photo') + ': ' + crop.image_credit);
      credit.href = crop.image_credit_url; credit.target = '_blank'; credit.rel = 'noopener noreferrer';
      evidence.appendChild(document.createElement('br'));
      const reference = addText(evidence,'a','',t('reference'));
      reference.href = crop.source; reference.target = '_blank'; reference.rel = 'noopener noreferrer';
      card.appendChild(evidence); resultsList.appendChild(card);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); if (!form.reportValidity()) return;
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.rainfall_mm = Number(payload.rainfall_mm);
    payload.farm_area_ha = payload.farm_area_ha ? Number(payload.farm_area_ha) : null;
    payload.save_history = $('save-history').checked; payload.language = language;
    submit.disabled = true; showOnly(loading); error.textContent = '';
    const controller = new AbortController(); const timeout = window.setTimeout(() => controller.abort(),20000);
    try {
      const response = await fetch('/api/recommend',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(payload),signal:controller.signal});
      const data = await response.json(); if (!response.ok) throw new Error(data.error || t('error'));
      renderResults(data); showOnly(resultState);
    } catch (err) {
      error.textContent = err.name === 'AbortError' ? 'The request timed out. Please try again.' : (err.message || t('error'));
      showOnly(error);
    } finally { window.clearTimeout(timeout); submit.disabled = false; }
  });
  $('reset-button').addEventListener('click',() => { form.reset(); showOnly(empty); $('soil_type').focus(); });
  let savedLanguage = 'en';
  try { savedLanguage = localStorage.getItem('cropwise-language') || 'en'; } catch (_) {}
  setLanguage(savedLanguage);
})();
