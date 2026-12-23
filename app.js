// ================================================================
// ROVER VISION LITE v8.3 — Auto-Model Fallback + Secure Cloudflare Proxy
// Zero Deprecated Models • Zero TensorFlow.js • Ultra-Fast Android
// ================================================================

const DEFAULT_PROXY = 'https://rover-ai.projecsahmed.workers.dev';
const HISTORY_STORAGE_KEY = 'rover_lite_history_v1';
const MODEL_FALLBACKS = [
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview'
];

// Auto-migrate retired gemini-2.5-flash saved in localStorage
if (localStorage.getItem('rover_gemini_model') === 'gemini-2.5-flash') {
  localStorage.setItem('rover_gemini_model', 'gemini-flash-latest');
}

const state = {
  source: 'esp',
  espMode: 'capture',
  espUrl: '',
  espConnected: false,
  espTimer: null,
  espFailCount: 0,
  streamObj: null,

  isAnalyzing: false,
  activeAbort: null,
  loaderTick: null,
  autoScanTimer: null,
  lastFrameSig: null,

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

  camFacingSelect: document.getElementById('camFacingSelect'),
  startCamBtn: document.getElementById('startCamBtn'),
  stopCamBtn: document.getElementById('stopCamBtn'),
  nativeCamInput: document.getElementById('nativeCamInput'),
  photoInput: document.getElementById('photoInput'),

  emptyView: document.getElementById('emptyView'),
  espImg: document.getElementById('espImg'),
  camVideo: document.getElementById('camVideo'),
  photoImg: document.getElementById('photoImg'),
  scanLoader: document.getElementById('scanLoader'),
  loaderMsg: document.getElementById('loaderMsg'),
  cancelScanBtn: document.getElementById('cancelScanBtn'),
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
  connModeSelect: document.getElementById('connModeSelect'),
  proxyUrlInput: document.getElementById('proxyUrlInput'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  modelSelect: document.getElementById('modelSelect'),
  groundingChk: document.getElementById('groundingChk'),
  autoVoiceChk: document.getElementById('autoVoiceChk'),
  testResultBox: document.getElementById('testResultBox'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  testConnBtn: document.getElementById('testConnBtn'),
  toast: document.getElementById('toast')
};

// ================================================================
// 1. Settings, Persistence & Timeout Fetch
// ================================================================
function getConnMode() { return localStorage.getItem('rover_conn_mode') || 'auto'; }
function getProxyUrl() { return (localStorage.getItem('rover_proxy_url') || DEFAULT_PROXY).trim().replace(/\/$/, ''); }
function getApiKey() { return (localStorage.getItem('rover_gemini_key') || '').trim(); }
function getModel() {
  const m = localStorage.getItem('rover_gemini_model') || 'gemini-flash-latest';
  return m === 'gemini-2.5-flash' ? 'gemini-flash-latest' : m;
}
function isGroundingOn() { return localStorage.getItem('rover_grounding') === 'true'; }
function isAutoVoiceOn() { return localStorage.getItem('rover_auto_voice') === 'true'; }

function getOrderedModels(preferred) {
  return [...new Set([preferred || getModel(), ...MODEL_FALLBACKS])];
}

function refreshSettingsUI() {
  els.connModeSelect.value = getConnMode();
  els.proxyUrlInput.value = getProxyUrl();
  els.apiKeyInput.value = getApiKey();
  const curModel = getModel();
  els.modelSelect.value = MODEL_FALLBACKS.includes(curModel) ? curModel : 'gemini-flash-latest';
  els.groundingChk.checked = isGroundingOn();
  els.autoVoiceChk.checked = isAutoVoiceOn();
  els.keyIndicator.classList.toggle('ok', Boolean(getApiKey() || getProxyUrl()));
}

function loadSavedHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (Array.isArray(arr)) state.history = arr;
  } catch { state.history = []; }
  renderHistory();
  if (state.history.length > 0) {
    state.currentBundle = state.history[0];
    renderResult(state.history[0], 0);
  }
}

function saveHistoryToStorage() {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history.slice(0, 20)));
  } catch {
    try { localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history.slice(0, 8))); } catch {}
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000, externalSignal = null) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(new Error('TIMEOUT')), timeoutMs);
  const onExtAbort = () => ctrl.abort(new Error('CANCELLED'));
  if (externalSignal) externalSignal.addEventListener('abort', onExtAbort, { once: true });

  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } catch (err) {
    if (ctrl.signal.reason?.message === 'CANCELLED') throw new Error('CANCELLED');
    if (ctrl.signal.reason?.message === 'TIMEOUT' || err.name === 'AbortError') throw new Error('TIMEOUT');
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', onExtAbort);
  }
}

