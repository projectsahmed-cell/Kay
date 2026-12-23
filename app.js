// ================================================================
// ROVER VISION v9.0 HYBRID — Local database.js First + Live Bounding Box
// Countdown Lock-On + Tap-to-Select + Optional Groq/Gemini Deep AI
// ================================================================

const DEFAULT_PROXY = 'https://rover-ai.projecsahmed.workers.dev';
const HISTORY_STORAGE_KEY = 'rover_hybrid_history_v1';
const LOCK_DURATION_MS = 2000; // 2.0s countdown lock-on before auto-result

if (localStorage.getItem('rover_gemini_model') === 'gemini-2.5-flash') {
  localStorage.setItem('rover_gemini_model', 'gemini-flash-lite-latest');
}

const COCO_AR_MAP = {
  'cell phone': { ar: 'هاتف ذكي / موبايل', type: 'product', keys: ['phone', 'mobile', 'smartphone', 'samsung', 'iphone', 'xiaomi', 'oppo', 'realme', 'موبايل', 'هاتف', 'تليفون'] },
  'laptop': { ar: 'لابتوب / حاسب محمول', type: 'product', keys: ['laptop', 'notebook', 'macbook', 'dell', 'hp', 'lenovo', 'asus', 'لاب', 'لابتوب'] },
  'tv': { ar: 'شاشة / تلفزيون / تابلت', type: 'product', keys: ['tv', 'monitor', 'screen', 'tablet', 'ipad', 'شاشة', 'تابلت'] },
  'keyboard': { ar: 'لوحة مفاتيح (كيبورد)', type: 'product', keys: ['keyboard', 'كيبورد', 'لوحة مفاتيح'] },
  'mouse': { ar: 'ماوس كمبيوتر', type: 'product', keys: ['mouse', 'ماوس', 'فأرة'] },
  'remote': { ar: 'ريموت كنترول / وحدة تحكم', type: 'everyday', keys: ['remote', 'controller', 'ريموت'] },
  'bottle': { ar: 'زجاجة / قارورة', type: 'everyday', keys: ['bottle', 'water', 'زجاجة', 'مياه'] },
  'cup': { ar: 'كوب / مج', type: 'everyday', keys: ['cup', 'mug', 'كوب', 'مج'] },
  'book': { ar: 'كتاب / مرجع', type: 'everyday', keys: ['book', 'كتاب', 'مرجع'] },
  'clock': { ar: 'ساعة', type: 'everyday', keys: ['clock', 'watch', 'ساعة'] },
  'backpack': { ar: 'حقيبة ظهر / شنطة', type: 'everyday', keys: ['backpack', 'bag', 'شنطة', 'حقيبة'] },
  'handbag': { ar: 'حقيبة يد', type: 'everyday', keys: ['handbag', 'bag', 'حقيبة'] },
  'person': { ar: 'شخص / عنصر بشري', type: 'human', keys: ['person', 'human', 'شخص', 'إنسان'] }
};

const state = {
  dbItems: [],
  detectorModel: null,
  detectTimer: null,
  hudTimer: null,
  isDetecting: false,

  predictions: [],
  selectedBoxIdx: 0,
  lockedClass: '',
  lockStartMs: 0,
  lockCompleted: false,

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

  currentBundle: null,
  activeItemIdx: 0,
  history: [],

  currentAudio: null,
  currentAudioUrl: null
};

