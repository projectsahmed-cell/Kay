// ================================================================
// ROVER VISION LITE v8.0 — Zero-Lag Android & ESP32-CAM AI Scanner
// Zero TensorFlow.js • Ultra-Low CPU • Direct Gemini 2.5 Flash API
// ================================================================

const state = {
  source: 'esp', // 'esp' | 'webcam' | 'photo'
  espMode: 'capture',
  espUrl: '',
  espConnected: false,
  espTimer: null,
  espFailCount: 0,
  streamObj: null,

  isAnalyzing: false,
  autoScanTimer: null,
  lastFrameSig: null, // Tiny 16x16 grayscale signature to detect scene changes with ~0% CPU

  currentBundle: null,
  activeItemIdx: 0,
  history: [],

  currentAudio: null,
  currentAudioUrl: null
};

const els = {
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  keyIndicator: document.getElementById('keyIndicator'),
  settingsBtn: document.getElementById('settingsBtn'),

  tabs: document.querySelectorAll('.tab'),
  espCtrl: document.getElementById('espCtrl'),
  webcamCtrl: document.getElementById('webcamCtrl'),
  photoCtrl: document.getElementById('photoCtrl'),

  espModeSelect: document.getElementById('espModeSelect'),
  espUrlInput: document.getElementById('espUrlInput'),
  connectEspBtn: document.getElementById('connectEspBtn'),
  disconnectEspBtn: document.getElementById('disconnectEspBtn'),
  startCamBtn: document.getElementById('startCamBtn'),
  stopCamBtn: document.getElementById('stopCamBtn'),
  photoInput: document.getElementById('photoInput'),

  emptyView: document.getElementById('emptyView'),
  espImg: document.getElementById('espImg'),
  camVideo: document.getElementById('camVideo'),
  photoImg: document.getElementById('photoImg'),
  scanLoader: document.getElementById('scanLoader'),
  alertBar: document.getElementById('alertBar'),

  analyzeBtn: document.getElementById('analyzeBtn'),
  analyzeBtnText: document.getElementById('analyzeBtnText'),
  autoScanChk: document.getElementById('autoScanChk'),
  personaSelect: document.getElementById('personaSelect'),

  speakBtn: document.getElementById('speakBtn'),
  resultBody: document.getElementById('resultBody'),
  logCount: document.getElementById('logCount'),
  logBody: document.getElementById('logBody'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  clearLogBtn: document.getElementById('clearLogBtn'),

  settingsModal: document.getElementById('settingsModal'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  modelSelect: document.getElementById('modelSelect'),
  groundingChk: document.getElementById('groundingChk'),
  autoVoiceChk: document.getElementById('autoVoiceChk'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  copyMagicBtn: document.getElementById('copyMagicBtn'),
  clearKeyBtn: document.getElementById('clearKeyBtn'),
  toast: document.getElementById('toast')
};

// ================================================================
// 1. Magic Link Import & Settings
// ================================================================
function importMagicLink() {
  try {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#setup=')) return;
    const data = JSON.parse(atob(decodeURIComponent(hash.slice(7))));
    if (data.k) localStorage.setItem('rover_gemini_key', data.k);
    if (data.m) localStorage.setItem('rover_gemini_model', data.m);
    history.replaceState(null, '', window.location.pathname + window.location.search);
    toast('تم تفعيل مفتاح Gemini API تلقائياً على هذا الجهاز!');
  } catch {}
}

function getApiKey() { return (localStorage.getItem('rover_gemini_key') || '').trim(); }
function getModel() { return localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash'; }
function isGroundingOn() { return localStorage.getItem('rover_grounding') !== 'false'; }
function isAutoVoiceOn() { return localStorage.getItem('rover_auto_voice') === 'true'; }

function refreshSettingsUI() {
  const key = getApiKey();
  els.apiKeyInput.value = key;
  els.modelSelect.value = getModel();
  els.groundingChk.checked = isGroundingOn();
  els.autoVoiceChk.checked = isAutoVoiceOn();
  els.keyIndicator.classList.toggle('ok', Boolean(key));
}

els.settingsBtn.addEventListener('click', () => { refreshSettingsUI(); els.settingsModal.classList.remove('hidden'); });
els.closeSettingsBtn.addEventListener('click', () => els.settingsModal.classList.add('hidden'));
els.settingsModal.addEventListener('click', (e) => { if (e.target === els.settingsModal) els.settingsModal.classList.add('hidden'); });

els.saveSettingsBtn.addEventListener('click', () => {
  const k = els.apiKeyInput.value.trim();
  if (k) localStorage.setItem('rover_gemini_key', k); else localStorage.removeItem('rover_gemini_key');
  localStorage.setItem('rover_gemini_model', els.modelSelect.value);
  localStorage.setItem('rover_grounding', String(els.groundingChk.checked));
  localStorage.setItem('rover_auto_voice', String(els.autoVoiceChk.checked));
  refreshSettingsUI();
  els.settingsModal.classList.add('hidden');
  toast('تم حفظ الإعدادات بنجاح');
});

els.copyMagicBtn.addEventListener('click', async () => {
  const k = els.apiKeyInput.value.trim() || getApiKey();
  if (!k) return toast('اكتب مفتاح Gemini أولاً');
  const url = `${window.location.origin}${window.location.pathname}#setup=${encodeURIComponent(btoa(JSON.stringify({ k, m: els.modelSelect.value })))}`;
  try { await navigator.clipboard.writeText(url); toast('تم نسخ رابط التفعيل السريع!'); }
  catch { prompt('انسخ الرابط ده للجهاز التاني:', url); }
});

els.clearKeyBtn.addEventListener('click', () => {
  localStorage.removeItem('rover_gemini_key');
  refreshSettingsUI();
  toast('تم مسح المفتاح');
});

// ================================================================
// 2. Source Switching & Lightweight Camera Feed
// ================================================================
els.tabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    stopAll();
    els.tabs.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.source = btn.dataset.source;
    els.espCtrl.classList.toggle('hidden', state.source !== 'esp');
    els.webcamCtrl.classList.toggle('hidden', state.source !== 'webcam');
    els.photoCtrl.classList.toggle('hidden', state.source !== 'photo');
  });
});