els.settingsBtn.addEventListener('click', () => {
  refreshSettingsUI();
  els.testResultBox.classList.add('hidden');
  els.settingsModal.classList.remove('hidden');
});
els.closeSettingsBtn.addEventListener('click', () => els.settingsModal.classList.add('hidden'));
els.settingsModal.addEventListener('click', (e) => { if (e.target === els.settingsModal) els.settingsModal.classList.add('hidden'); });

els.saveSettingsBtn.addEventListener('click', () => {
  localStorage.setItem('rover_conn_mode', els.connModeSelect.value);
  const p = els.proxyUrlInput.value.trim();
  if (p) localStorage.setItem('rover_proxy_url', p); else localStorage.removeItem('rover_proxy_url');
  const k = els.apiKeyInput.value.trim();
  if (k) localStorage.setItem('rover_gemini_key', k); else localStorage.removeItem('rover_gemini_key');
  localStorage.setItem('rover_gemini_model', els.modelSelect.value);
  localStorage.setItem('rover_grounding', String(els.groundingChk.checked));
  localStorage.setItem('rover_auto_voice', String(els.autoVoiceChk.checked));
  refreshSettingsUI();
  els.settingsModal.classList.add('hidden');
  toast('تم حفظ الإعدادات بنجاح');
});

// Live Connection Diagnostic Test (Tests selected model + auto-finds working fallback)
els.testConnBtn.addEventListener('click', async () => {
  const box = els.testResultBox;
  box.classList.remove('hidden');
  box.style.color = '#38bdf8';
  box.textContent = 'جاري اختبار الاتصال واكتشاف أفضل موديل شغال...';

  const proxyUrl = els.proxyUrlInput.value.trim().replace(/\/$/, '') || DEFAULT_PROXY;
  const apiKey = els.apiKeyInput.value.trim();
  const mode = els.connModeSelect.value;
  const models = getOrderedModels(els.modelSelect.value);

  const lines = [];
  let workingModel = null;

  if (mode !== 'direct') {
    let proxyOk = false;
    let lastProxyErr = '';
    for (const m of models) {
      const t0 = Date.now();
      try {
        const r = await fetchWithTimeout(`${proxyUrl}/?model=${encodeURIComponent(m)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Say OK' }] }] })
        }, 9000);
        const txt = await r.text();
        if (r.ok && txt.includes('candidates')) {
          lines.push(`✓ Cloudflare Proxy شغال وممتاز على ${m} (${Date.now() - t0}ms)`);
          workingModel = m;
          proxyOk = true;
          break;
        }
        lastProxyErr = `HTTP ${r.status} (${m}): ${txt.slice(0, 90)}`;
        if (r.status !== 404 && r.status !== 429) break;
      } catch (e) {
        lastProxyErr = e.message;
        break;
      }
    }
    if (!proxyOk) lines.push(`✗ Cloudflare فشل: ${lastProxyErr}`);
  }

  if (apiKey && (mode === 'direct' || !workingModel)) {
    let directOk = false;
    let lastDirectErr = '';
    for (const m of models) {
      const t1 = Date.now();
      try {
        const r = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Say OK' }] }] })
        }, 9000);
        const txt = await r.text();
        if (r.ok && txt.includes('candidates')) {
          lines.push(`✓ الاتصال المباشر شغال على ${m} (${Date.now() - t1}ms)`);
          workingModel = workingModel || m;
          directOk = true;
          break;
        }
        lastDirectErr = `HTTP ${r.status} (${m}): ${txt.slice(0, 90)}`;
        if (r.status !== 404 && r.status !== 429) break;
      } catch (e) {
        lastDirectErr = e.message;
        break;
      }
    }
    if (!directOk) lines.push(`✗ المفتاح المباشر فشل: ${lastDirectErr}`);
  } else if (mode === 'direct' && !apiKey) {
    lines.push('✗ اخترت الاتصال المباشر لكن خانة مفتاح Gemini فاضية!');
  }

  if (workingModel) {
    localStorage.setItem('rover_gemini_model', workingModel);
    if (MODEL_FALLBACKS.includes(workingModel)) els.modelSelect.value = workingModel;
  }

  box.style.color = workingModel ? '#6ee7b7' : '#fca5a5';
  box.innerHTML = lines.join('<br/>');
});

// ================================================================
// 2. Source Switching & Fixed Android Camera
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
      toast('تم الاتصال بالكاميرا! اضغط تحليل الصورة الآن');
    }
    if (state.espMode === 'capture') state.espTimer = setTimeout(fetchNextEspFrame, 900);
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

async function startDeviceCamera() {
  stopAll();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showAlert('المتصفح يمنع الكاميرا على روابط HTTP — استخدم HTTPS أو localhost أو زر "تصوير مباشر"');
    return;
  }

  const facing = els.camFacingSelect?.value || 'environment';
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing } }, audio: false });
  } catch (e1) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    } catch (e2) {
      const name = e2.name || e1.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        showAlert('صلاحية الكاميرا مرفوضة — اضغط القفل 🔒 جنب الرابط واسمح بالكاميرا، أو استخدم زر "تصوير مباشر" في تاب رفع/تصوير');
      } else {
        showAlert(`تعذر فتح الكاميرا (${name || e2.message}) — جرب زر "تصوير مباشر" في تاب رفع/تصوير`);
      }
      return;
    }
  }

  state.streamObj = stream;
  els.camVideo.srcObject = stream;
  await els.camVideo.play();
  els.emptyView.classList.add('hidden');
  els.camVideo.classList.remove('hidden');
  els.startCamBtn.classList.add('hidden');
  els.stopCamBtn.classList.remove('hidden');
  els.analyzeBtn.disabled = false;
  setStatus('الكاميرا تعمل', 'online');
}

els.startCamBtn.addEventListener('click', startDeviceCamera);
els.camFacingSelect?.addEventListener('change', () => { if (state.streamObj) startDeviceCamera(); });
els.stopCamBtn.addEventListener('click', stopAll);

function handlePhotoSelection(e) {
  const f = e.target.files?.[0];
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
}
els.photoInput.addEventListener('change', handlePhotoSelection);
els.nativeCamInput?.addEventListener('change', handlePhotoSelection);

// ================================================================
// 3. Fast Frame Capture & Change Detection
// ================================================================
function getActiveMedia() {
  if (state.source === 'esp' && state.espConnected && els.espImg.naturalWidth > 0) return els.espImg;
  if (state.source === 'webcam' && els.camVideo.readyState >= 2) return els.camVideo;
  if (state.source === 'photo' && els.photoImg.naturalWidth > 0) return els.photoImg;
  return null;
}

function captureJpeg(el, maxDim = 768, quality = 0.82) {
  const w = el.videoWidth || el.naturalWidth;
  const h = el.videoHeight || el.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}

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
  return (diff / 256) > 16;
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
// 4. Smart Vision Request (Auto Model Fallback + Proxy + Grounding Fallback)
// ================================================================
els.analyzeBtn.addEventListener('click', analyzeCurrentFrame);
els.cancelScanBtn.addEventListener('click', () => {
  if (state.activeAbort) state.activeAbort.abort();
});

async function analyzeCurrentFrame() {
  const media = getActiveMedia();
  if (!media) return toast('وصّل الكاميرا أو اختار صورة الأول');

  let dataUrl, thumbUrl;
  try {
    dataUrl = captureJpeg(media, 768, 0.82);
    thumbUrl = captureJpeg(media, 180, 0.65);
    state.lastFrameSig = getFrameSignature(media);
  } catch {
    showAlert('خطأ قراءة الصورة (CORS) — افتح الموقع على localhost أو استخدم رفع/تصوير');
    return;
  }

  state.isAnalyzing = true;
  state.activeAbort = new AbortController();
  els.analyzeBtn.disabled = true;
  els.scanLoader.classList.remove('hidden');
  hideAlert();

  const startMs = Date.now();
  els.loaderMsg.textContent = 'جاري تحليل الصورة... (0ث)';
  clearInterval(state.loaderTick);
  state.loaderTick = setInterval(() => {
    const sec = Math.floor((Date.now() - startMs) / 1000);
    els.loaderMsg.textContent = `جاري تحليل الصورة... (${sec}ث)`;
  }, 500);

  try {
    const bundle = await callGeminiSmart(dataUrl, state.activeAbort.signal);
    bundle.snapshot = thumbUrl;
    bundle.time = new Date().toLocaleTimeString('en-US', { hour12: true });
    bundle.id = Date.now();

    state.currentBundle = bundle;
    state.activeItemIdx = 0;
    state.history.unshift(bundle);
    saveHistoryToStorage();
    renderResult(bundle, 0);
    renderHistory();

    if (window.innerWidth <= 920) {
      document.querySelector('.result-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const first = bundle.items[0];
    if (isAutoVoiceOn() && first?.voice_eg) speakEgyptian(first.voice_eg);
  } catch (err) {
    if (err.message === 'CANCELLED') {
      toast('تم إلغاء الفحص');
    } else {
      console.error('AI Scan Failed:', err);
      showAlert(err.message || 'تعذر التحليل — افتح الإعدادات واضغط "اختبار الاتصال الآن"');
    }
  } finally {
    clearInterval(state.loaderTick);
    state.isAnalyzing = false;
    state.activeAbort = null;
    els.analyzeBtn.disabled = false;
    els.scanLoader.classList.add('hidden');
  }
}

async function callGeminiSmart(dataUrl, cancelSignal) {
  const base64 = dataUrl.split(',')[1];
  const persona = els.personaSelect.value;
  const toneRule =
    persona === 'witty'
      ? 'اكتب voice_eg بالعامية المصرية المرحة والودودة في جملتين.'
      : 'اكتب voice_eg بالعربية المصرية المهذبة الرسمية المناسبة للجنة الهندسة في جملتين.';

  const prompt = `أنت نظام رؤية حاسوبية ذكي في مصر.
افحص الصورة وحدد العناصر الواضحة فيها (بحد أقصى 4 عناصر مرتبة من الأهم).
قواعد الدقة:
1. فرّق بدقة بين التابلت (7-13 بوصة بدون كيبورد)، الموبايل (<7 بوصة)، واللاب توب.
2. حدد الماركة والموديل بأعلى دقة ممكنة (موبايلات، لابات، تابلت، نضارات، مفاتيح، قطع إلكترونيات، بشر).
3. لو الصورة ضلمة أو مهزوزة تماماً (ثقة أقل من 45%): أرجع نوع "unknown" واسم "تعذر التعرف على هذا العنصر".
4. ${toneRule}

أرجع JSON خام فقط:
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
      "price_new_egp": "متوسط السعر جديد في مصر بالجنيه (أو 'غير مطبق')",
      "price_used_egp": "متوسط السعر مستعمل في مصر (أو '—')",
      "specs": { "المواصفة 1": "القيمة", "المواصفة 2": "القيمة", "المواصفة 3": "القيمة", "المواصفة 4": "القيمة" },
      "pros": ["ميزة 1", "ميزة 2"],
      "cons": ["ملاحظة 1"],
      "places_egypt": ["أشهر مكان بيع في مصر 1", "مكان 2"],
      "tip_eg": "نصيحة سريعة في مصر.",
      "search_query": "Short English search query"
    }
  ]
}`;

  const mode = getConnMode();
  const proxyUrl = getProxyUrl();
  const apiKey = getApiKey();
  const models = getOrderedModels(getModel());
  const groundingSteps = isGroundingOn() ? [true, false] : [false];

  const routes = [];
  if (mode === 'direct') {
    if (!apiKey) throw new Error('اخترت الاتصال المباشر — افتح الإعدادات وأضف مفتاح Gemini API');
    routes.push({ kind: 'direct', timeout: 16000 });
  } else if (mode === 'proxy') {
    routes.push({ kind: 'proxy', timeout: 16000 });
  } else {
    if (proxyUrl) routes.push({ kind: 'proxy', timeout: apiKey ? 10000 : 16000 });
    if (apiKey) routes.push({ kind: 'direct', timeout: 15000 });
  }

  let lastReason = '';
  for (const route of routes) {
    for (const model of models) {
      let modelNotFound = false;
      for (const useGrounding of groundingSteps) {
        const payload = {
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: base64 } }] }],
          generationConfig: { temperature: persona === 'witty' ? 0.3 : 0.15 }
        };
        if (useGrounding) payload.tools = [{ google_search: {} }];
        else payload.generationConfig.responseMimeType = 'application/json';

        try {
          const url =
            route.kind === 'proxy'
              ? `${proxyUrl}/?model=${encodeURIComponent(model)}`
              : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

          const headers = { 'Content-Type': 'application/json' };
          if (route.kind === 'direct') headers['x-goog-api-key'] = apiKey;

          const res = await fetchWithTimeout(url, { method: 'POST', headers, body: JSON.stringify(payload) }, route.timeout, cancelSignal);
          const rawBody = await res.text();

          if (!res.ok) {
            if (res.status === 404 || res.status === 429) {
              if (res.status === 429 && useGrounding) {
                lastReason = 'جاري إعادة المحاولة بدون بحث Google';
                continue;
              }
              let detail = '';
              try { detail = JSON.parse(rawBody)?.error?.message || ''; } catch {}
              lastReason = res.status === 429
                ? `كوتة ${model} ممتلئة (429): ${detail.slice(0, 95)}`
                : `الموديل ${model} غير متاح (404)`;
              modelNotFound = true; // try next model with separate quota
              break;
            }
            if (res.status === 400 && useGrounding) {
              lastReason = 'جاري إعادة المحاولة بدون بحث Google';
              continue; // retry same model without grounding
            }
            if (rawBody.includes('API_KEY_INVALID') || rawBody.includes('API key not valid')) {
              lastReason = 'مفتاح Gemini API غير صحيح — راجعه من الإعدادات أو Cloudflare';
            } else if (res.status === 429) {
              lastReason = 'تم الوصول للحد المجاني المؤقت — انتظر 15 ثانية وجرب تاني';
            } else {
              lastReason = `خطأ HTTP ${res.status} (${model})`;
            }
            break;
          }

          const json = JSON.parse(rawBody);
          const rawText = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
          const cleaned = rawText.replace(/```json|```/gi, '').trim();
          const s = cleaned.indexOf('{'), e = cleaned.lastIndexOf('}');
          if (s === -1 || e === -1) { lastReason = 'الرد غير مكتمل من الذكاء الاصطناعي'; continue; }
          const parsed = JSON.parse(cleaned.slice(s, e + 1));
          if (!parsed.items?.length) { lastReason = 'لم يتم استخراج عناصر'; continue; }

          // Remember the working model for instant speed next time!
          localStorage.setItem('rover_gemini_model', model);
          return parsed;
        } catch (err) {
          if (err.message === 'CANCELLED') throw err;
          lastReason = err.message === 'TIMEOUT'
            ? 'انتهت مهلة الاتصال — تأكد من سرعة الإنترنت'
            : `تعذر الاتصال (${err.message})`;
          modelNotFound = false;
          break; // break out of model loop for network timeout on this route
        }
      }
      if (!modelNotFound) break; // only advance to next model on 404
    }
  }
  throw new Error(lastReason || 'تعذر التحليل — افتح الإعدادات واضغط "اختبار الاتصال الآن"');
}

// ================================================================
// 5. Render Result Card & Saved History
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
  document.querySelector('.result-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

els.clearLogBtn.addEventListener('click', () => {
  state.history = [];
  localStorage.removeItem(HISTORY_STORAGE_KEY);
  renderHistory();
  toast('تم مسح السجل');
});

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
// 6. On-Demand Egyptian AI Voice (Gemini TTS + Browser Fallback)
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

function speakBrowserFallback(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-EG';
  u.onend = () => { els.speakBtn.textContent = 'استماع بالمصري'; };
  window.speechSynthesis.speak(u);
}

async function speakEgyptian(text) {
  if (!text) return;
  if (state.currentAudio) { state.currentAudio.pause(); state.currentAudio = null; }
  if (state.currentAudioUrl) { URL.revokeObjectURL(state.currentAudioUrl); state.currentAudioUrl = null; }

  const key = getApiKey();
  const mode = getConnMode();
  const useDirect = mode === 'direct' && Boolean(key);
  const url = useDirect
    ? 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent'
    : `${getProxyUrl()}/?model=gemini-2.5-flash-preview-tts`;
  const headers = { 'Content-Type': 'application/json' };
  if (useDirect) headers['x-goog-api-key'] = key;

  els.speakBtn.textContent = 'جاري التشغيل...';
  try {
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contents: [{ parts: [{ text: `اقرأ الجملة التالية بصوت بشري طبيعي بلهجة مصرية قاهرية واضحة:\n${text}` }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } } }
      })
    }, 12000);
    if (!res.ok) throw new Error('TTS HTTP ' + res.status);
    const data = await res.json();
    const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part) throw new Error('No audio');
    state.currentAudioUrl = pcmToWavUrl(part.inlineData.data, part.inlineData.mimeType);
    state.currentAudio = new Audio(state.currentAudioUrl);
    state.currentAudio.onended = () => { els.speakBtn.textContent = 'استماع بالمصري'; };
    await state.currentAudio.play();
  } catch {
    speakBrowserFallback(text);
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
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3200);
}

refreshSettingsUI();
loadSavedHistory();
