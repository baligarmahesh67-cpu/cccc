(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const launcher=$('chat-launcher'), panel=$('chat-panel'), close=$('chat-close');
  const messagesEl=$('chat-messages'), form=$('chat-form'), input=$('chat-input');
  const sendButton=$('chat-send'), analyzeButton=$('chat-analyze-farm'), contextStatus=$('chat-context-status');
  const languageSelect=$('language-select'), farmForm=$('recommend-form');
  if (!launcher || !panel || !form || !farmForm) return;

  const copy = {
    en:{
      launcher:'AI Farm Assistant',title:'CropWise AI Assistant',subtitle:'Ask about your crop recommendations',
      contextMissing:'First, complete your farm details in the form. Then ask the assistant to analyse your farm.',
      contextReady:'Your current farm form will be sent securely for this analysis. Exact GPS coordinates are not sent.',
      analyzeFarm:'Analyse my farm details',inputLabel:'Ask a farming question',placeholder:'Ask why a crop is suitable…',
      send:'Send',disclaimer:'AI answers may be imperfect. Verify important farm decisions with local agricultural experts.',
      greeting:'Namaste! I can explain why crops match your soil, season, rainfall and water availability, and why other crops ranked lower. Select “Analyse my farm details” to begin.',
      needFarm:'Please complete the four required farm fields and click “Analyse my farm details” first.',
      analyzing:'Reviewing your farm details and crop profiles…',thinking:'Checking agricultural information…',
      failed:'I could not complete that request. Please try again.',
      noKey:'The chatbot interface is deployed, but its AI provider key is not configured yet. The site owner must add OPENAI_API_KEY in Render → Environment.',
      sources:'Sources'
    },
    kn:{
      launcher:'AI ಕೃಷಿ ಸಹಾಯಕ',title:'CropWise AI ಕೃಷಿ ಸಹಾಯಕ',subtitle:'ನಿಮ್ಮ ಬೆಳೆ ಶಿಫಾರಸುಗಳ ಬಗ್ಗೆ ಕೇಳಿ',
      contextMissing:'ಮೊದಲು ಫಾರ್ಮ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳನ್ನು ತುಂಬಿ. ನಂತರ ಸಹಾಯಕನಿಂದ ವಿಶ್ಲೇಷಣೆ ಕೇಳಿ.',
      contextReady:'ಈ ವಿಶ್ಲೇಷಣೆಗೆ ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಹೊಲದ ವಿವರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ನಿಖರ GPS ಸ್ಥಳ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.',
      analyzeFarm:'ನನ್ನ ಹೊಲದ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ',inputLabel:'ಕೃಷಿ ಪ್ರಶ್ನೆ ಕೇಳಿ',placeholder:'ಈ ಬೆಳೆ ಏಕೆ ಸೂಕ್ತ ಎಂದು ಕೇಳಿ…',
      send:'ಕಳುಹಿಸಿ',disclaimer:'AI ಉತ್ತರಗಳಲ್ಲಿ ತಪ್ಪುಗಳಿರಬಹುದು. ಮುಖ್ಯ ಕೃಷಿ ನಿರ್ಧಾರಗಳಿಗೆ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      greeting:'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಮಣ್ಣು, ಋತು, ಮಳೆ ಮತ್ತು ನೀರಿನ ಲಭ್ಯತೆಗೆ ಯಾವ ಬೆಳೆಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ ಮತ್ತು ಇತರ ಬೆಳೆಗಳು ಏಕೆ ಕಡಿಮೆ ಅಂಕ ಪಡೆದಿವೆ ಎಂಬುದನ್ನು ವಿವರಿಸುತ್ತೇನೆ. ಪ್ರಾರಂಭಿಸಲು “ನನ್ನ ಹೊಲದ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ” ಒತ್ತಿರಿ.',
      needFarm:'ದಯವಿಟ್ಟು ನಾಲ್ಕು ಅಗತ್ಯ ಹೊಲದ ವಿವರಗಳನ್ನು ತುಂಬಿ ಮೊದಲು “ನನ್ನ ಹೊಲದ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ” ಒತ್ತಿರಿ.',
      analyzing:'ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳು ಮತ್ತು ಬೆಳೆ ಪ್ರೊಫೈಲ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',
      thinking:'ಕೃಷಿ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…',failed:'ಈ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      noKey:'ಚಾಟ್‌ಬಾಟ್ ವಿನ್ಯಾಸ ಪ್ರಕಟವಾಗಿದೆ, ಆದರೆ AI API ಕೀ ಇನ್ನೂ ಹೊಂದಿಸಲಾಗಿಲ್ಲ. ವೆಬ್‌ಸೈಟ್ ನಿರ್ವಾಹಕರು Render → Environment ನಲ್ಲಿ OPENAI_API_KEY ಸೇರಿಸಬೇಕು.',
      sources:'ಮೂಲಗಳು'
    }
  };
  let lang=languageSelect && languageSelect.value==='kn'?'kn':'en';
  const sessionId=(window.crypto && typeof window.crypto.randomUUID==='function') ? window.crypto.randomUUID() : String(Date.now())+'-'+String(Math.random()).slice(2);
  let history=[], chatStarted=false, busy=false;
  const t=(key)=>copy[lang][key]||copy.en[key]||key;

  function localize(){
    lang=languageSelect && languageSelect.value==='kn'?'kn':'en';
    document.querySelectorAll('[data-chat-i18n]').forEach((node)=>{
      const value=copy[lang][node.dataset.chatI18n];
      if(value) node.textContent=value;
    });
    document.querySelectorAll('[data-chat-i18n-placeholder]').forEach((node)=>{
      const value=copy[lang][node.dataset.chatI18nPlaceholder];
      if(value) node.placeholder=value;
    });
    if(!chatStarted) contextStatus.textContent=t('contextMissing');
    if(chatStarted && !busy) contextStatus.textContent=t('contextReady');
  }

  function appendMessage(role,text,sources=[]){
    const wrap=document.createElement('div');
    wrap.className='chat-message '+(role==='user'?'chat-user':'chat-assistant');
    const bubble=document.createElement('div');
    bubble.className='chat-bubble'; bubble.textContent=String(text||'');
    wrap.appendChild(bubble);
    if(Array.isArray(sources)&&sources.length){
      const title=document.createElement('strong'); title.className='chat-sources-title';
      title.textContent=t('sources'); wrap.appendChild(title);
      const list=document.createElement('ul'); list.className='chat-sources';
      sources.slice(0,5).forEach((source)=>{
        if(!source || typeof source.url!=='string' || !/^https:\/\//i.test(source.url)) return;
        const item=document.createElement('li'), link=document.createElement('a');
        link.href=source.url; link.target='_blank'; link.rel='noopener noreferrer';
        link.textContent=source.title||source.url; item.appendChild(link); list.appendChild(item);
      });
      if(list.children.length) wrap.appendChild(list);
    }
    messagesEl.appendChild(wrap); messagesEl.scrollTop=messagesEl.scrollHeight;
    return wrap;
  }

  function getFarmDetails(){
    const data=Object.fromEntries(new FormData(farmForm).entries());
    if(!data.soil_type || !data.season || !data.rainfall_mm || !data.water_availability) return null;
    const rainfall=Number(data.rainfall_mm);
    if(!Number.isFinite(rainfall)||rainfall<0||rainfall>5000) return null;
    return {soil_type:data.soil_type,season:data.season,rainfall_mm:rainfall,
      water_availability:data.water_availability,
      farm_area_ha:data.farm_area_ha?Number(data.farm_area_ha):null};
  }

  function getWeatherContext(){
    const grid=$('weather-grid');
    if(!grid||grid.hidden) return {};
    return {
      temperature:$('current-temperature')?.textContent||'',
      humidity:$('current-humidity')?.textContent||'',
      current_rain:$('current-rain')?.textContent||'',
      wind:$('current-wind')?.textContent||'',
      season:$('current-season')?.textContent||'',
      seasonal_rainfall:$('seasonal-rainfall')?.textContent||'',
      forecast_summary:Array.from(document.querySelectorAll('.forecast-day')).slice(0,7).map((node)=>node.textContent).join('; ')
    };
  }

  function setBusy(value){
    busy=value; sendButton.disabled=value; analyzeButton.disabled=value; input.disabled=value;
    contextStatus.textContent=value?t('thinking'):(chatStarted?t('contextReady'):t('contextMissing'));
  }

  async function ask(message,initial=false){
    if(busy) return;
    const farm=getFarmDetails();
    if(!farm){appendMessage('assistant',t('needFarm'));contextStatus.textContent=t('contextMissing');return;}
    appendMessage('user',message);
    const prior=history.slice(-10);
    history.push({role:'user',content:message});
    const pending=appendMessage('assistant',initial?t('analyzing'):t('thinking'));
    setBusy(true);
    const controller=new AbortController(), timer=window.setTimeout(()=>controller.abort(),50000);
    try{
      const response=await fetch('/api/chat',{
        method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({message,language:lang,farm_details:farm,weather_context:getWeatherContext(),history:prior,session_id:sessionId}),
        signal:controller.signal
      });
      const data=await response.json();
      if(!response.ok){
        if(data.code==='AI_NOT_CONFIGURED') throw new Error(t('noKey'));
        throw new Error(data.error||t('failed'));
      }
      pending.remove();
      appendMessage('assistant',data.reply||t('failed'),data.sources||[]);
      history.push({role:'assistant',content:data.reply||''});
      history=history.slice(-10); chatStarted=true;
    }catch(err){
      pending.remove(); history.pop();
      appendMessage('assistant',err.name==='AbortError'?t('failed'):(err.message||t('failed')));
    }finally{
      window.clearTimeout(timer); setBusy(false);
    }
  }

  function openPanel(){
    panel.hidden=false; launcher.setAttribute('aria-expanded','true');
    if(!messagesEl.children.length) appendMessage('assistant',t('greeting'));
    localize(); input.focus();
  }
  function closePanel(){
    panel.hidden=true; launcher.setAttribute('aria-expanded','false'); launcher.focus();
  }
  launcher.addEventListener('click',()=>panel.hidden?openPanel():closePanel());
  close.addEventListener('click',closePanel);

  analyzeButton.addEventListener('click',()=>{
    const farm=getFarmDetails();
    if(!farm){farmForm.reportValidity();appendMessage('assistant',t('needFarm'));return;}
    history=[];messagesEl.replaceChildren();chatStarted=true;
    const summary = lang==='kn'
      ? `ವಿಶ್ಲೇಷಣೆಗೆ ಬಳಸುವ ವಿವರಗಳು:\nಮಣ್ಣು: ${farm.soil_type}\nಋತು: ${farm.season}\nಋತುಮಾನದ ಮಳೆ: ${farm.rainfall_mm} mm\nನೀರಿನ ಲಭ್ಯತೆ: ${farm.water_availability}${farm.farm_area_ha ? `\nಹೊಲದ ವಿಸ್ತೀರ್ಣ: ${farm.farm_area_ha} ha` : ''}\n\nಈ ವಿವರಗಳನ್ನು ಮುಖ್ಯ ಫಾರ್ಮ್‌ನಲ್ಲಿ ಬದಲಾಯಿಸಿ ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಬಹುದು.`
      : `Details I will analyse:\nSoil: ${farm.soil_type}\nSeason: ${farm.season}\nSeasonal rainfall: ${farm.rainfall_mm} mm\nIrrigation water: ${farm.water_availability}${farm.farm_area_ha ? `\nFarm area: ${farm.farm_area_ha} ha` : ''}\n\nYou can edit these details in the main farm form and analyse again.`;
    appendMessage('assistant',summary);
    const prompt=lang==='kn'
      ?'ನನ್ನ ಹೊಲದ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ. ಉತ್ತಮ ನಾಲ್ಕು ಬೆಳೆಗಳನ್ನು ಸೂಚಿಸಿ. ಪ್ರತಿ ಬೆಳೆ ಏಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ ಮತ್ತು ಇತರ ಬೆಳೆಗಳು ಏಕೆ ಕಡಿಮೆ ಅಂಕ ಪಡೆದಿವೆ ಎಂದು ಸರಳವಾಗಿ ವಿವರಿಸಿ.'
      :'Analyse my farm details. Recommend the best four crops. Explain why they match and why other crops ranked lower.';
    ask(prompt,true);
  });
  form.addEventListener('submit',(event)=>{
    event.preventDefault();const message=input.value.trim();
    if(!message||busy)return;input.value='';ask(message,false);
  });
  document.addEventListener('keydown',(event)=>{if(event.key==='Escape'&&!panel.hidden)closePanel();});
  if(languageSelect)languageSelect.addEventListener('change',localize);
  localize();
})();