els.espModeSelect.addEventListener('change', () => {
  state.espMode = els.espModeSelect.value;
  const cur = els.espUrlInput.value.trim() || 'http://192.168.5.1';
  const host = (cur.match(/^(https?:\/\/[^/:]+)/i) || ['', 'http://192.168.5.1'])[1];
  els.espUrlInput.value = state.espMode === 'capture' ? `${host}/capture` : `${host}:81/stream`;
});

function setStatus(text, type = '') {
  els.statusText.textContent = text;
  els.statusDot.className = `dot ${type}`;
}

function showAlert(msg) { els.alertBar.textContent = msg; els.alertBar.classList.remove('hidden'); }
function hideAlert() { els.alertBar.classList.add('hidden'); }

function stopAll() {
  clearTimeout(state.espTimer);
  clearInterval(state.autoScanTimer);
  state.espConnected = false;
  state.espFailCount = 0;
  state.lastFrameSig = null;

  if (state.streamObj) {
    state.streamObj.getTracks().forEach((t) => t.stop());
    state.streamObj = null;
  }

  els.espImg.onload = null; els.espImg.onerror = null; els.espImg.src = ''; els.espImg.classList.add('hidden');
  els.camVideo.srcObject = null; els.camVideo.classList.add('hidden');
  els.photoImg.src = ''; els.photoImg.classList.add('hidden');
  els.emptyView.classList.remove('hidden');

  els.connectEspBtn.classList.remove('hidden'); els.disconnectEspBtn.classList.add('hidden');
  els.startCamBtn.classList.remove('hidden'); els.stopCamBtn.classList.add('hidden');
  els.analyzeBtn.disabled = true;
  els.autoScanChk.checked = false;
  hideAlert();
  setStatus('جاهز للتوصيل');
}