const els = {
  dbBadgeText: document.getElementById('dbBadgeText'),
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
  mediaStage: document.getElementById('mediaStage'),
  espImg: document.getElementById('espImg'),
  camVideo: document.getElementById('camVideo'),
  photoImg: document.getElementById('photoImg'),
  overlayCanvas: document.getElementById('overlayCanvas'),

  lockHud: document.getElementById('lockHud'),
  lockHudText: document.getElementById('lockHudText'),
  lockHudSec: document.getElementById('lockHudSec'),
  lockBarFill: document.getElementById('lockBarFill'),

  scanLoader: document.getElementById('scanLoader'),
  loaderMsg: document.getElementById('loaderMsg'),
  cancelScanBtn: document.getElementById('cancelScanBtn'),
  alertBar: document.getElementById('alertBar'),

  dbScanBtn: document.getElementById('dbScanBtn'),
  analyzeBtn: document.getElementById('analyzeBtn'),
  autoBoxChk: document.getElementById('autoBoxChk'),
  personaSelect: document.getElementById('personaSelect'),
  dbBrowserSelect: document.getElementById('dbBrowserSelect'),

  speakBtn: document.getElementById('speakBtn'),
  resultBody: document.getElementById('resultBody'),
  logCount: document.getElementById('logCount'),
  logBody: document.getElementById('logBody'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  clearLogBtn: document.getElementById('clearLogBtn'),

  settingsModal: document.getElementById('settingsModal'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  engineSelect: document.getElementById('engineSelect'),
  groqModelSelect: document.getElementById('groqModelSelect'),
  voiceSelect: document.getElementById('voiceSelect'),
  testVoiceBtn: document.getElementById('testVoiceBtn'),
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
// 1. Load & Index Local database.js (Instant Offline Brain)
// ================================================================
function normalizeDbEntry(raw, idx = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const arName = raw.ar_name || raw.name_ar || raw.title_ar || raw.name || raw.title || `عنصر #${idx + 1}`;
  const enName = raw.en_name || raw.name_en || raw.model || raw.englishName || raw.id || arName;
  const cat = raw.category || raw.category_ar || raw.type_ar || raw.cocoClass || 'منتج مسجل';
  const cocoClass = (raw.cocoClass || raw.coco_class || raw.class || '').toLowerCase();

  let specs = raw.specs;
  if (Array.isArray(specs)) {
    const obj = {};
    specs.forEach((s, i) => { obj[`مواصفة ${i + 1}`] = String(s); });
    specs = obj;
  } else if (!specs || typeof specs !== 'object') {
    specs = { 'الموديل': enName, 'التصنيف': cat };
  }

  return {
    id: raw.id || `db_${idx}`,
    cocoClass,
    type: raw.type || (cocoClass === 'person' ? 'human' : 'product'),
    en_name: String(enName),
    ar_name: String(arName),
    category: String(cat),
    confidence: raw.confidence || 96,
    description_ar: raw.description_ar || raw.description || raw.summary || `بيانات ${arName} مسترجعة مباشرة من قاعدة البيانات المحلية.`,
    voice_eg: raw.voice_eg || raw.voice || raw.description_ar || raw.summary || `ده ${arName}، متسجل عندنا في قاعدة البيانات المحلية.`,
    price_new_egp: raw.price_new_egp || raw.price_egp || raw.price || 'راجع المتاجر بالأسفل',
    price_used_egp: raw.price_used_egp || raw.used_price || '—',
    specs,
    pros: Array.isArray(raw.pros) ? raw.pros : [],
    cons: Array.isArray(raw.cons) ? raw.cons : [],
    places_egypt: Array.isArray(raw.places_egypt) ? raw.places_egypt : (Array.isArray(raw.places) ? raw.places : []),
    tip_eg: raw.tip_eg || raw.tip || '',
    search_query: raw.search_query || enName,
    _fromDb: true
  };
}

function initLocalDatabase() {
  let rawSource = null;
  try {
    if (typeof ROVER_DB !== 'undefined') rawSource = ROVER_DB;
    else if (typeof PRODUCT_DATABASE !== 'undefined') rawSource = PRODUCT_DATABASE;
    else if (typeof PRODUCTS_DB !== 'undefined') rawSource = PRODUCTS_DB;
    else if (typeof DATABASE !== 'undefined') rawSource = DATABASE;
    else if (typeof DEVICES_DB !== 'undefined') rawSource = DEVICES_DB;
    else if (typeof ITEMS_DB !== 'undefined') rawSource = ITEMS_DB;
    else if (typeof CATALOG !== 'undefined') rawSource = CATALOG;
  } catch {}

  if (!rawSource) {
    for (const k of Object.keys(window)) {
      const val = window[k];
      if (Array.isArray(val) && val.length > 0 && val[0] && (val[0].ar_name || val[0].name || val[0].specs)) {
        rawSource = val;
        break;
      }
      if (val && typeof val === 'object' && !Array.isArray(val) && (k.includes('DB') || k.includes('DATA'))) {
        rawSource = val;
        break;
      }
    }
  }

  const list = [];
  if (Array.isArray(rawSource)) {
    rawSource.forEach((item, i) => {
      const norm = normalizeDbEntry(item, i);
      if (norm) list.push(norm);
    });
  } else if (rawSource && typeof rawSource === 'object') {
    Object.entries(rawSource).forEach(([groupKey, groupVal]) => {
      if (Array.isArray(groupVal)) {
        groupVal.forEach((item, i) => {
          const norm = normalizeDbEntry({ cocoClass: groupKey, ...item }, list.length + i);
          if (norm) list.push(norm);
        });
      } else if (groupVal && typeof groupVal === 'object') {
        const norm = normalizeDbEntry({ id: groupKey, ...groupVal }, list.length);
        if (norm) list.push(norm);
      }
    });
  }

  state.dbItems = list;
  populateDbBrowser();
  updateTopBadge();
}

function populateDbBrowser() {
  if (!els.dbBrowserSelect) return;
  els.dbBrowserSelect.innerHTML = `<option value="">📂 استعراض مباشر من الداتا بيز (${state.dbItems.length} عنصر متخزن)...</option>` +
    state.dbItems.map((it, idx) => `<option value="${idx}">${it.ar_name} — ${it.price_new_egp}</option>`).join('');
}

els.dbBrowserSelect?.addEventListener('change', () => {
  const val = els.dbBrowserSelect.value;
  if (val === '') return;
  const item = state.dbItems[Number(val)];
  if (!item) return;
  const media = getActiveMedia();
  const snap = media ? safeCaptureJpeg(media, 240, 0.7) : 'icon.svg';
  presentItemsBundle([item], snap, 'قاعدة البيانات المحلية (database.js)');
  els.dbBrowserSelect.value = '';
});

function findDbMatchesForClass(cocoClass, score = 0.85) {
  const cls = (cocoClass || '').toLowerCase().trim();
  const meta = COCO_AR_MAP[cls] || { ar: cls || 'عنصر مكتشف', type: 'product', keys: [cls] };

  // 1. Direct cocoClass match in database.js
  let matches = state.dbItems.filter((it) => it.cocoClass && it.cocoClass.includes(cls));

  // 2. Keyword match across ar_name, en_name, category
  if (!matches.length) {
    matches = state.dbItems.filter((it) => {
      const hay = `${it.ar_name} ${it.en_name} ${it.category} ${it.id}`.toLowerCase();
      return meta.keys.some((kw) => kw && hay.includes(kw.toLowerCase()));
    });
  }

  if (matches.length > 0) {
    return matches.slice(0, 5).map((m) => ({
      ...m,
      confidence: Math.round(score * 100),
      _fromDb: true
    }));
  }

  // Fallback structured item if this specific object isn't listed yet in database.js
  return [{
    type: meta.type,
    en_name: cocoClass ? cocoClass.toUpperCase() : 'Detected Object',
    ar_name: meta.ar,
    category: 'رصد محلي بالكاميرا',
    confidence: Math.round(score * 100),
    description_ar: `تم رصد ${meta.ar} مباشرة بواسطة نموذج الرؤية المحلي بدون إنترنت. اضغط "تحديد الموديل بالـ AI" لو حابب تعرف الماركة والموديل الدقيق.`,
    voice_eg: `تم رصد ${meta.ar} قدام الكاميرا بنجاح.`,
    price_new_egp: 'غير مسجل بعد — اضغط تحديد بالـ AI',
    price_used_egp: '—',
    specs: { 'الحالة': 'تم الرصد محلياً بالكاميرا', 'دقة الرصد': `${Math.round(score * 100)}%` },
    pros: ['رصد فوري أوفلاين بدون استهلاك كوتة'],
    cons: [],
    places_egypt: [],
    tip_eg: 'تقدر تضغط زر "تحديد الموديل بالـ AI" لمعرفة الموديل والسعر الدقيق وحفظه.',
    search_query: cocoClass || meta.ar,
    _fromDb: true
  }];
}

function updateTopBadge() {
  const detReady = Boolean(state.detectorModel);
  els.dbBadgeText.textContent = `الداتا بيز: ${state.dbItems.length} عنصر • التتبع الحي: ${detReady ? 'نشط (أوفلاين)' : 'جاري التحميل...'}`;
}

async function initLocalVisionModel() {
  if (typeof cocoSsd === 'undefined') {
    updateTopBadge();
    return;
  }
  try {
    state.detectorModel = await cocoSsd.load({ modelUrl: './vendor/model/model.json' });
  } catch {
    try { state.detectorModel = await cocoSsd.load(); } catch {}
  }
  updateTopBadge();
}

// ================================================================
// 2. Live Bounding Box Overlay + 2.0s Target Lock-On Countdown
// ================================================================
function startLiveTrackingLoops() {
  stopLiveTrackingLoops();
  state.lockedClass = '';
  state.lockStartMs = 0;
  state.lockCompleted = false;
  state.predictions = [];

  // Throttled detection every 550ms -> super smooth on Android, zero overheating!
  state.detectTimer = setInterval(runSingleBoxDetection, 550);
  // Smooth 100ms HUD & countdown renderer
  state.hudTimer = setInterval(renderHudAndCountdown, 100);
}

function stopLiveTrackingLoops() {
  clearInterval(state.detectTimer);
  clearInterval(state.hudTimer);
  state.predictions = [];
  state.lockedClass = '';
  state.lockStartMs = 0;
  state.lockCompleted = false;
  els.lockHud.classList.add('hidden');
  const ctx = els.overlayCanvas?.getContext('2d');
  if (ctx) ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);
}

async function runSingleBoxDetection() {
  if (!els.autoBoxChk.checked || !state.detectorModel || state.isDetecting || state.isAnalyzing) return;
  const media = getActiveMedia();
  if (!media) return;

  state.isDetecting = true;
  try {
    const preds = await state.detectorModel.detect(media, 5, 0.45);
    state.predictions = preds || [];
    if (state.selectedBoxIdx >= state.predictions.length) state.selectedBoxIdx = 0;
  } catch {
    // Ignore transient frame read error
  } finally {
    state.isDetecting = false;
  }
}

// Tap directly on any bounding box on the camera to lock onto that specific item!
els.overlayCanvas.addEventListener('click', (e) => {
  if (!state.predictions.length) return;
  const media = getActiveMedia();
  if (!media) return;
  const rect = els.overlayCanvas.getBoundingClientRect();
  const natW = media.videoWidth || media.naturalWidth || rect.width;
  const natH = media.videoHeight || media.naturalHeight || rect.height;
  const clickX = ((e.clientX - rect.left) / rect.width) * natW;
  const clickY = ((e.clientY - rect.top) / rect.height) * natH;

  for (let i = 0; i < state.predictions.length; i++) {
    const [bx, by, bw, bh] = state.predictions[i].bbox;
    if (clickX >= bx && clickX <= bx + bw && clickY >= by && clickY <= by + bh) {
      state.selectedBoxIdx = i;
      state.lockedClass = '';
      state.lockStartMs = Date.now();
      state.lockCompleted = false;
      toast(`تم تحديد: ${COCO_AR_MAP[state.predictions[i].class]?.ar || state.predictions[i].class}`);
      break;
    }
  }
});

function renderHudAndCountdown() {
  const media = getActiveMedia();
  const canvas = els.overlayCanvas;
  const ctx = canvas.getContext('2d');

  if (!media || !els.autoBoxChk.checked) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    els.lockHud.classList.add('hidden');
    return;
  }

  const dispW = media.clientWidth || 320;
  const dispH = media.clientHeight || 240;
  if (canvas.width !== dispW || canvas.height !== dispH) {
    canvas.width = dispW;
    canvas.height = dispH;
  }
  ctx.clearRect(0, 0, dispW, dispH);

  els.lockHud.classList.remove('hidden');

  if (!state.predictions.length) {
    state.lockedClass = '';
    state.lockStartMs = 0;
    state.lockCompleted = false;
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '🎯 وجّه الكاميرا على الجهاز (سيظهر مربع التحديد والعد التنازلي)...';
    els.lockHudSec.textContent = '';
    els.lockBarFill.style.width = '0%';
    return;
  }

  const natW = media.videoWidth || media.naturalWidth || dispW;
  const natH = media.videoHeight || media.naturalHeight || dispH;
  const sx = dispW / natW;
  const sy = dispH / natH;

  const target = state.predictions[state.selectedBoxIdx] || state.predictions[0];
  if (target.class !== state.lockedClass) {
    state.lockedClass = target.class;
    state.lockStartMs = Date.now();
    state.lockCompleted = false;
  }

  const elapsed = Date.now() - state.lockStartMs;
  const pct = Math.min(100, Math.round((elapsed / LOCK_DURATION_MS) * 100));
  const remSec = Math.max(0, (LOCK_DURATION_MS - elapsed) / 1000).toFixed(1);
  const arLabel = COCO_AR_MAP[target.class]?.ar || target.class;

  // Draw all bounding boxes
  state.predictions.forEach((p, idx) => {
    const [bx, by, bw, bh] = p.bbox;
    const x = bx * sx, y = by * sy, w = bw * sx, h = bh * sy;
    const isSel = idx === state.selectedBoxIdx;
    const color = isSel ? (state.lockCompleted ? '#10b981' : '#f59e0b') : '#00e5ff';

    ctx.strokeStyle = color;
    ctx.lineWidth = isSel ? 3 : 1.5;
    ctx.strokeRect(x, y, w, h);

    // Corner brackets for active target
    if (isSel) {
      const cLen = Math.min(18, w * 0.25, h * 0.25);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, y + cLen); ctx.lineTo(x, y); ctx.lineTo(x + cLen, y);
      ctx.moveTo(x + w - cLen, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cLen);
      ctx.moveTo(x, y + h - cLen); ctx.lineTo(x, y + h); ctx.lineTo(x + cLen, y + h);
      ctx.moveTo(x + w - cLen, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cLen);
      ctx.stroke();
    }

    // Label pill
    const lbl = `${COCO_AR_MAP[p.class]?.ar || p.class} (${Math.round(p.score * 100)}%)`;
    ctx.font = 'bold 12px Tahoma, Arial, sans-serif';
    const tw = ctx.measureText(lbl).width + 12;
    const ly = Math.max(20, y);
    ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
    ctx.fillRect(x, ly - 20, tw, 20);
    ctx.fillStyle = color;
    ctx.fillText(lbl, x + 6, ly - 6);
  });

  // Update Countdown Banner & Trigger Auto-Lookup when countdown reaches 0!
  els.lockBarFill.style.width = `${pct}%`;
  if (!state.lockCompleted && elapsed < LOCK_DURATION_MS) {
    els.lockHud.className = 'lock-hud locking';
    els.lockHudText.textContent = `🎯 جاري تثبيت وفحص: ${arLabel}`;
    els.lockHudSec.textContent = `فاضل ${remSec}ث`;
  } else if (!state.lockCompleted && elapsed >= LOCK_DURATION_MS) {
    state.lockCompleted = true;
    els.lockHud.className = 'lock-hud locked';
    els.lockHudText.textContent = `✅ تم الفحص من الداتا بيز: ${arLabel}`;
    els.lockHudSec.textContent = '0.0ث';

    const items = findDbMatchesForClass(target.class, target.score);
    const snap = safeCaptureJpeg(media, 240, 0.7);
    presentItemsBundle(items, snap, 'قاعدة البيانات المحلية (database.js)');
  }
}

