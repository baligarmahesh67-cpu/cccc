(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const launcher = $('chat-launcher');
  const panel = $('chat-panel');
  const close = $('chat-close');
  const messagesEl = $('chat-messages');
  const chatForm = $('chat-form');
  const chatInput = $('chat-input');
  const sendButton = $('chat-send');
  const farmEntryForm = $('chat-farm-form');
  const editFarmButton = $('chat-edit-farm');
  const contextStatus = $('chat-context-status');
  const languageSelect = $('language-select');
  if (!launcher || !panel || !chatForm || !farmEntryForm) return;

  const copy = {
    en: {
      launcher:'AI Farm Assistant', title:'CropWise AI Assistant',
      subtitle:'Ask about your crop recommendations',
      contextMissing:'Hi! First, tell me about your farm using the form below.',
      contextReady:'Farm details submitted. You can ask questions or edit your details.',
      farmTitle:'Tell us about your farm',
      farmIntro:'Select your farm details, then submit to start the crop analysis.',
      submitFarm:'Submit and analyse my farm', editFarm:'Edit farm details',
      inputLabel:'Ask a farming question', placeholder:'Ask why a crop is suitable…', send:'Send',
      disclaimer:'AI answers may be imperfect. Verify important farm decisions with local agricultural experts.',
      greeting:'Hi! Welcome to CropWise. Please fill in your farm details below and press “Submit and analyse my farm”. I will suggest suitable crops and explain why they match.',
      helloFillForm:'Hello! Please choose your soil, season, rainfall and water availability in the farm form above. Then press Submit and I will analyse your farm.',
      pleaseFillForm:'Please submit your farm details in the form above before asking crop-specific questions.',
      farmSummary:'I will use these details for your analysis:',
      soilSummary:'Soil', seasonSummary:'Growing season',
      rainfallSummary:'Expected seasonal rainfall', waterSummary:'Irrigation water', areaSummary:'Farm area',
      analysisPrompt:'Analyse my submitted farm details. Recommend the best four crops. Explain why they match my soil, season, seasonal rainfall and irrigation-water availability. Also explain why other crops ranked lower. Keep the explanation simple.',
      analyzing:'Analysing your farm and comparing crop profiles…',
      thinking:'Checking agricultural information…',
      failed:'I could not complete that request. Please try again.',
      noKey:'The chatbot interface is available, but its AI key is not configured. The site owner must add OPENAI_API_KEY in Render → Environment.',
      quotaError:'The OpenAI API project has reached its available quota or spending limit. Check API Billing and Limits. ChatGPT subscriptions and API billing are separate. After resolving the limit, submit again.',
      rateLimitError:'The OpenAI API is receiving requests too quickly. Wait about a minute, then try again once. Avoid repeated submissions.',
      sources:'Sources', localMode:'Local fallback is active: these answers use CropWise scoring rules and stored crop data, without paid AI or live web search.', areaHelp:'Enter the farm area in hectares (optional).'
    },
    kn: {
      launcher:'AI ಕೃಷಿ ಸಹಾಯಕ', title:'CropWise AI ಕೃಷಿ ಸಹಾಯಕ',
      subtitle:'ನಿಮ್ಮ ಬೆಳೆ ಶಿಫಾರಸುಗಳ ಬಗ್ಗೆ ಕೇಳಿ',
      contextMissing:'ನಮಸ್ಕಾರ! ಕೆಳಗಿನ ಫಾರ್ಮ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳನ್ನು ನೀಡಿ.',
      contextReady:'ಹೊಲದ ವಿವರಗಳನ್ನು ಸಲ್ಲಿಸಲಾಗಿದೆ. ಈಗ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು ಅಥವಾ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಬಹುದು.',
      farmTitle:'ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳನ್ನು ನೀಡಿ',
      farmIntro:'ಹೊಲದ ವಿವರಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ, ನಂತರ ಬೆಳೆ ವಿಶ್ಲೇಷಣೆಗೆ ಸಲ್ಲಿಸಿ.',
      submitFarm:'ಸಲ್ಲಿಸಿ ಮತ್ತು ಬೆಳೆ ವಿಶ್ಲೇಷಿಸಿ', editFarm:'ಹೊಲದ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಿ',
      inputLabel:'ಕೃಷಿ ಪ್ರಶ್ನೆ ಕೇಳಿ', placeholder:'ಈ ಬೆಳೆ ಏಕೆ ಸೂಕ್ತ ಎಂದು ಕೇಳಿ…', send:'ಕಳುಹಿಸಿ',
      disclaimer:'AI ಉತ್ತರಗಳಲ್ಲಿ ತಪ್ಪುಗಳಿರಬಹುದು. ಮುಖ್ಯ ಕೃಷಿ ನಿರ್ಧಾರಗಳಿಗೆ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      greeting:'ನಮಸ್ಕಾರ! CropWise ಗೆ ಸ್ವಾಗತ. ಕೆಳಗಿನ ಫಾರ್ಮ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳನ್ನು ತುಂಬಿ “ಸಲ್ಲಿಸಿ ಮತ್ತು ಬೆಳೆ ವಿಶ್ಲೇಷಿಸಿ” ಒತ್ತಿರಿ. ಸೂಕ್ತ ಬೆಳೆಗಳನ್ನು ಸೂಚಿಸಿ ಕಾರಣಗಳನ್ನು ವಿವರಿಸುತ್ತೇನೆ.',
      helloFillForm:'ನಮಸ್ಕಾರ! ಮೇಲಿನ ಹೊಲದ ಫಾರ್ಮ್‌ನಲ್ಲಿ ಮಣ್ಣು, ಋತು, ಮಳೆ ಮತ್ತು ನೀರಿನ ಲಭ್ಯತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ನಂತರ ಸಲ್ಲಿಸಿ; ನಿಮ್ಮ ಹೊಲವನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತೇನೆ.',
      pleaseFillForm:'ಬೆಳೆ ಕುರಿತು ಪ್ರಶ್ನೆ ಕೇಳುವ ಮೊದಲು ಮೇಲಿನ ಫಾರ್ಮ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳನ್ನು ಸಲ್ಲಿಸಿ.',
      farmSummary:'ನಿಮ್ಮ ವಿಶ್ಲೇಷಣೆಗೆ ಬಳಸುವ ವಿವರಗಳು:',
      soilSummary:'ಮಣ್ಣು', seasonSummary:'ಬೆಳೆಯುವ ಋತು',
      rainfallSummary:'ನಿರೀಕ್ಷಿತ ಋತುಮಾನದ ಮಳೆ', waterSummary:'ನೀರಾವರಿ ನೀರು', areaSummary:'ಹೊಲದ ವಿಸ್ತೀರ್ಣ',
      analysisPrompt:'ನಾನು ಸಲ್ಲಿಸಿದ ಹೊಲದ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ. ಉತ್ತಮ ನಾಲ್ಕು ಬೆಳೆಗಳನ್ನು ಸೂಚಿಸಿ. ನನ್ನ ಮಣ್ಣು, ಋತು, ಋತುಮಾನದ ಮಳೆ ಮತ್ತು ನೀರಿನ ಲಭ್ಯತೆಗೆ ಅವು ಏಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ ಎಂದು ವಿವರಿಸಿ. ಇತರ ಬೆಳೆಗಳು ಏಕೆ ಕಡಿಮೆ ಅಂಕ ಪಡೆದಿವೆ ಎಂಬುದನ್ನೂ ಸರಳವಾಗಿ ವಿವರಿಸಿ.',
      analyzing:'ನಿಮ್ಮ ಹೊಲವನ್ನು ವಿಶ್ಲೇಷಿಸಿ ಬೆಳೆಗಳ ಪ್ರೊಫೈಲ್‌ಗಳನ್ನು ಹೋಲಿಸಲಾಗುತ್ತಿದೆ…',
      thinking:'ಕೃಷಿ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',
      failed:'ಈ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      noKey:'ಚಾಟ್‌ಬಾಟ್ ವಿನ್ಯಾಸ ಲಭ್ಯವಿದೆ, ಆದರೆ AI ಕೀ ಹೊಂದಿಸಲಾಗಿಲ್ಲ. ವೆಬ್‌ಸೈಟ್ ನಿರ್ವಾಹಕರು Render → Environment ನಲ್ಲಿ OPENAI_API_KEY ಸೇರಿಸಬೇಕು.',
      quotaError:'OpenAI API ಬಳಕೆಯ ಕ್ರೆಡಿಟ್ ಅಥವಾ ಖರ್ಚಿನ ಮಿತಿ ತಲುಪಿದೆ. API Billing ಮತ್ತು Limits ಪರಿಶೀಲಿಸಿ. ChatGPT ಚಂದಾದಾರಿಕೆ ಮತ್ತು API ಬಿಲ್ಲಿಂಗ್ ಬೇರೆ ಬೇರೆ. ಮಿತಿಯನ್ನು ಸರಿಪಡಿಸಿದ ನಂತರ ಮತ್ತೆ ಸಲ್ಲಿಸಿ.',
      rateLimitError:'OpenAI API ಗೆ ತುಂಬಾ ವೇಗವಾಗಿ ವಿನಂತಿಗಳು ಹೋಗುತ್ತಿವೆ. ಸುಮಾರು ಒಂದು ನಿಮಿಷ ಕಾಯ್ದು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ಪದೇಪದೇ ಸಲ್ಲಿಸಬೇಡಿ.',
      sources:'ಮೂಲಗಳು', localMode:'ಸ್ಥಳೀಯ ಪರ್ಯಾಯ ಸಹಾಯಕ ಸಕ್ರಿಯವಾಗಿದೆ: ಈ ಉತ್ತರಗಳು CropWise ಅಂಕಗಳ ನಿಯಮಗಳು ಮತ್ತು ಸಂಗ್ರಹಿತ ಬೆಳೆ ಮಾಹಿತಿಯನ್ನು ಬಳಸುತ್ತವೆ; ಪಾವತಿಸುವ AI ಅಥವಾ ನೇರ ವೆಬ್ ಹುಡುಕಾಟ ಬಳಸುವುದಿಲ್ಲ.', areaHelp:'ಹೊಲದ ವಿಸ್ತೀರ್ಣವನ್ನು ಹೆಕ್ಟೇರ್‌ನಲ್ಲಿ ನಮೂದಿಸಿ (ಐಚ್ಛಿಕ).' 
    }
  };

  let language = languageSelect && languageSelect.value === 'kn' ? 'kn' : 'en';
  const sessionId = (window.crypto && typeof window.crypto.randomUUID === 'function')
    ? window.crypto.randomUUID()
    : String(Date.now()) + '-' + String(Math.random()).slice(2);
  let activeFarm = null;
  let history = [];
  let localModeActive = false;
  let busy = false;
  const t = (key) => copy[language][key] || copy.en[key] || key;

  function localize() {
    language = languageSelect && languageSelect.value === 'kn' ? 'kn' : 'en';
    document.querySelectorAll('[data-chat-i18n]').forEach((node) => {
      const value = t(node.dataset.chatI18n);
      if (value) node.textContent = value;
    });
    document.querySelectorAll('[data-chat-i18n-placeholder]').forEach((node) => {
      const value = t(node.dataset.chatI18nPlaceholder);
      if (value) node.placeholder = value;
    });
    if (!activeFarm) contextStatus.textContent = t('contextMissing');
    else if (!busy) contextStatus.textContent = t('contextReady');
  }

  function appendMessage(role, text, sources = []) {
    const wrap = document.createElement('div');
    wrap.className = 'chat-message ' + (role === 'user' ? 'chat-user' : 'chat-assistant');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.textContent = String(text || '');
    wrap.appendChild(bubble);
    if (Array.isArray(sources) && sources.length) {
      const title = document.createElement('strong');
      title.className = 'chat-sources-title';
      title.textContent = t('sources');
      wrap.appendChild(title);
      const list = document.createElement('ul');
      list.className = 'chat-sources';
      sources.slice(0, 5).forEach((source) => {
        if (!source || typeof source.url !== 'string' || !/^https:\/\//i.test(source.url)) return;
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = source.title || source.url;
        item.appendChild(link);
        list.appendChild(item);
      });
      if (list.children.length) wrap.appendChild(list);
    }
    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return wrap;
  }

  function getSubmittedFarm() {
    if (!farmEntryForm.reportValidity()) return null;
    const data = Object.fromEntries(new FormData(farmEntryForm).entries());
    if (!data.soil_type || !data.season || !data.water_availability || data.rainfall_mm === '') return null;
    const rainfall = Number(data.rainfall_mm);
    if (!Number.isFinite(rainfall) || rainfall < 0 || rainfall > 5000) return null;
    const area = data.farm_area_ha === '' ? null : Number(data.farm_area_ha);
    if (area !== null && (!Number.isFinite(area) || area <= 0 || area > 100000)) return null;
    return {
      soil_type: data.soil_type,
      season: data.season,
      rainfall_mm: rainfall,
      water_availability: data.water_availability,
      farm_area_ha: area
    };
  }

  function getWeatherContext() {
    const grid = $('weather-grid');
    if (!grid || grid.hidden) return {};
    return {
      temperature: $('current-temperature')?.textContent || '',
      humidity: $('current-humidity')?.textContent || '',
      current_rain: $('current-rain')?.textContent || '',
      wind: $('current-wind')?.textContent || '',
      season: $('current-season')?.textContent || '',
      seasonal_rainfall: $('seasonal-rainfall')?.textContent || '',
      forecast_summary: Array.from(document.querySelectorAll('.forecast-day'))
        .slice(0, 7).map((node) => node.textContent).join('; ')
    };
  }

  function showFarmForm(show) {
    farmEntryForm.hidden = !show;
    editFarmButton.hidden = show || !activeFarm;
    if (show) {
      contextStatus.textContent = t('contextMissing');
      $('chat-context').scrollTop = 0;
    }
  }

  function formatFarmSummary(farm) {
    const lines = [
      t('farmSummary'),
      t('soilSummary') + ': ' + farm.soil_type,
      t('seasonSummary') + ': ' + farm.season,
      t('rainfallSummary') + ': ' + farm.rainfall_mm + ' mm',
      t('waterSummary') + ': ' + farm.water_availability
    ];
    if (farm.farm_area_ha !== null) lines.push(t('areaSummary') + ': ' + farm.farm_area_ha + ' ha');
    return lines.join('\n');
  }

  function setBusy(value) {
    busy = value;
    sendButton.disabled = value;
    $('chat-submit-farm').disabled = value;
    editFarmButton.disabled = value;
    chatInput.disabled = value;
    contextStatus.textContent = value ? t('thinking') : (activeFarm ? t('contextReady') : t('contextMissing'));
  }

  async function ask(message, initial = false) {
    if (busy) return;
    if (!activeFarm) {
      appendMessage('assistant', t('pleaseFillForm'));
      showFarmForm(true);
      return;
    }

    appendMessage('user', message);
    const prior = history.slice(-10);
    history.push({ role: 'user', content: message });
    const pending = appendMessage('assistant', initial ? t('analyzing') : t('thinking'));
    setBusy(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 50000);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          message,
          language,
          farm_details: activeFarm,
          weather_context: getWeatherContext(),
          history: prior,
          session_id: sessionId,
          prefer_local: localModeActive
        }),
        signal: controller.signal
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.code === 'AI_NOT_CONFIGURED') throw new Error(t('noKey'));
        if (data.code === 'AI_QUOTA_LIMIT') throw new Error(t('quotaError'));
        if (data.code === 'AI_RATE_LIMITED') throw new Error(t('rateLimitError'));
        throw new Error(data.error || t('failed'));
      }
      pending.remove();
      if (data.mode === 'local_fallback') localModeActive = true;
      const answer = data.mode === 'local_fallback' ? t('localMode') + '\\n\\n' + (data.reply || '') : (data.reply || t('failed'));
      appendMessage('assistant', answer, data.sources || []);
      history.push({ role: 'assistant', content: data.reply || '' });
      history = history.slice(-10);
    } catch (err) {
      pending.remove();
      history.pop();
      appendMessage('assistant', err.name === 'AbortError' ? t('failed') : (err.message || t('failed')));
    } finally {
      window.clearTimeout(timer);
      setBusy(false);
    }
  }

  function submitFarmDetails(event) {
    event.preventDefault();
    if (busy) return;
    const farm = getSubmittedFarm();
    if (!farm) return;
    const isUpdate = Boolean(activeFarm);
    activeFarm = farm;
    showFarmForm(false);
    contextStatus.textContent = t('contextReady');
    appendMessage('assistant', formatFarmSummary(activeFarm));
    const prompt = isUpdate
      ? (language === 'kn'
          ? 'ನಾನು ಹೊಲದ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಿದ್ದೇನೆ. ಹೊಸ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಬೆಳೆಗಳನ್ನು ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಿ.'
          : 'I updated my farm details. Please re-analyse the crop options using the new details.')
      : t('analysisPrompt');
    ask(prompt, true);
  }

  function prefillFromMainPage() {
    const pairs = [
      ['soil_type', 'chat-soil_type'],
      ['season', 'chat-season'],
      ['rainfall_mm', 'chat-rainfall_mm'],
      ['water_availability', 'chat-water_availability'],
      ['farm_area_ha', 'chat-farm_area_ha']
    ];
    pairs.forEach(([sourceId, targetId]) => {
      const source = $(sourceId);
      const target = $(targetId);
      if (source && target && source.value) target.value = source.value;
    });
  }

  function openPanel() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    if (!messagesEl.children.length) {
      appendMessage('assistant', t('greeting'));
      if (!activeFarm) showFarmForm(true);
    }
    localize();
    if (!activeFarm) $('chat-soil_type').focus();
    else chatInput.focus();
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }

  launcher.addEventListener('click', () => panel.hidden ? openPanel() : closePanel());
  close.addEventListener('click', closePanel);
  farmEntryForm.addEventListener('submit', submitFarmDetails);
  editFarmButton.addEventListener('click', () => {
    if (!activeFarm || busy) return;
    $('chat-soil_type').value = activeFarm.soil_type;
    $('chat-season').value = activeFarm.season;
    $('chat-rainfall_mm').value = activeFarm.rainfall_mm;
    $('chat-water_availability').value = activeFarm.water_availability;
    $('chat-farm_area_ha').value = activeFarm.farm_area_ha === null ? '' : activeFarm.farm_area_ha;
    showFarmForm(true);
    $('chat-soil_type').focus();
  });

  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = chatInput.value.trim();
    if (!message || busy) return;
    chatInput.value = '';
    if (!activeFarm) {
      appendMessage('user', message);
      const greeting = /^(hi|hello|hey|namaste|namaskara|ನಮಸ್ಕಾರ|ಹಾಯ್)[!.,\s]*$/i.test(message);
      appendMessage('assistant', greeting ? t('helloFillForm') : t('pleaseFillForm'));
      showFarmForm(true);
      return;
    }
    ask(message, false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });
  if (languageSelect) languageSelect.addEventListener('change', localize);
  prefillFromMainPage();
  showFarmForm(true);
  sendButton.disabled = false;
  chatInput.disabled = false;
  localize();
})();