// ESP32-CAM Frameshots / Stream
function fetchNextEspFrame() {
  clearTimeout(state.espTimer);
  if (!state.espConnected || state.source !== 'esp' || state.espMode !== 'capture') return;
  const sep = state.espUrl.includes('?') ? '&' : '?';
  els.espImg.src = `${state.espUrl}${sep}t=${Date.now()}`;
}

els.connectEspBtn.addEventListener('click', () => {
  const url = els.espUrlInput.value.trim();
  if (!url) return toast('اكتب رابط الكاميرا أولاً');
  stopAll();
  state.espMode = els.espModeSelect.value;
  state.espUrl = url;
  setStatus('جاري الاتصال...');

  els.emptyView.classList.add('hidden');
  els.espImg.classList.remove('hidden');
  els.espImg.crossOrigin = 'anonymous';

  els.espImg.onload = () => {
    state.espFailCount = 0;
    if (!state.espConnected) {
      state.espConnected = true;
      els.connectEspBtn.classList.add('hidden');
      els.disconnectEspBtn.classList.remove('hidden');
      els.analyzeBtn.disabled = false;
      setStatus('متصل بـ ESP32-CAM', 'online');
      toast('تم الاتصال بالكاميرا بنجاح! اضغط تحليل الصورة الآن');
    }
    if (state.espMode === 'capture') {
      // Calm 900ms interval = super smooth, zero lag on Android & ESP32-CAM!
      state.espTimer = setTimeout(fetchNextEspFrame, 900);
    }
  };

  els.espImg.onerror = () => {
    if (state.espConnected && state.espMode === 'capture' && state.espFailCount < 5) {
      state.espFailCount++;
      state.espTimer = setTimeout(fetchNextEspFrame, 1200);
      return;
    }
    stopAll();
    setStatus('فشل الاتصال', 'error');
    showAlert('تعذر الاتصال بـ 192.168.5.1 — تأكد إن الموبايل شابك على واي فاي الكاميرا');
  };

  const sep = url.includes('?') ? '&' : '?';
  els.espImg.src = state.espMode === 'capture' ? `${url}${sep}t=${Date.now()}` : url;
});

els.disconnectEspBtn.addEventListener('click', stopAll);

// Built-in Phone/Laptop Webcam
els.startCamBtn.addEventListener('click', async () => {
  stopAll();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    state.streamObj = stream;
    els.camVideo.srcObject = stream;
    await els.camVideo.play();
    els.emptyView.classList.add('hidden');
    els.camVideo.classList.remove('hidden');
    els.startCamBtn.classList.add('hidden');
    els.stopCamBtn.classList.remove('hidden');
    els.analyzeBtn.disabled = false;
    setStatus('الكاميرا تعمل', 'online');
  } catch {
    showAlert('تعذر فتح كاميرا الجهاز — تأكد من الصلاحيات');
  }
});
els.stopCamBtn.addEventListener('click', stopAll);

// Upload Photo
els.photoInput.addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (!f) return;
  stopAll();
  const reader = new FileReader();
  reader.onload = (ev) => {
    els.photoImg.src = ev.target.result;
    els.photoImg.onload = () => {
      els.emptyView.classList.add('hidden');
      els.photoImg.classList.remove('hidden');
      els.analyzeBtn.disabled = false;
      setStatus('صورة جاهزة', 'online');
      analyzeCurrentFrame();
    };
  };
  reader.readAsDataURL(f);
  e.target.value = '';
});

// ================================================================
// 3. Ultra-Light Frame Capture & Change Detection (~0% CPU)
// ================================================================
function getActiveMedia() {
  if (state.source === 'esp' && state.espConnected && els.espImg.naturalWidth > 0) return els.espImg;
  if (state.source === 'webcam' && els.camVideo.readyState >= 2) return els.camVideo;
  if (state.source === 'photo' && els.photoImg.naturalWidth > 0) return els.photoImg;
  return null;
}