els.autoBoxChk.addEventListener('change', () => {
  if (els.autoBoxChk.checked && getActiveMedia()) startLiveTrackingLoops();
  else stopLiveTrackingLoops();
});

// ================================================================
// 3. Present Results, History & Instant Offline DB Scan
// ================================================================
function safeCaptureJpeg(el, maxDim = 768, quality = 0.82) {
  try {
    const w = el.videoWidth || el.naturalWidth || 320;
    const h = el.videoHeight || el.naturalHeight || 240;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  } catch {
    return 'icon.svg';
  }
}

function presentItemsBundle(items, snapshotUrl, sourceLabel) {
  const bundle = {
    items,
    snapshot: snapshotUrl,
    provider: sourceLabel,
    time: new Date().toLocaleTimeString('en-US', { hour12: true }),
    id: Date.now()
  };
  state.currentBundle = bundle;
  state.activeItemIdx = 0;
  state.history.unshift(bundle);
  saveHistoryToStorage();
  renderResult(bundle, 0);
  renderHistory();

  if (isAutoVoiceOn() && items[0]?.voice_eg) {
    speakEgyptian(items[0].voice_eg);
  }
}

// Instant Offline DB Scan Button
els.dbScanBtn.addEventListener('click', async () => {
  const media = getActiveMedia();
  if (!media) return toast('وصّل الكاميرا أو اختار صورة الأول');

  let topPred = state.predictions[state.selectedBoxIdx] || state.predictions[0];
  if (!topPred && state.detectorModel) {
    try {
      const preds = await state.detectorModel.detect(media, 3, 0.35);
      if (preds?.length) {
        state.predictions = preds;
        topPred = preds[0];
        renderHudAndCountdown();
      }
    } catch {}
  }

  const snap = safeCaptureJpeg(media, 240, 0.7);
  if (topPred) {
    const items = findDbMatchesForClass(topPred.class, topPred.score);
    presentItemsBundle(items, snap, 'قاعدة البيانات المحلية (database.js)');
    toast(`تم استرجاع ${items[0].ar_name} من الداتا بيز!`);
  } else if (state.dbItems.length > 0) {
    presentItemsBundle(state.dbItems.slice(0, 4), snap, 'قاعدة البيانات المحلية (database.js)');
    toast('اختر المنتج المطابق من القائمة أعلى النتيجة');
  } else {
    toast('لم يتم رصد عنصر واضح — قرّب الكاميرا أو اختار من القائمة');
  }
});