function captureJpeg(el, maxDim = 960) {
  const w = el.videoWidth || el.naturalWidth;
  const h = el.videoHeight || el.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.88);
}

// Tiny 16x16 signature to check if scene changed before auto-calling API
function getFrameSignature(el) {
  try {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    g.drawImage(el, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data;
    const sig = new Uint8Array(256);
    for (let i = 0; i < 256; i++) sig[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
    return sig;
  } catch { return null; }
}

function hasSceneChanged(sigA, sigB) {
  if (!sigA || !sigB) return true;
  let diff = 0;
  for (let i = 0; i < 256; i++) diff += Math.abs(sigA[i] - sigB[i]);
  return (diff / 256) > 16; // Significant visual change threshold
}

els.autoScanChk.addEventListener('change', () => {
  clearInterval(state.autoScanTimer);
  if (!els.autoScanChk.checked) return;
  toast('تم تفعيل الفحص التلقائي كل 6 ثواني عند تغيّر المشهد');
  state.autoScanTimer = setInterval(() => {
    if (state.isAnalyzing) return;
    const media = getActiveMedia();
    if (!media) return;
    const sig = getFrameSignature(media);
    if (hasSceneChanged(state.lastFrameSig, sig)) {
      state.lastFrameSig = sig;
      analyzeCurrentFrame();
    }
  }, 6000);
});

// ================================================================
// 4. Direct Gemini 2.5 Flash Vision + Google Search Grounding
// ================================================================
els.analyzeBtn.addEventListener('click', analyzeCurrentFrame);

async function analyzeCurrentFrame() {
  const media = getActiveMedia();
  if (!media) return toast('وصّل الكاميرا أو ارفع صورة الأول');

  const apiKey = getApiKey();
  if (!apiKey) {
    els.settingsModal.classList.remove('hidden');
    return toast('أضف مفتاح Gemini API المجاني الأول عشان يحلل الصورة');
  }

  let dataUrl;
  try {
    dataUrl = captureJpeg(media, 960);
    state.lastFrameSig = getFrameSignature(media);
  } catch (err) {
    showAlert('خطأ قراءة الصورة (CORS) — الكاميرا تمنع سحب البيكسلات مباشرة');
    return;
  }

  state.isAnalyzing = true;
  els.analyzeBtn.disabled = true;
  els.scanLoader.classList.remove('hidden');
  hideAlert();

  try {
    const bundle = await callGeminiVision(dataUrl, apiKey);
    bundle.snapshot = dataUrl;
    bundle.time = new Date().toLocaleTimeString('en-US', { hour12: true });
    bundle.id = Date.now();

    state.currentBundle = bundle;
    state.activeItemIdx = 0;
    state.history.unshift(bundle);
    renderResult(bundle, 0);
    renderHistory();

    const first = bundle.items[0];
    if (isAutoVoiceOn() && first?.voice_eg) {
      speakEgyptian(first.voice_eg);
    }
  } catch (err) {
    console.error(err);
    showAlert('تعذر الاتصال بـ Gemini API — تأكد إن النت (4G/Wi-Fi) شغال وإن المفتاح سليم');
  } finally {
    state.isAnalyzing = false;
    els.analyzeBtn.disabled = false;
    els.scanLoader.classList.add('hidden');
  }
}

async function callGeminiVision(dataUrl, apiKey) {
  const base64 = dataUrl.split(',')[1];
  const persona = els.personaSelect.value;
  const toneRule =
    persona === 'witty'
      ? 'اكتب voice_eg بالعامية المصرية المرحة والودودة (ممكن هزار خفيف لو مفاتيح أو نضارة أو مج) في جملتين.'
      : 'اكتب voice_eg بالعربية المصرية المهذبة الرسمية المناسبة للعرض أمام لجنة دكاترة الهندسة في جملتين.';

  const prompt = `أنت نظام رؤية حاسوبية ذكي لمشروع هندسي في مصر.
افحص الصورة بعناية وحدد كل العناصر الواضحة فيها (بحد أقصى 4 عناصر مرتبة من الأهم).
قواعد صارمة للدقة:
1. فرّق بدقة بين التابلت (شاشة مسطحة 7-13 بوصة بدون كيبورد ملتصق)، والموبايل (<7 بوصة)، واللاب توب (بكيبورد مدمج).
2. تعرّف على كل شيء بدقة: موبايلات، لابات، تابلت، ماوس، كيبورد، نضارات، مفاتيح، ساعات، سماعات، قطع إلكترونيات (Arduino/ESP32/Raspberry Pi)، أو أشخاص.
3. إذا كانت الصورة ضلمة أو مهزوزة جداً أو غير مفهومة (ثقة أقل من 45%): لا تخمّن! أرجع عنصراً واحداً نوعه "unknown" واسمه "تعذر التعرف على هذا العنصر".
4. ${toneRule}

أرجع JSON خام فقط بدون أي نص خارجه بهذا الشكل:
{
  "items": [
    {
      "type": "product | hardware | everyday | human | unknown",
      "en_name": "Exact Brand & Model in English",
      "ar_name": "الاسم الواضح بالعربية",
      "category": "التصنيف بالعربية",
      "confidence": 90,
      "description_ar": "وصف دقيق في جملتين بالعربية.",
      "voice_eg": "ملخص صوتي بالمصري في جملتين.",
      "price_new_egp": "السعر التقريبي جديد في مصر بالجنيه (أو 'غير مطبق' للبشر/المجهول)",
      "price_used_egp": "السعر مستعمل في مصر (أو '—')",
      "specs": {
        "المواصفة 1": "القيمة",
        "المواصفة 2": "القيمة",
        "المواصفة 3": "القيمة",
        "المواصفة 4": "القيمة"
      },
      "pros": ["ميزة 1", "ميزة 2"],
      "cons": ["عيب أو ملاحظة 1"],
      "places_egypt": ["أشهر مكان بيع في مصر 1", "مكان 2"],
      "tip_eg": "نصيحة سريعة قبل الشراء أو الاستخدام في مصر.",
      "search_query": "Short English search query for Egypt stores"
    }
  ]
}`;

  const model = getModel();
  const attempts = isGroundingOn()
    ? [{ model, grounded: true }, { model, grounded: false }]
    : [{ model, grounded: false }];

  let lastErr = null;
  for (const att of attempts) {
    try {
      const payload = {
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: base64 } }] }],
        generationConfig: { temperature: persona === 'witty' ? 0.3 : 0.15 }
      };
      if (att.grounded) payload.tools = [{ google_search: {} }];
      else payload.generationConfig.responseMimeType = 'application/json';

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${att.model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(payload)
      });
      if (!res.ok) { lastErr = new Error(`HTTP ${res.status}`); continue; }
      const json = await res.json();
      const raw = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      const cleaned = raw.replace(/```json|```/gi, '').trim();
      const s = cleaned.indexOf('{'), e = cleaned.lastIndexOf('}');
      if (s === -1 || e === -1) throw new Error('Bad JSON');
      const parsed = JSON.parse(cleaned.slice(s, e + 1));
      if (!parsed.items?.length) throw new Error('Empty items');
      return parsed;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Gemini API failed');
}