// ================================================================
// 4. Settings & Storage
// ================================================================
function getEngine() { return localStorage.getItem('rover_ai_engine') || 'groq'; }
function getGroqModel() { return localStorage.getItem('rover_groq_model') || 'meta-llama/llama-4-scout-17b-16e-instruct'; }
function getVoiceName() { return localStorage.getItem('rover_ai_voice') || 'Charon'; }
function getConnMode() { return localStorage.getItem('rover_conn_mode') || 'proxy'; }
function getProxyUrl() { return (localStorage.getItem('rover_proxy_url') || DEFAULT_PROXY).trim().replace(/\/$/, ''); }
function getApiKey() { return (localStorage.getItem('rover_gemini_key') || '').trim(); }
function getModel() {
  const m = localStorage.getItem('rover_gemini_model') || 'gemini-flash-lite-latest';
  return m === 'gemini-2.5-flash' ? 'gemini-flash-lite-latest' : m;
}
function isGroundingOn() { return localStorage.getItem('rover_grounding') === 'true'; }
function isAutoVoiceOn() { return localStorage.getItem('rover_auto_voice') === 'true'; }

function refreshSettingsUI() {
  els.engineSelect.value = getEngine();
  if (els.groqModelSelect) els.groqModelSelect.value = getGroqModel();
  els.voiceSelect.value = getVoiceName();
  els.connModeSelect.value = getConnMode();
  els.proxyUrlInput.value = getProxyUrl();
  els.apiKeyInput.value = getApiKey();
  els.modelSelect.value = getModel();
  els.groundingChk.checked = isGroundingOn();
  els.autoVoiceChk.checked = isAutoVoiceOn();
  els.keyIndicator.classList.toggle('ok', Boolean(getProxyUrl() || getApiKey()));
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
  localStorage.setItem('rover_ai_engine', els.engineSelect.value);
  if (els.groqModelSelect) localStorage.setItem('rover_groq_model', els.groqModelSelect.value);
  localStorage.setItem('rover_ai_voice', els.voiceSelect.value);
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

els.testVoiceBtn.addEventListener('click', () => {
  localStorage.setItem('rover_ai_voice', els.voiceSelect.value);
  const k = els.apiKeyInput.value.trim();
  if (k) localStorage.setItem('rover_gemini_key', k);
  speakEgyptian('أهلاً بيك يا هندسة! الصوت المصري الطبيعي شغال وجاهز للعرض قدام اللجنة.');
});

els.testConnBtn.addEventListener('click', async () => {
  const box = els.testResultBox;
  box.classList.remove('hidden');
  box.style.color = '#38bdf8';
  box.textContent = 'جاري اختبار Groq و Gemini...';

  const proxyUrl = els.proxyUrlInput.value.trim().replace(/\/$/, '') || DEFAULT_PROXY;
  const gModel = els.groqModelSelect ? els.groqModelSelect.value : getGroqModel();
  const lines = [];

  try {
    const t0 = Date.now();
    const r = await fetchWithTimeout(`${proxyUrl}/?engine=groq&strict=1&groq_model=${encodeURIComponent(gModel)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with OK' }] }] })
    }, 9000);
    const data = await r.json();
    if (r.ok && data.candidates) lines.push(`✓ Groq شغال (${Date.now() - t0}ms)`);
    else lines.push(`✗ Groq: ${data?.error?.message?.slice(0, 110) || r.status}`);
  } catch (e) { lines.push(`✗ Groq: ${e.message}`); }

  try {
    const t1 = Date.now();
    const m = els.modelSelect.value;
    const r = await fetchWithTimeout(`${proxyUrl}/?engine=gemini&strict=1&model=${encodeURIComponent(m)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with OK' }] }] })
    }, 9000);
    const data = await r.json();
    if (r.ok && data.candidates) lines.push(`✓ Gemini شغال (${Date.now() - t1}ms)`);
    else lines.push(`✗ Gemini: ${data?.error?.message?.slice(0, 110) || r.status}`);
  } catch (e) { lines.push(`✗ Gemini: ${e.message}`); }

  box.style.color = lines.some((l) => l.startsWith('✓')) ? '#6ee7b7' : '#fca5a5';
  box.innerHTML = lines.join('<br/>');
});

// ================================================================
// 5. Camera & Image Sources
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
  stopLiveTrackingLoops();
  state.espConnected = false;
  state.espFailCount = 0;

  if (state.streamObj) {
    state.streamObj.getTracks().forEach((t) => t.stop());
    state.streamObj = null;
  }

  els.espImg.onload = null; els.espImg.onerror = null; els.espImg.src = ''; els.espImg.classList.add('hidden');
  els.camVideo.srcObject = null; els.camVideo.classList.add('hidden');
  els.photoImg.src = ''; els.photoImg.classList.add('hidden');
  els.mediaStage.classList.add('hidden');
  els.emptyView.classList.remove('hidden');

  els.connectEspBtn.classList.remove('hidden'); els.disconnectEspBtn.classList.add('hidden');
  els.startCamBtn.classList.remove('hidden'); els.stopCamBtn.classList.add('hidden');
  els.dbScanBtn.disabled = true;
  els.analyzeBtn.disabled = true;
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
  els.mediaStage.classList.remove('hidden');
  els.espImg.classList.remove('hidden');
  els.espImg.crossOrigin = 'anonymous';

  els.espImg.onload = () => {
    state.espFailCount = 0;
    if (!state.espConnected) {
      state.espConnected = true;
      els.connectEspBtn.classList.add('hidden');
      els.disconnectEspBtn.classList.remove('hidden');
      els.dbScanBtn.disabled = false;
      els.analyzeBtn.disabled = false;
      setStatus('متصل بـ ESP32-CAM', 'online');
      if (els.autoBoxChk.checked) startLiveTrackingLoops();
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
    showAlert('تعذر الاتصال بـ 192.168.5.1 — تأكد إن الجهاز شابك على واي فاي الكاميرا');
  };

  const sep = url.includes('?') ? '&' : '?';
  els.espImg.src = state.espMode === 'capture' ? `${url}${sep}t=${Date.now()}` : url;
});
els.disconnectEspBtn.addEventListener('click', stopAll);