// ================================================================
// 5. Render Result Card & History
// ================================================================
function buildStores(query, type) {
  if (!query || type === 'human' || type === 'unknown') return [];
  const q = encodeURIComponent(query);
  if (type === 'hardware') {
    return [
      { n: 'RAM Electronics', u: `https://ram-e-shop.com/?s=${q}&post_type=product` },
      { n: 'Future Electronics', u: `https://store.fut-electronics.com/search?q=${q}` },
      { n: 'Amazon EG', u: `https://www.amazon.eg/s?k=${q}` }
    ];
  }
  return [
    { n: 'Amazon EG', u: `https://www.amazon.eg/s?k=${q}` },
    { n: 'Noon EG', u: `https://www.noon.com/egypt-en/search/?q=${q}` },
    { n: 'B.TECH', u: `https://btech.com/en/catalogsearch/result/?q=${q}` },
    { n: 'Sigma PC', u: `https://www.sigma-computer.com/search?search=${q}` }
  ];
}

window.pickResultItem = function (idx) {
  if (!state.currentBundle?.items?.[idx]) return;
  state.activeItemIdx = idx;
  renderResult(state.currentBundle, idx);
};

function renderResult(bundle, idx = 0) {
  const items = bundle.items || [];
  const r = items[idx] || items[0];
  els.speakBtn.classList.toggle('hidden', !r?.voice_eg);

  const chipsHtml = items.length > 1
    ? `<div class="multi-chips">${items.map((it, i) => `<button class="item-chip ${i === idx ? 'active' : ''}" onclick="pickResultItem(${i})">${i + 1}. ${it.ar_name}</button>`).join('')}</div>`
    : '';

  if (r.type === 'unknown') {
    els.resultBody.innerHTML = `
      ${chipsHtml}
      <div class="unknown-box">
        <h3>${r.ar_name || 'تعذر التعرف على هذا العنصر'}</h3>
        <p>${r.description_ar || 'الصورة غير واضحة كفاية، جرّب تقرّب الكاميرا أو تحسّن الإضاءة.'}</p>
      </div>`;
    return;
  }

  const showPrice = r.type !== 'human';
  const specsHtml = Object.entries(r.specs || {}).map(([k, v]) => `<div class="spec-item"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
  const stores = buildStores(r.search_query || r.en_name, r.type);

  els.resultBody.innerHTML = `
    ${chipsHtml}
    <div class="res-hero">
      <img src="${bundle.snapshot}" alt="${r.ar_name}" />
      <div style="flex:1;min-width:0;">
        <span class="res-badge">${r.category} • ثقة ${r.confidence || 90}%</span>
        <h3>${r.ar_name}</h3>
        <div class="res-en">${r.en_name}</div>
      </div>
    </div>

    <div class="summary-box">${r.voice_eg || r.description_ar}</div>

    ${showPrice ? `
    <div class="price-row">
      <div class="price-box"><div class="lbl">متوسط السعر جديد في مصر</div><div class="val">${r.price_new_egp || '—'}</div></div>
      <div class="price-box used"><div class="lbl">متوسط السعر مستعمل</div><div class="val">${r.price_used_egp || '—'}</div></div>
    </div>` : ''}

    <div>
      <div class="section-title">المواصفات والتفاصيل</div>
      <div class="specs-grid">${specsHtml}</div>
    </div>

    ${r.pros?.length ? `<div><div class="section-title">المميزات</div><ul class="bullet-list pros">${r.pros.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}
    ${r.cons?.length ? `<div><div class="section-title">ملاحظات / عيوب</div><ul class="bullet-list cons">${r.cons.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}

    ${showPrice && (r.places_egypt?.length || stores.length) ? `
    <div>
      <div class="section-title">أماكن البيع والشراء في مصر</div>
      ${r.places_egypt?.length ? `<ul class="bullet-list">${r.places_egypt.map((p) => `<li>${p}</li>`).join('')}</ul>` : ''}
      ${stores.length ? `<div class="stores-wrap">${stores.map((s) => `<a href="${s.u}" target="_blank" rel="noopener" class="store-btn">${s.n} ↗</a>`).join('')}</div>` : ''}
    </div>` : ''}

    ${r.tip_eg ? `<div class="summary-box" style="border-right-color:var(--amber);background:rgba(245,158,11,0.08);"><strong>نصيحة:</strong> ${r.tip_eg}</div>` : ''}
  `;
}

function renderHistory() {
  els.logCount.textContent = state.history.length;
  if (!state.history.length) {
    els.logBody.innerHTML = `<tr class="empty-row"><td colspan="5">لم يتم فحص أي صورة بعد.</td></tr>`;
    return;
  }
  els.logBody.innerHTML = state.history.map((b) => {
    const r = b.items[0];
    const extra = b.items.length > 1 ? ` (+${b.items.length - 1})` : '';
    return `
      <tr class="clickable" onclick="openHistoryItem(${b.id})">
        <td><img src="${b.snapshot}" class="thumb" /></td>
        <td><strong>${r.ar_name}${extra}</strong><br/><small style="color:var(--muted)">${r.en_name}</small></td>
        <td>${r.category}</td>
        <td class="ltr" style="color:#34d399;font-weight:700;">${r.price_new_egp || '—'}</td>
        <td class="ltr" style="color:var(--muted);">${b.time}</td>
      </tr>`;
  }).join('');
}

window.openHistoryItem = function (id) {
  const b = state.history.find((x) => x.id === id);
  if (!b) return;
  state.currentBundle = b;
  state.activeItemIdx = 0;
  renderResult(b, 0);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

els.clearLogBtn.addEventListener('click', () => { state.history = []; renderHistory(); toast('تم مسح السجل'); });
els.exportCsvBtn.addEventListener('click', () => {
  if (!state.history.length) return toast('السجل فارغ');
  const rows = [['Arabic Name', 'Model', 'Category', 'Egypt Price', 'Time']];
  state.history.forEach((b) => {
    const r = b.items[0];
    rows.push([r.ar_name, r.en_name, r.category, r.price_new_egp || '', b.time]);
  });
  const csv = '\uFEFF' + rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = `rover-scan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
});

// ================================================================
// 6. On-Demand Egyptian AI Voice (Gemini TTS)
// ================================================================
function pcmToWavUrl(base64, mime = 'audio/L16;codec=pcm;rate=24000') {
  if (!/pcm|l16/i.test(mime)) return `data:${mime};base64,${base64}`;
  const rate = parseInt((mime.match(/rate=(\d+)/i) || ['', '24000'])[1], 10);
  const bin = atob(base64);
  const buf = new ArrayBuffer(44 + bin.length);
  const v = new DataView(buf);
  const wStr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wStr(0, 'RIFF'); v.setUint32(4, 36 + bin.length, true); wStr(8, 'WAVE');
  wStr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  wStr(36, 'data'); v.setUint32(40, bin.length, true);
  const bytes = new Uint8Array(buf, 44);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

async function speakEgyptian(text) {
  if (!text) return;
  if (state.currentAudio) { state.currentAudio.pause(); state.currentAudio = null; }
  if (state.currentAudioUrl) { URL.revokeObjectURL(state.currentAudioUrl); state.currentAudioUrl = null; }

  const key = getApiKey();
  if (!key) return;
  els.speakBtn.textContent = 'جاري التشغيل...';
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `اقرأ الجملة التالية بصوت بشري طبيعي بلهجة مصرية قاهرية واضحة:\n${text}` }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } } }
      })
    });
    const data = await res.json();
    const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part) throw new Error('No audio');
    state.currentAudioUrl = pcmToWavUrl(part.inlineData.data, part.inlineData.mimeType);
    state.currentAudio = new Audio(state.currentAudioUrl);
    state.currentAudio.onended = () => { els.speakBtn.textContent = 'استماع بالمصري'; };
    await state.currentAudio.play();
  } catch {
    els.speakBtn.textContent = 'استماع بالمصري';
  }
}

els.speakBtn.addEventListener('click', () => {
  const item = state.currentBundle?.items?.[state.activeItemIdx];
  if (item?.voice_eg) speakEgyptian(item.voice_eg);
});

let toastTimer = null;
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3000);
}

importMagicLink();
refreshSettingsUI();