async function startDeviceCamera() {
  stopAll();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showAlert('المتصفح يمنع الكاميرا هنا — استخدم زر "تصوير مباشر" في تاب رفع / تصوير');
    return;
  }

  const facing = els.camFacingSelect?.value || 'environment';
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing } }, audio: false });
  } catch {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    } catch {
      showAlert('صلاحية الكاميرا مرفوضة — اضغط القفل 🔒 جنب الرابط واسمح بالكاميرا، أو استخدم زر "تصوير مباشر"');
      return;
    }
  }

  state.streamObj = stream;
  els.camVideo.srcObject = stream;
  await els.camVideo.play();
  els.emptyView.classList.add('hidden');
  els.mediaStage.classList.remove('hidden');
  els.camVideo.classList.remove('hidden');
  els.startCamBtn.classList.add('hidden');
  els.stopCamBtn.classList.remove('hidden');
  els.dbScanBtn.disabled = false;
  els.analyzeBtn.disabled = false;
  setStatus('الكاميرا تعمل', 'online');
  if (els.autoBoxChk.checked) startLiveTrackingLoops();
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
    els.photoImg.onload = async () => {
      els.emptyView.classList.add('hidden');
      els.mediaStage.classList.remove('hidden');
      els.photoImg.classList.remove('hidden');
      els.dbScanBtn.disabled = false;
      els.analyzeBtn.disabled = false;
      setStatus('صورة جاهزة', 'online');

      // Run instant local bounding box + database lookup on uploaded photo!
      if (state.detectorModel) {
        try {
          const preds = await state.detectorModel.detect(els.photoImg, 5, 0.4);
          state.predictions = preds || [];
          state.selectedBoxIdx = 0;
          if (state.predictions.length > 0) {
            renderHudAndCountdown();
            const items = findDbMatchesForClass(state.predictions[0].class, state.predictions[0].score);
            presentItemsBundle(items, safeCaptureJpeg(els.photoImg, 240, 0.7), 'قاعدة البيانات المحلية (database.js)');
          }
        } catch {}
      }
    };
  };
  reader.readAsDataURL(f);
  e.target.value = '';
}
els.photoInput.addEventListener('change', handlePhotoSelection);
els.nativeCamInput?.addEventListener('change', handlePhotoSelection);

function getActiveMedia() {
  if (state.source === 'esp' && state.espConnected && els.espImg.naturalWidth > 0) return els.espImg;
  if (state.source === 'webcam' && els.camVideo.readyState >= 2) return els.camVideo;
  if (state.source === 'photo' && els.photoImg.naturalWidth > 0) return els.photoImg;
  return null;
}

// ================================================================
// 6. Optional Deep AI Model Identification (Groq / Gemini)
// ================================================================
els.analyzeBtn.addEventListener('click', analyzeCurrentFrameWithAI);
els.cancelScanBtn.addEventListener('click', () => { if (state.activeAbort) state.activeAbort.abort(); });

async function analyzeCurrentFrameWithAI() {
  const media = getActiveMedia();
  if (!media) return toast('وصّل الكاميرا أو اختار صورة الأول');

  const dataUrl = safeCaptureJpeg(media, 768, 0.82);
  const thumbUrl = safeCaptureJpeg(media, 240, 0.7);
  if (!dataUrl.startsWith('data:image')) {
    showAlert('خطأ قراءة الصورة (CORS) — افتح الموقع على localhost أو استخدم رفع/تصوير');
    return;
  }

  state.isAnalyzing = true;
  state.activeAbort = new AbortController();
  els.analyzeBtn.disabled = true;
  els.scanLoader.classList.remove('hidden');
  hideAlert();

  const startMs = Date.now();
  els.loaderMsg.textContent = 'جاري تحديد الموديل الدقيق بالـ AI... (0ث)';
  clearInterval(state.loaderTick);
  state.loaderTick = setInterval(() => {
    const sec = Math.floor((Date.now() - startMs) / 1000);
    els.loaderMsg.textContent = `جاري تحديد الموديل الدقيق بالـ AI... (${sec}ث)`;
  }, 500);

  try {
    const bundle = await callDualVision(dataUrl, state.activeAbort.signal);
    const provTag = bundle.provider === 'groq' ? '⚡ Groq AI' : '✨ Gemini AI';
    presentItemsBundle(bundle.items, thumbUrl, provTag);

    if (window.innerWidth <= 920) {
      document.querySelector('.result-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } catch (err) {
    if (err.message === 'CANCELLED') toast('تم إلغاء الفحص');
    else showAlert(`${err.message} — يمكنك استخدام زر "فحص فوري من الداتا بيز" أوفلاين بدون إنترنت!`);
  } finally {
    clearInterval(state.loaderTick);
    state.isAnalyzing = false;
    state.activeAbort = null;
    els.analyzeBtn.disabled = false;
    els.scanLoader.classList.add('hidden');
  }
}

async function callDualVision(dataUrl, cancelSignal) {
  const base64 = dataUrl.split(',')[1];
  const persona = els.personaSelect.value;
  const toneRule =
    persona === 'witty'
      ? 'اكتب voice_eg بالعامية المصرية المرحة والودودة في جملتين.'
      : 'اكتب voice_eg بالعربية المصرية المهذبة الرسمية المناسبة للجنة الهندسة في جملتين.';

  const prompt = `أنت نظام رؤية حاسوبية ذكي في مصر.
افحص الصورة وحدد العناصر الواضحة فيها (بحد أقصى 4 عناصر مرتبة من الأهم).
1. فرّق بدقة بين التابلت (7-13 بوصة بدون كيبورد)، الموبايل (<7 بوصة)، واللاب توب.
2. حدد الماركة والموديل بأعلى دقة ممكنة.
3. لو الصورة ضلمة أو مهزوزة تماماً: أرجع نوع "unknown" واسم "تعذر التعرف على هذا العنصر".
4. ${toneRule}

أرجع JSON صحيح فقط:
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
      "price_new_egp": "متوسط السعر جديد في مصر بالجنيه",
      "price_used_egp": "متوسط السعر مستعمل في مصر",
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
  const engine = getEngine();
  const proxyUrl = getProxyUrl();
  const apiKey = getApiKey();
  const model = getModel();
  const gModel = getGroqModel();
  const useGrounding = isGroundingOn() && engine !== 'groq';

  const payload = {
    contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: base64 } }] }],
    generationConfig: { temperature: persona === 'witty' ? 0.3 : 0.15 }
  };
  if (useGrounding) payload.tools = [{ google_search: {} }];

  const routes = [];
  if (mode === 'direct' && apiKey) routes.push({ kind: 'direct', timeout: 14000 });
  else {
    routes.push({ kind: 'proxy', timeout: 14000 });
    if (apiKey) routes.push({ kind: 'direct', timeout: 14000 });
  }

  let lastReason = '';
  for (const route of routes) {
    try {
      const url = route.kind === 'proxy'
        ? `${proxyUrl}/?engine=${encodeURIComponent(engine)}&model=${encodeURIComponent(model)}&groq_model=${encodeURIComponent(gModel)}`
        : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

      const headers = { 'Content-Type': 'application/json' };
      if (route.kind === 'direct') headers['x-goog-api-key'] = apiKey;

      const res = await fetchWithTimeout(url, { method: 'POST', headers, body: JSON.stringify(payload) }, route.timeout, cancelSignal);
      const rawBody = await res.text();
      if (!res.ok) {
        let serverMsg = '';
        try { serverMsg = JSON.parse(rawBody)?.error?.message || ''; } catch {}
        lastReason = `HTTP ${res.status}: ${serverMsg ? serverMsg.slice(0, 120) : rawBody.slice(0, 100)}`;
        continue;
      }

      const json = JSON.parse(rawBody);
      const rawText = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      const cleaned = rawText.replace(/```json|```/gi, '').trim();
      const s = cleaned.indexOf('{'), e = cleaned.lastIndexOf('}');
      if (s === -1 || e === -1) { lastReason = 'الرد غير مكتمل'; continue; }
      const parsed = JSON.parse(cleaned.slice(s, e + 1));
      if (!parsed.items?.length) { lastReason = 'لم يتم استخراج عناصر'; continue; }

      parsed.provider = json.provider || (route.kind === 'direct' ? 'gemini' : engine);
      return parsed;
    } catch (err) {
      if (err.message === 'CANCELLED') throw err;
      lastReason = err.message === 'TIMEOUT' ? 'انتهت مهلة الاتصال بالنت' : err.message;
    }
  }
  throw new Error(lastReason || 'تعذر الاتصال بالـ AI');
}

// ================================================================
// 7. Render Result Card, History & Product Q&A (DB + AI)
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

  const srcTag = r._fromDb ? '📂 قاعدة البيانات المحلية' : (bundle.provider || '✨ AI');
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
        <span class="res-badge">${r.category} • ثقة ${r.confidence || 95}% • ${srcTag}</span>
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

    <div class="qa-box">
      <div class="qa-head">
        <div class="section-title">اسأل المساعد عن هذا المنتج (من الداتا بيز + AI)</div>
      </div>
      <div class="qa-chips">
        <button class="qa-chip" type="button" onclick="sendQuickQa('يستاهل سعره في مصر ولا لأ؟')">يستاهل سعره؟</button>
        <button class="qa-chip" type="button" onclick="sendQuickQa('إيه أبرز مواصفاته ومميزاته؟')">أبرز مواصفاته؟</button>
        <button class="qa-chip" type="button" onclick="sendQuickQa('إيه عيوبه أو ملاحظات قبل الشراء؟')">عيوبه وملاحظاته؟</button>
      </div>
      <div class="qa-messages" id="qaMessages"></div>
      <div class="qa-input-row">
        <button class="mic-btn" id="qaMicBtn" type="button" onclick="toggleQaMic()" title="تحدث بالمصري">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="22"/>
          </svg>
        </button>
        <input type="text" id="qaInput" class="field" placeholder="اسأل عن السعر أو المواصفات أو البدائل..." onkeydown="if(event.key==='Enter') sendQaInput()" />
        <button class="btn primary small" id="qaSendBtn" type="button" onclick="sendQaInput()">إرسال</button>
      </div>
    </div>
  `;
  renderQaMessages(r);
}

function renderHistory() {
  els.logCount.textContent = state.history.length;
  if (!state.history.length) {
    els.logBody.innerHTML = `<tr class="empty-row"><td colspan="5">لم يتم فحص أي عنصر بعد.</td></tr>`;
    return;
  }
  els.logBody.innerHTML = state.history.map((b) => {
    const r = b.items[0];
    const extra = b.items.length > 1 ? ` (+${b.items.length - 1})` : '';
    return `
      <tr class="clickable" onclick="openHistoryItem(${b.id})">
        <td><img src="${b.snapshot}" class="thumb" /></td>
        <td><strong>${r.ar_name}${extra}</strong><br/><small style="color:var(--muted)">${r.en_name}</small></td>
        <td>${b.provider || r.category}</td>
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
  const rows = [['Arabic Name', 'Model', 'Source', 'Egypt Price', 'Time']];
  state.history.forEach((b) => {
    const r = b.items[0];
    rows.push([r.ar_name, r.en_name, b.provider || r.category, r.price_new_egp || '', b.time]);
  });
  const csv = '\uFEFF' + rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = `rover-scan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
});

// ================================================================
// 8. Interactive Q&A (Local DB Offline Fallback + AI Online)
// ================================================================
let qaRecognition = null;
let qaBusy = false;

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
function getCurrentResultItem() {
  return state.currentBundle?.items?.[state.activeItemIdx] || null;
}

function renderQaMessages(item) {
  const box = document.getElementById('qaMessages');
  if (!box || !item) return;
  const chat = item._chat || [];
  box.innerHTML = chat.map((m, i) => {
    if (m.role === 'user') return `<div class="qa-msg user">${escapeHtml(m.text)}</div>`;
    return `<div class="qa-msg ai">${escapeHtml(m.text)}<div class="qa-msg-foot"><button class="qa-replay" type="button" onclick="replayQaVoice(${i})">🔊 سماع الرد</button></div></div>`;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

window.replayQaVoice = function (idx) {
  const msg = getCurrentResultItem()?._chat?.[idx];
  if (msg?.text) speakEgyptian(msg.text);
};

window.sendQuickQa = function (qText) {
  const input = document.getElementById('qaInput');
  if (input) input.value = qText;
  window.sendQaInput();
};

function answerFromLocalDb(item, question) {
  const q = question.toLowerCase();
  if (/سعر|بكام|فلوس|جنيه|يستاهل/.test(q)) {
    return `بالنسبة لـ ${item.ar_name}، متوسط سعره جديد في مصر حوالي ${item.price_new_egp}، والمستعمل ${item.price_used_egp}. ${item.tip_eg || ''}`.trim();
  }
  if (/عيب|عيوب|مشكله|مشكلة|ملاحظ/.test(q)) {
    return item.cons?.length
      ? `أبرز الملاحظات على ${item.ar_name}: ${item.cons.join('، ')}.`
      : `مفيش عيوب خطيرة مسجلة لـ ${item.ar_name} في الفئة السعرية بتاعته، بس تأكد من الضمان قبل الشراء.`;
  }
  if (/مكان|اشتري|فين|محل|متجر/.test(q)) {
    return item.places_egypt?.length
      ? `تقدر تلاقي ${item.ar_name} في مصر في: ${item.places_egypt.join('، ')}.`
      : `متوفر في أمازون مصر ونون وبي تك.`;
  }
  const specsText = Object.entries(item.specs || {}).map(([k, v]) => `${k}: ${v}`).join('، ');
  return `${item.ar_name}: ${item.description_ar} وأهم مواصفاته (${specsText}).`;
}

window.sendQaInput = async function () {
  if (qaBusy) return;
  const item = getCurrentResultItem();
  const input = document.getElementById('qaInput');
  const sendBtn = document.getElementById('qaSendBtn');
  if (!item || !input) return;

  const question = input.value.trim();
  if (!question) return toast('اكتب سؤالك أو اضغط المايك واتكلم');

  input.value = '';
  item._chat = item._chat || [];
  item._chat.push({ role: 'user', text: question });
  renderQaMessages(item);

  qaBusy = true;
  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '...'; }

  let reply = '';
  try {
    reply = await askProductFollowUpAI(item, question);
  } catch {
    // Offline or Quota fallback -> Instant smart answer from database.js!
    reply = answerFromLocalDb(item, question);
  }

  item._chat.push({ role: 'ai', text: reply });
  saveHistoryToStorage();
  renderQaMessages(item);
  speakEgyptian(reply);

  qaBusy = false;
  if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'إرسال'; }
};

async function askProductFollowUpAI(item, question) {
  const persona = els.personaSelect.value;
  const tone = persona === 'witty'
    ? 'رد بالعامية المصرية المرحة والذكية كأنك خبير في السوق المصري.'
    : 'رد بالعامية المصرية المهذبة الواضحة المناسبة للعرض أمام لجنة دكاترة هندسة.';

  const prompt = `أنت مساعد ذكي لمشروع هندسي في مصر.
بيانات المنتج من قاعدة البيانات:
- الاسم: ${item.ar_name} (${item.en_name})
- السعر في مصر: جديد ${item.price_new_egp} | مستعمل ${item.price_used_egp}
- المواصفات: ${JSON.stringify(item.specs || {})}
- المميزات: ${(item.pros || []).join('، ')}
- العيوب: ${(item.cons || []).join('، ')}

سؤال المستخدم: "${question}"
${tone} جاوب في 2 إلى 3 جمل مباشرة بدون نجوم أو رموز ماركداون.`;

  const proxyUrl = getProxyUrl();
  const engine = getEngine();
  const model = getModel();
  const gModel = getGroqModel();

  const res = await fetchWithTimeout(
    `${proxyUrl}/?engine=${encodeURIComponent(engine)}&model=${encodeURIComponent(model)}&groq_model=${encodeURIComponent(gModel)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.35 } })
    },
    10000
  );
  if (!res.ok) throw new Error('AI offline');
  const json = await res.json();
  const text = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join(' ').trim();
  if (!text) throw new Error('Empty');
  return text.replace(/[*#_`]/g, '').trim();
}

window.toggleQaMic = function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = document.getElementById('qaMicBtn');
  const input = document.getElementById('qaInput');
  if (!SR) return toast('المتصفح لا يدعم المايك — اكتب سؤالك في الخانة');

  if (qaRecognition) {
    try { qaRecognition.stop(); } catch {}
    qaRecognition = null;
    micBtn?.classList.remove('listening');
    return;
  }

  const rec = new SR();
  rec.lang = 'ar-EG';
  rec.interimResults = false;
  qaRecognition = rec;
  rec.onstart = () => { micBtn?.classList.add('listening'); toast('اتكلم دلوقتي بالمصري...'); };
  rec.onresult = (ev) => {
    const t = ev.results?.[0]?.[0]?.transcript || '';
    if (t && input) { input.value = t; window.sendQaInput(); }
  };
  rec.onerror = () => toast('مسمعتش كويس — جرب تتكلم تاني');
  rec.onend = () => { qaRecognition = null; micBtn?.classList.remove('listening'); };
  rec.start();
};

// ================================================================
// 9. Egyptian AI Voices (Gemini TTS + Instant Browser Fallback)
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

  const voiceName = getVoiceName();
  const key = getApiKey();
  const proxyUrl = getProxyUrl();

  const body = JSON.stringify({
    contents: [{ parts: [{ text: `اقرأ الجملة التالية بصوت بشري طبيعي بلهجة مصرية قاهرية واضحة:\n${text}` }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
    }
  });

  const ttsRoutes = [];
  if (proxyUrl) ttsRoutes.push({ url: `${proxyUrl}/?model=gemini-2.5-flash-preview-tts`, headers: { 'Content-Type': 'application/json' } });
  if (key) ttsRoutes.push({ url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key } });

  els.speakBtn.textContent = 'جاري تشغيل الصوت...';
  for (const r of ttsRoutes) {
    try {
      const res = await fetchWithTimeout(r.url, { method: 'POST', headers: r.headers, body }, 10000);
      if (!res.ok) continue;
      const data = await res.json();
      const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!part) continue;
      state.currentAudioUrl = pcmToWavUrl(part.inlineData.data, part.inlineData.mimeType);
      state.currentAudio = new Audio(state.currentAudioUrl);
      state.currentAudio.onended = () => { els.speakBtn.textContent = 'استماع بالمصري'; };
      await state.currentAudio.play();
      return;
    } catch {}
  }

  speakBrowserFallback(text);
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

// Boot
initLocalDatabase();
refreshSettingsUI();
loadSavedHistory();
initLocalVisionModel();
