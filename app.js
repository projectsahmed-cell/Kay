// ================================================================
// ROVER VISION v9.1 SMART — Unified Scan: Local DB First -> Auto AI -> Auto-Save
// ================================================================

const DEFAULT_PROXY = 'https://rover-ai.projecsahmed.workers.dev';
const HISTORY_STORAGE_KEY = 'rover_smart_history_v1';
const LEARNED_DB_KEY = 'rover_learned_db_v1';
const LOCK_DURATION_MS = 2000;

if (localStorage.getItem('rover_gemini_model') === 'gemini-2.5-flash') {
  localStorage.setItem('rover_gemini_model', 'gemini-flash-lite-latest');
}

const COCO_AR_MAP = {
  'cell phone': { ar: 'هاتف ذكي / موبايل', type: 'product', keys: ['cell phone', 'phone', 'mobile', 'smartphone', 'samsung', 'iphone', 'xiaomi', 'oppo', 'realme', 'موبايل', 'هاتف', 'تليفون'] },
  'laptop': { ar: 'لابتوب / حاسب محمول', type: 'product', keys: ['laptop', 'notebook', 'macbook', 'dell', 'hp', 'lenovo', 'asus', 'لاب', 'لابتوب'] },
  'tv': { ar: 'شاشة / تلفزيون / تابلت', type: 'product', keys: ['tv', 'monitor', 'screen', 'tablet', 'ipad', 'شاشة', 'تابلت', 'تلفزيون'] },
  'keyboard': { ar: 'لوحة مفاتيح (كيبورد)', type: 'product', keys: ['keyboard', 'كيبورد', 'لوحة مفاتيح'] },
  'mouse': { ar: 'ماوس كمبيوتر', type: 'product', keys: ['mouse', 'ماوس', 'فأرة'] },
  'remote': { ar: 'ريموت كنترول / وحدة تحكم', type: 'everyday', keys: ['remote', 'controller', 'ريموت'] },
  'bottle': { ar: 'زجاجة / قارورة', type: 'everyday', keys: ['bottle', 'water', 'زجاجة', 'مياه'] },
  'cup': { ar: 'كوب / مج', type: 'everyday', keys: ['cup', 'mug', 'كوب', 'مج'] },
  'book': { ar: 'كتاب / مرجع', type: 'everyday', keys: ['book', 'كتاب', 'مرجع'] },
  'clock': { ar: 'ساعة', type: 'everyday', keys: ['clock', 'watch', 'ساعة'] },
  'backpack': { ar: 'حقيبة ظهر / شنطة', type: 'everyday', keys: ['backpack', 'bag', 'شنطة', 'حقيبة'] },
  'handbag': { ar: 'حقيبة يد', type: 'everyday', keys: ['handbag', 'bag', 'حقيبة'] },
  'chair': { ar: 'كرسي', type: 'everyday', keys: ['chair', 'كرسي'] },
  'person': { ar: 'شخص / عنصر بشري', type: 'human', keys: ['person', 'human', 'شخص', 'إنسان'] }
};

const state = {
  baseDbItems: [],
  learnedItems: [],
  dbItems: [],
  detectorModel: null,
  detectorStatus: 'loading', // 'loading' | 'ready' | 'fallback'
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

  scanBtn: document.getElementById('scanBtn'),
  autoBoxChk: document.getElementById('autoBoxChk'),
  autoDualPhoneChk: document.getElementById('autoDualPhoneChk'),
  personaSelect: document.getElementById('personaSelect'),
  dbBrowserSelect: document.getElementById('dbBrowserSelect'),

  speakBtn: document.getElementById('speakBtn'),
  resultBody: document.getElementById('resultBody'),
  logCount: document.getElementById('logCount'),
  logBody: document.getElementById('logBody'),
  exportDbBtn: document.getElementById('exportDbBtn'),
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
// 1. Deep Parser for database.js + Auto-Learned Local Storage DB
// ================================================================
const ENTRY_SIGNALS = [
  'ar_name', 'name_ar', 'title_ar', 'name', 'title', 'ar',
  'en_name', 'name_en', 'model', 'english',
  'price_new_egp', 'price_egp', 'price', 'priceRange', 'price_range', 'egp',
  'specs', 'specifications', 'description', 'description_ar', 'desc', 'summary', 'pros', 'voice_eg', 'voice'
];

function isProductEntry(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  return ENTRY_SIGNALS.some((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '');
}

function normalizeSpecs(rawSpecs, fallbackModel, fallbackCat) {
  const out = {};
  if (Array.isArray(rawSpecs)) {
    rawSpecs.forEach((s, i) => {
      if (s && typeof s === 'object') {
        const k = s.label || s.key || s.name || `مواصفة ${i + 1}`;
        const v = s.value || s.val || s.text || JSON.stringify(s);
        out[String(k)] = String(v);
      } else if (s) {
        out[`مواصفة ${i + 1}`] = String(s);
      }
    });
  } else if (rawSpecs && typeof rawSpecs === 'object') {
    Object.entries(rawSpecs).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        out[String(k)] = typeof v === 'object' ? JSON.stringify(v) : String(v);
      }
    });
  }
  if (!Object.keys(out).length) {
    out['الموديل'] = fallbackModel;
    out['التصنيف'] = fallbackCat;
  }
  return out;
}

function normalizeStringArray(val) {
  if (Array.isArray(val)) {
    return val.map((x) => (typeof x === 'string' ? x : (x?.name || x?.title || x?.text || ''))).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) return [val.trim()];
  return [];
}

function normalizeDbEntry(raw, parentKey = '', idx = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const arName = raw.ar_name || raw.name_ar || raw.title_ar || raw.ar || raw.name || raw.title || parentKey || `عنصر #${idx + 1}`;
  const enName = raw.en_name || raw.name_en || raw.en || raw.model || raw.english || raw.englishName || raw.id || parentKey || arName;
  const cat = raw.category || raw.category_ar || raw.cat || raw.type_ar || (COCO_AR_MAP[parentKey]?.ar) || 'منتج مسجل';
  const cocoClass = String(raw.cocoClass || raw.coco_class || raw.coco || raw.class || parentKey || '').toLowerCase();

  const priceNew = raw.price_new_egp || raw.price_egp || raw.price_new || raw.new_price || raw.priceRange || raw.price_range || raw.price || raw.egp || 'راجع المتاجر بالأسفل';
  const priceUsed = raw.price_used_egp || raw.used_price || raw.price_used || '—';

  const desc = raw.description_ar || raw.description || raw.desc || raw.summary || raw.overview || raw.info || `بيانات ${arName} مسترجعة مباشرة من قاعدة البيانات المحلية.`;
  const voice = raw.voice_eg || raw.voice || raw.speech || raw.egyptian_summary || raw.audio_text || desc;

  const keywords = [
    ...normalizeStringArray(raw.keywords),
    ...normalizeStringArray(raw.tags),
    ...normalizeStringArray(raw.aliases),
    cocoClass, parentKey, String(arName), String(enName), String(cat)
  ].map((s) => s.toLowerCase()).filter(Boolean);

  return {
    id: raw.id || `db_${idx}_${String(enName).slice(0, 16)}`,
    group: raw.group || (raw._learned ? '🆕 عناصر تعلّمها النظام' : '📦 عناصر عامة متخزنة'),
    cocoClass,
    keywords,
    type: raw.type || (cocoClass === 'person' ? 'human' : 'product'),
    en_name: String(enName),
    ar_name: String(arName),
    category: String(cat),
    confidence: Number(raw.confidence) || 96,
    description_ar: String(desc),
    voice_eg: String(voice),
    price_new_egp: typeof priceNew === 'object' ? (priceNew.new || priceNew.egp || JSON.stringify(priceNew)) : String(priceNew),
    price_used_egp: String(priceUsed),
    specs: normalizeSpecs(raw.specs || raw.specifications || raw.details || raw.tech_specs, String(enName), String(cat)),
    pros: normalizeStringArray(raw.pros || raw.advantages || raw.features || raw.strengths),
    cons: normalizeStringArray(raw.cons || raw.disadvantages || raw.drawbacks || raw.notes),
    places_egypt: normalizeStringArray(raw.places_egypt || raw.places || raw.stores || raw.shops || raw.where_to_buy),
    tip_eg: String(raw.tip_eg || raw.tip || raw.advice || raw.buying_tip || ''),
    search_query: String(raw.search_query || enName),
    fingerprint: Array.isArray(raw.fingerprint) ? raw.fingerprint : null,
    snapshot: raw.snapshot || null,
    _fromDb: true,
    _learned: Boolean(raw._learned)
  };
}

function walkAndCollectDb(node, parentKey, outList, depth = 0) {
  if (!node || depth > 5) return;
  if (Array.isArray(node)) {
    node.forEach((el, i) => {
      if (isProductEntry(el)) {
        const norm = normalizeDbEntry(el, parentKey, outList.length + i);
        if (norm) outList.push(norm);
      } else if (el && typeof el === 'object') {
        walkAndCollectDb(el, parentKey, outList, depth + 1);
      }
    });
    return;
  }
  if (typeof node === 'object') {
    // Check if object has sub-collections like models/variants/items/products
    const subKeys = ['models', 'variants', 'items', 'products', 'devices', 'list'];
    let collectedSub = false;
    for (const sk of subKeys) {
      if (Array.isArray(node[sk]) && node[sk].length > 0 && typeof node[sk][0] === 'object') {
        walkAndCollectDb(node[sk], node.cocoClass || parentKey, outList, depth + 1);
        collectedSub = true;
      }
    }

    if (isProductEntry(node)) {
      const norm = normalizeDbEntry(node, parentKey, outList.length);
      if (norm) outList.push(norm);
      return;
    }

    if (!collectedSub) {
      Object.entries(node).forEach(([k, v]) => {
        if (v && typeof v === 'object') {
          walkAndCollectDb(v, k, outList, depth + 1);
        }
      });
    }
  }
}

function initLocalDatabase() {
  const collected = [];
  const rawExports = window.__ROVER_DB_EXPORTS__ || {};

  // 1. Walk everything exported from database.js
  Object.entries(rawExports).forEach(([varName, val]) => {
    walkAndCollectDb(val, '', collected, 0);
  });

  // 2. Deduplicate by normalized name
  const seen = new Set();
  state.baseDbItems = collected.filter((it) => {
    const key = `${it.ar_name}|${it.en_name}`.toLowerCase().trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // 3. Load Auto-Learned items saved from previous AI scans
  try {
    const saved = JSON.parse(localStorage.getItem(LEARNED_DB_KEY) || '[]');
    state.learnedItems = Array.isArray(saved) ? saved : [];
  } catch { state.learnedItems = []; }

  rebuildCombinedDb();
}

function rebuildCombinedDb() {
  // Learned exact items first so they match before generic category entries
  const merged = [...state.learnedItems, ...state.baseDbItems];
  state.dbItems = merged;
  populateDbBrowser();
  updateTopBadge();
}

function saveLearnedItemToDb(item, fingerprint, snapshotUrl, cocoClass = '') {
  if (!item || item.type === 'unknown') return;
  const entry = {
    ...item,
    id: `learned_${Date.now()}`,
    cocoClass: (cocoClass || item.cocoClass || '').toLowerCase(),
    keywords: [item.ar_name, item.en_name, item.category, cocoClass].filter(Boolean).map((s) => String(s).toLowerCase()),
    fingerprint: fingerprint || null,
    snapshot: snapshotUrl || null,
    _fromDb: true,
    _learned: true
  };

  // Replace if same model already learned
  const existIdx = state.learnedItems.findIndex(
    (x) => x.en_name.toLowerCase() === entry.en_name.toLowerCase() || x.ar_name === entry.ar_name
  );
  if (existIdx !== -1) state.learnedItems[existIdx] = entry;
  else state.learnedItems.unshift(entry);

  state.learnedItems = state.learnedItems.slice(0, 60);
  try {
    localStorage.setItem(LEARNED_DB_KEY, JSON.stringify(state.learnedItems));
  } catch {
    // Strip snapshots from oldest items if storage is full
    state.learnedItems.forEach((it, idx) => { if (idx > 15) it.snapshot = null; });
    try { localStorage.setItem(LEARNED_DB_KEY, JSON.stringify(state.learnedItems)); } catch {}
  }
  rebuildCombinedDb();
}

function populateDbBrowser() {
  if (!els.dbBrowserSelect) return;
  const groups = {};
  state.dbItems.forEach((it, idx) => {
    const g = it._learned ? '🆕 عناصر تعلّمها النظام بالـ AI' : (it.group || '📦 عناصر الداتا بيز العامة');
    if (!groups[g]) groups[g] = [];
    groups[g].push({ it, idx });
  });
  let html = `<option value="">📂 استعراض الداتا بيز (${state.dbItems.length} عنصر متخزن — موبايلات، مفاتيح، محفظة...)</option>`;
  Object.entries(groups).forEach(([gName, list]) => {
    html += `<optgroup label="${gName}">`;
    list.forEach(({ it, idx }) => {
      html += `<option value="${idx}">${it.ar_name} — ${it.price_new_egp}</option>`;
    });
    html += `</optgroup>`;
  });
  els.dbBrowserSelect.innerHTML = html;
}

els.dbBrowserSelect?.addEventListener('change', () => {
  const val = els.dbBrowserSelect.value;
  if (val === '') return;
  const item = state.dbItems[Number(val)];
  if (!item) return;
  const media = getActiveMedia();
  const snap = item.snapshot || (media ? safeCaptureJpeg(media, 240, 0.7) : 'icon.svg');
  presentItemsBundle([item], snap, item._learned ? '📂 الداتا بيز (متعلم بالـ AI)' : '⚡ فحص فوري');
  els.dbBrowserSelect.value = '';
});

function updateTopBadge() {
  const trackTxt = state.detectorStatus === 'ready'
    ? 'التتبع الحي: نشط'
    : (state.detectorStatus === 'loading' ? 'جاري تهيئة الكاميرا...' : 'جاهز للفحص الذكي');
  els.dbBadgeText.textContent = `نظام الرؤية الذكي التلقائي • ${trackTxt}`;
}

async function initLocalVisionModel() {
  if (typeof cocoSsd === 'undefined') {
    state.detectorStatus = 'fallback';
    updateTopBadge();
    return;
  }
  try {
    if (typeof tf !== 'undefined') {
      try { await tf.ready(); } catch {
        try { await tf.setBackend('cpu'); await tf.ready(); } catch {}
      }
    }
    try {
      state.detectorModel = await cocoSsd.load({ modelUrl: './vendor/model/model.json' });
    } catch {
      state.detectorModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    }
    state.detectorStatus = 'ready';
  } catch (err) {
    console.warn('Local detector fallback:', err);
    state.detectorStatus = 'fallback';
  }
  updateTopBadge();
}

// ================================================================
// 2. Visual Fingerprint (Instant Recognition of Learned Items)
// ================================================================
function computeVisualFingerprint(el, bbox = null) {
  try {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    const w = el.videoWidth || el.naturalWidth;
    const h = el.videoHeight || el.naturalHeight;
    if (!w || !h) return null;
    if (bbox && bbox.length === 4) {
      g.drawImage(el, Math.max(0, bbox[0]), Math.max(0, bbox[1]), Math.max(10, bbox[2]), Math.max(10, bbox[3]), 0, 0, 16, 16);
    } else {
      g.drawImage(el, 0, 0, 16, 16);
    }
    const d = g.getImageData(0, 0, 16, 16).data;
    const fp = [];
    for (let i = 0; i < d.length; i += 4) {
      // Compact 16x16 RGB (quantized to reduce noise)
      fp.push(Math.round(d[i] / 4), Math.round(d[i + 1] / 4), Math.round(d[i + 2] / 4));
    }
    return fp;
  } catch { return null; }
}

function fingerprintDistance(fpA, fpB) {
  if (!Array.isArray(fpA) || !Array.isArray(fpB) || fpA.length !== fpB.length) return 999;
  let sum = 0;
  for (let i = 0; i < fpA.length; i++) sum += Math.abs(fpA[i] - fpB[i]);
  return (sum / fpA.length) * 4; // back to 0..255 RGB scale
}

function findLearnedByFingerprint(fp) {
  if (!fp || !state.learnedItems.length) return null;
  let best = null;
  let bestDist = 999;
  for (const item of state.learnedItems) {
    if (!item.fingerprint) continue;
    const dist = fingerprintDistance(fp, item.fingerprint);
    if (dist < bestDist) { bestDist = dist; best = item; }
  }
  return bestDist < 20 ? best : null; // Strong visual match!
}


function getCloudSourceBadge(bundle, item, isDual = false) {
  const prefix = isDual ? '📱 وش+ضهر • ' : '';
  if (bundle?.cache_hit || item?.from_cloud_cache) return prefix + '☁️ كاش سحابي فوري';
  if (bundle?.live_enriched || item?.live_verified) return prefix + '🟢 أسعار ومواصفات حية (مصر)';
  if (bundle?.provider === 'openrouter') return prefix + '⚡ تعرف ذكي (OpenRouter)';
  return prefix + (bundle?.provider === 'groq' ? '⚡ تعرف ذكي فائق' : '✨ تعرف ذكي دقيق');
}

function matchAiItemWithCatalog(aiItem) {
  if (!aiItem || aiItem.type === 'unknown') return null;
  const hay = `${aiItem.ar_name || ''} ${aiItem.en_name || ''} ${aiItem.category || ''}`.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const db of state.baseDbItems) {
    let score = 0;
    const kws = db.keywords || [];
    for (const kw of kws) {
      if (kw.length >= 3 && hay.includes(kw)) score += kw.length;
    }
    if (score > bestScore) { bestScore = score; best = db; }
  }
  return bestScore >= 4 ? best : null;
}

function findDbMatchesForClass(cocoClass, score = 0.85) {
  const cls = (cocoClass || '').toLowerCase().trim();
  if (!cls) return [];
  const meta = COCO_AR_MAP[cls] || { ar: cls, type: 'product', keys: [cls] };

  // 1. Exact cocoClass match in database.js
  let matches = state.dbItems.filter((it) => it.cocoClass && (it.cocoClass === cls || it.cocoClass.includes(cls)));

  // 2. Keyword match across database.js
  if (!matches.length) {
    matches = state.dbItems.filter((it) => {
      const hay = `${it.ar_name} ${it.en_name} ${it.category} ${(it.keywords || []).join(' ')}`.toLowerCase();
      return meta.keys.some((kw) => kw && hay.includes(kw.toLowerCase()));
    });
  }

  return matches.slice(0, 10).map((m) => ({
    ...m,
    confidence: Math.round(score * 100),
    _fromDb: true
  }));
}

// ================================================================
// 3. UNIFIED SMART SCAN: Local DB First -> AI Only If Unknown -> Auto-Save
// ================================================================
async function runUnifiedSmartScan(forceAI = false) {
  const media = getActiveMedia();
  if (!media) return toast('وصّل الكاميرا أو اختار صورة الأول');
  if (state.isAnalyzing) return;

  const activePred = state.predictions[state.selectedBoxIdx] || state.predictions[0] || null;
  const snap = safeCaptureJpeg(media, 240, 0.7);
  const fp = computeVisualFingerprint(media, activePred?.bbox || null);
  const fullFp = computeVisualFingerprint(media, null);

  // STEP 1: Exact Visual Fingerprint Match in Local Learned DB (0ms Offline!)
  if (!forceAI) {
    const exactLearned = findLearnedByFingerprint(fp) || findLearnedByFingerprint(fullFp);
    if (exactLearned) {
      presentItemsBundle([exactLearned], snap, '⚡ تعرف فوري');
      toast(`تم التعرف فوراً من الداتا بيز: ${exactLearned.ar_name}`);
      return;
    }
  }

  // STEP 2: Fast AI Brand/Object Recognition (distinguishes Samsung/Apple/Xiaomi/Honor, House Key, Wallet...) + Match with database.js
  let aiFailReason = '';
  const dataUrl = safeCaptureJpeg(media, 768, 0.82);
  if (navigator.onLine && dataUrl.startsWith('data:image')) {
    state.isAnalyzing = true;
    state.activeAbort = new AbortController();
    els.scanBtn.disabled = true;
    els.scanLoader.classList.remove('hidden');
    hideAlert();

    const startMs = Date.now();
    els.loaderMsg.textContent = 'جاري الفحص ومطابقة النوع والبراند مع الداتا بيز... (0ث)';
    clearInterval(state.loaderTick);
    state.loaderTick = setInterval(() => {
      const sec = Math.floor((Date.now() - startMs) / 1000);
      els.loaderMsg.textContent = `جاري الفحص ومطابقة البراند مع الداتا بيز... (${sec}ث)`;
    }, 500);

    try {
      const bundle = await callDualVision(dataUrl, state.activeAbort.signal);
      const enrichedItems = (bundle.items || []).map((aiItem) => {
        const dbMatch = matchAiItemWithCatalog(aiItem);
        if (!dbMatch) return aiItem;
        return {
          ...dbMatch,
          ...aiItem,
          price_new_egp: (aiItem.price_new_egp && aiItem.price_new_egp !== 'غير محدد') ? aiItem.price_new_egp : dbMatch.price_new_egp,
          places_egypt: aiItem.places_egypt?.length ? aiItem.places_egypt : dbMatch.places_egypt,
          tip_eg: aiItem.tip_eg || dbMatch.tip_eg,
          _matchedDb: true
        };
      });

      const primary = enrichedItems[0];
      const provTag = getCloudSourceBadge(bundle, primary, false);

      if (primary && primary.type !== 'unknown') {
        saveLearnedItemToDb(primary, fullFp || fp, snap, activePred?.class || '');
      }

      presentItemsBundle(enrichedItems, snap, provTag);
      if (window.innerWidth <= 920) {
        document.querySelector('.result-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    } catch (err) {
      if (err.message === 'CANCELLED') { toast('تم إلغاء الفحص'); return; }
      aiFailReason = err.message;
      console.warn('Cloud AI error:', err.message);
    } finally {
      clearInterval(state.loaderTick);
      state.isAnalyzing = false;
      state.activeAbort = null;
      els.scanBtn.disabled = false;
      els.scanLoader.classList.add('hidden');
    }
  }

  // STEP 3: Seamless Offline Fallback -> COCO-SSD + Full database.js Catalog (Phones by Brand, Laptop, Mouse, Keyboard...)
  let pred = activePred;
  if (!pred && state.detectorModel) {
    try {
      const preds = await state.detectorModel.detect(media, 5, 0.38);
      if (preds?.length) {
        state.predictions = preds;
        state.selectedBoxIdx = 0;
        pred = preds[0];
        renderHudAndCountdown();
      }
    } catch {}
  }

  if (pred) {
    const dbMatches = findDbMatchesForClass(pred.class, pred.score);
    if (dbMatches.length > 0) {
      presentItemsBundle(dbMatches, snap, '⚡ فحص فوري');
      toast(`تم الفحص أوفلاين من الداتا بيز (${dbMatches[0].ar_name})`);
      return;
    }
  }

  showAlert(aiFailReason ? `فشل الفحص السحابي: ${aiFailReason}` : 'لم يتم رصد عنصر واضح — تأكد من وضوح الصورة والاتصال.');
}

els.scanBtn.addEventListener('click', () => runUnifiedSmartScan(false));
els.cancelScanBtn.addEventListener('click', () => { if (state.activeAbort) state.activeAbort.abort(); });
window.refineWithAiAndSave = () => runUnifiedSmartScan(true);

// ================================================================
// 4. Live Bounding Box Overlay + 2.0s Target Lock-On Countdown
// ================================================================
// =========================================================================
// SMART PRODUCT LOCK FILTER v10.2 (Ignores People/Furniture/Noise & Prevents Spam)
// =========================================================================
const SMART_PRODUCT_MIN_SCORE = {
  'cell phone': 0.58,
  'laptop': 0.62,
  'keyboard': 0.68,
  'mouse': 0.78,      // High threshold so wires/cables are never mistaken for a mouse
  'remote': 0.72,
  'bottle': 0.70,
  'cup': 0.70,
  'book': 0.70,
  'clock': 0.72,
  'backpack': 0.74,
  'handbag': 0.76,
  'suitcase': 0.74,
  'scissors': 0.74,
  'car': 0.68,
  'motorcycle': 0.70
};

const smartLockGate = {
  cooldownUntil: 0,
  emptySinceMs: 0,
  lastCenter: null
};

function isUiBusyForAutoScan() {
  if (state.isScanning || els.scanBtn?.disabled) return true;
  if (typeof scEls !== 'undefined' && scEls.modal && !scEls.modal.classList.contains('hidden')) return true;
  const cmpModal = document.getElementById('compareModal');
  if (cmpModal && !cmpModal.classList.contains('hidden')) return true;
  if (els.settingsModal && !els.settingsModal.classList.contains('hidden')) return true;
  return false;
}

function getFilteredRealProducts(preds, natW, natH) {
  if (!Array.isArray(preds) || !preds.length) return [];
  const productsOnly = document.getElementById('productsOnlyChk')?.checked !== false;
  const frameArea = Math.max(1, natW * natH);

  return preds
    .filter((p) => {
      const cls = p.class;
      const [bx, by, bw, bh] = p.bbox || [0, 0, 0, 0];
      const areaRatio = (bw * bh) / frameArea;

      // Reject tiny corner noise (< 3.5%) or giant full-frame background (> 86%)
      if (areaRatio < 0.035 || areaRatio > 0.86) return false;

      if (productsOnly) {
        const minScore = SMART_PRODUCT_MIN_SCORE[cls];
        if (!minScore) return false; // Ignore person, chair, couch, bed, dining table, etc.
        return p.score >= minScore;
      }
      return p.score >= 0.60;
    })
    .sort((a, b) => {
      // Prioritize cell phone & laptop first, then highest confidence
      const prio = (c) => (c === 'cell phone' ? 3 : c === 'laptop' ? 2 : 1);
      const dp = prio(b.class) - prio(a.class);
      return dp !== 0 ? dp : b.score - a.score;
    });
}

const autoDual = {
  stage: 'idle', // 'idle' | 'wait_flip' | 'capture_back' | 'done'
  waitUntil: 0
};

function playConfirmBeep(doubleBeep = false) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const beep = (startOffset, freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.14, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + 0.15);
    };
    beep(0, 880);
    if (doubleBeep) beep(0.18, 1175);
  } catch {}
}

function resetAutoDualCamera() {
  autoDual.stage = 'idle';
  autoDual.waitUntil = 0;
  if (typeof dualState !== 'undefined') {
    dualState.frontUrl = null;
    dualState.backUrl = null;
  }
  if (typeof updateDualDockUI === 'function') updateDualDockUI();
}

function startLiveTrackingLoops() {
  stopLiveTrackingLoops();
  state.lockedClass = '';
  state.lockStartMs = 0;
  state.lockCompleted = false;
  state.predictions = [];

  state.detectTimer = setInterval(runSingleBoxDetection, 550);
  state.hudTimer = setInterval(renderHudAndCountdown, 100);
}

function stopLiveTrackingLoops() {
  clearInterval(state.detectTimer);
  clearInterval(state.hudTimer);
  state.predictions = [];
  state.lockedClass = '';
  state.lockStartMs = 0;
  state.lockCompleted = false;
  autoDual.stage = 'idle';
  autoDual.waitUntil = 0;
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
  } catch {} finally {
    state.isDetecting = false;
  }
}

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

  if (isUiBusyForAutoScan()) {
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '⏸️ التتبع التلقائي متوقف مؤقتاً لحين انتهاء العرض الحالي...';
    els.lockHudSec.textContent = '';
    els.lockBarFill.style.width = '0%';
    state.lockStartMs = Date.now();
    return;
  }

  const dual = typeof autoDual !== 'undefined' ? autoDual : { stage: 'idle', waitUntil: 0 };

  if (dual.stage === 'wait_flip') {
    const remFlipMs = dual.waitUntil - Date.now();
    if (remFlipMs > 0) {
      els.lockHud.className = 'lock-hud locking';
      els.lockHudText.textContent = '🔄 تم التقاط الوش! اقلب الموبايل على الضهر (الكاميرات) دلوقتي...';
      els.lockHudSec.textContent = `${(remFlipMs / 1000).toFixed(1)}ث`;
      els.lockBarFill.style.width = `${Math.min(100, Math.round(((3000 - remFlipMs) / 3000) * 100))}%`;
      state.lockStartMs = Date.now();
      return;
    } else {
      dual.stage = 'capture_back';
      state.lockStartMs = Date.now();
      state.lockCompleted = false;
      smartLockGate.lastCenter = null;
    }
  }

  const now = Date.now();
  if (dual.stage === 'idle' && now < smartLockGate.cooldownUntil) {
    const remCd = ((smartLockGate.cooldownUntil - now) / 1000).toFixed(1);
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '⏳ جاهز للمنتج التالي خلال لحظات (منع التكرار)...';
    els.lockHudSec.textContent = `${remCd}ث`;
    els.lockBarFill.style.width = '0%';
    state.lockStartMs = now;
    return;
  }

  const natW = media.videoWidth || media.naturalWidth || dispW;
  const natH = media.videoHeight || media.naturalHeight || dispH;
  const sx = dispW / natW;
  const sy = dispH / natH;

  let validPreds = getFilteredRealProducts(state.predictions, natW, natH);
  if (dual.stage === 'capture_back') {
    validPreds = validPreds.filter((p) => p.class === 'cell phone');
  }

  if (!validPreds.length) {
    if (!smartLockGate.emptySinceMs) smartLockGate.emptySinceMs = now;
    if (now - smartLockGate.emptySinceMs > 1200) {
      state.lockedClass = '';
      state.lockStartMs = 0;
      state.lockCompleted = false;
      smartLockGate.lastCenter = null;
    }
    els.lockHud.className = dual.stage === 'capture_back' ? 'lock-hud locking' : 'lock-hud';
    els.lockHudText.textContent = dual.stage === 'capture_back'
      ? '📱 وجّه ضهر الموبايل (الكاميرات) بوضوح أمام الكاميرا لإكمال الفحص...'
      : '🎯 في انتظار رصد منتج حقيقي واضح أمام الكاميرا (موبايل، لابتوب، جهاز...)';
    els.lockHudSec.textContent = '';
    els.lockBarFill.style.width = '0%';
    return;
  }

  smartLockGate.emptySinceMs = 0;
  const target = validPreds[0];

  const [tbx, tby, tbw, tbh] = target.bbox;
  const cx = (tbx + tbw / 2) / natW;
  const cy = (tby + tbh / 2) / natH;
  if (target.class !== state.lockedClass) {
    state.lockedClass = target.class;
    state.lockStartMs = now;
    state.lockCompleted = false;
    smartLockGate.lastCenter = { cx, cy };
  } else if (!state.lockCompleted && smartLockGate.lastCenter) {
    const moveDist = Math.hypot(cx - smartLockGate.lastCenter.cx, cy - smartLockGate.lastCenter.cy);
    if (moveDist > 0.16) state.lockStartMs = now;
    smartLockGate.lastCenter = { cx, cy };
  }

  const elapsed = now - state.lockStartMs;
  const pct = Math.min(100, Math.round((elapsed / LOCK_DURATION_MS) * 100));
  const remSec = Math.max(0, (LOCK_DURATION_MS - elapsed) / 1000).toFixed(1);
  const arLabel = COCO_AR_MAP[target.class]?.ar || target.class;
  const isLivePhoneDual = target.class === 'cell phone' && els.autoDualPhoneChk?.checked && state.source !== 'photo';

  validPreds.forEach((p, idx) => {
    const [bx, by, bw, bh] = p.bbox;
    const x = bx * sx, y = by * sy, w = bw * sx, h = bh * sy;
    const isSel = idx === 0;
    const color = isSel ? (state.lockCompleted ? '#10b981' : '#f59e0b') : '#00e5ff';

    ctx.strokeStyle = color;
    ctx.lineWidth = isSel ? 3 : 1.5;
    ctx.strokeRect(x, y, w, h);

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

    const lbl = `${COCO_AR_MAP[p.class]?.ar || p.class} (${Math.round(p.score * 100)}%)`;
    ctx.font = 'bold 12px Tahoma, Arial, sans-serif';
    const tw = ctx.measureText(lbl).width + 12;
    const ly = Math.max(20, y);
    ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
    ctx.fillRect(x, ly - 20, tw, 20);
    ctx.fillStyle = color;
    ctx.fillText(lbl, x + 6, ly - 6);
  });

  els.lockBarFill.style.width = `${pct}%`;

  if (state.lockCompleted) {
    els.lockHud.className = 'lock-hud locked';
    els.lockHudText.textContent = `✅ تم فحص: ${arLabel} — شيل المنتج أو حرّك الكاميرا لمنتج جديد`;
    els.lockHudSec.textContent = 'تم';
    return;
  }

  if (elapsed < LOCK_DURATION_MS) {
    els.lockHud.className = 'lock-hud locking';
    if (isLivePhoneDual) {
      els.lockHudText.textContent = dual.stage === 'capture_back'
        ? '📱 جاري التقاط ضهر الموبايل (الكاميرات) تلقائياً...'
        : '📱 تم رصد موبايل! جاري التقاط الوش تلقائياً (1/2)...';
    } else {
      els.lockHudText.textContent = `🎯 منتج مرصود: ${arLabel} — ثبّت الكاميرا...`;
    }
    els.lockHudSec.textContent = `فاضل ${remSec}ث`;
  } else {
    if (isLivePhoneDual && dual.stage === 'idle') {
      const shot = safeCaptureJpeg(media, 720, 0.88);
      if (shot.startsWith('data:image')) {
        dualState.frontUrl = shot;
        scEls.dock?.classList.remove('hidden');
        updateDualDockUI();
        playConfirmBeep(false);
        toast('✓ تم التقاط الوش! اقلب الموبايل على الضهر دلوقتي...');
        dual.stage = 'wait_flip';
        dual.waitUntil = now + 3000;
        state.lockStartMs = now;
      }
      return;
    }

    if (isLivePhoneDual && dual.stage === 'capture_back') {
      const shot = safeCaptureJpeg(media, 720, 0.88);
      if (shot.startsWith('data:image')) {
        dualState.backUrl = shot;
        updateDualDockUI();
        playConfirmBeep(true);
        state.lockCompleted = true;
        dual.stage = 'done';
        smartLockGate.cooldownUntil = now + 7000;
        els.lockHud.className = 'lock-hud locked';
        els.lockHudText.textContent = '✅ تم التقاط الوش والضهر! جاري عرض البطاقة المبهرة...';
        els.lockHudSec.textContent = '0.0ث';
        toast('✓ تم التقاط الوش والضهر — جاري التحليل والعرض...');
        setTimeout(() => scEls.runDualBtn?.click(), 180);
      }
      return;
    }

    state.lockCompleted = true;
    smartLockGate.cooldownUntil = now + 6500;
    els.lockHud.className = 'lock-hud locked';
    els.lockHudText.textContent = `✅ تم رصد وفحص: ${arLabel}`;
    els.lockHudSec.textContent = '0.0ث';
    playConfirmBeep(false);
    runUnifiedSmartScan(false);
  }
}

els.autoBoxChk.addEventListener('change', () => {
  if (els.autoBoxChk.checked && getActiveMedia()) startLiveTrackingLoops();
  else stopLiveTrackingLoops();
});

// ================================================================
// 5. Helpers, Settings & Camera Controls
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
  } catch { return 'icon.svg'; }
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

  if (isAutoVoiceOn() && items[0]?.voice_eg) speakEgyptian(items[0].voice_eg);
}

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
  speakEgyptian('أهلاً بيك يا هندسة! الصوت المصري شغال وجاهز للعرض.');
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
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply OK' }] }] })
    }, 9000);
    const data = await r.json();
    if (r.ok && data.candidates) lines.push(`✓ Groq شغال (${Date.now() - t0}ms)`);
    else lines.push(`✗ Groq: ${data?.error?.message?.slice(0, 110) || r.status}`);
  } catch (e) { lines.push(`✗ Groq: ${e.message}`); }

  try {
    const t1 = Date.now();
    const m = els.modelSelect.value;
    const r = await fetchWithTimeout(`${proxyUrl}/?engine=gemini&strict=1&model=${encodeURIComponent(m)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply OK' }] }] })
    }, 9000);
    const data = await r.json();
    if (r.ok && data.candidates) lines.push(`✓ Gemini شغال (${Date.now() - t1}ms)`);
    else lines.push(`✗ Gemini: ${data?.error?.message?.slice(0, 110) || r.status}`);
  } catch (e) { lines.push(`✗ Gemini: ${e.message}`); }

  box.style.color = lines.some((l) => l.startsWith('✓')) ? '#6ee7b7' : '#fca5a5';
  box.innerHTML = lines.join('<br/>');
});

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

function setStatus(text, type = '') { els.statusText.textContent = text; els.statusDot.className = `dot ${type}`; }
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
  els.scanBtn.disabled = true;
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
      els.scanBtn.disabled = false;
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
    try { stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); }
    catch {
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
  els.scanBtn.disabled = false;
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
    els.photoImg.onload = () => {
      els.emptyView.classList.add('hidden');
      els.mediaStage.classList.remove('hidden');
      els.photoImg.classList.remove('hidden');
      els.scanBtn.disabled = false;
      setStatus('صورة جاهزة', 'online');
      runUnifiedSmartScan(false);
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
// 6. AI Engine Call (Used automatically when item is not in Local DB)
// ================================================================
function safeParseAiJson(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/```json|```/gi, '').trim();
  const s = cleaned.indexOf('{');
  const e = cleaned.lastIndexOf('}');
  if (s === -1 || e === -1 || e <= s) return null;
  const slice = cleaned.slice(s, e + 1);
  try {
    return JSON.parse(slice);
  } catch {
    let out = '', inStr = false, esc = false;
    for (let i = 0; i < slice.length; i++) {
      const ch = slice[i], code = slice.charCodeAt(i);
      if (inStr) {
        if (esc) { out += ch; esc = false; }
        else if (ch === '\\') { out += ch; esc = true; }
        else if (ch === '"') { out += ch; inStr = false; }
        else if (ch === '\n') { out += '\\n'; }
        else if (ch === '\r') { out += ''; }
        else if (ch === '\t' || code < 32) { out += ' '; }
        else { out += ch; }
      } else {
        if (ch === '"') inStr = true;
        out += ch;
      }
    }
    try {
      return JSON.parse(out.replace(/,\s*([}\]])/g, '$1'));
    } catch {
      return null;
    }
  }
}

async function callDualVision(dataUrl, cancelSignal) {
  const base64 = dataUrl.split(',')[1];
  const persona = els.personaSelect.value;
  const toneRule = persona === 'witty'
    ? 'اكتب voice_eg بالعامية المصرية المرحة والودودة في جملتين.'
    : 'اكتب voice_eg بالعربية المصرية المهذبة الرسمية المناسبة للجنة الهندسة في جملتين.';

  const prompt = `أنت نظام رؤية حاسوبية ذكي وخبير تقني في مصر.
افحص الصورة بدقة وحدد العناصر الواضحة فيها (بحد أقصى 4 عناصر مرتبة من الأهم).

قواعد التمييز والدقة:
1. للموبايلات واللابتوبات والتابلت: حدد الماركة والموديل بدقة (Samsung، Apple iPhone، Xiaomi/Redmi، Honor، Oppo، Realme، Dell، HP، Lenovo...).
2. لشاشات الكمبيوتر والتلفزيون: ميّز إنها شاشة عرض (Monitor/TV) فقط وليست كمبيوتر كامل.
3. للأغراض اليومية والشخصية: فرّق بدقة بين "مفتاح بيت / شقة" و"مفتاح عربية"، وتعرّف على "محفظة"، "نظارة"، "ساعة"، "ماوس"، "كيبورد"، "سماعة"، "شاحن"، "بوردة ESP32 / Arduino".
4. قاعدة ذهبية للمواصفات (specs) — مهم جداً:
   اختر من 4 إلى 6 مفاتيح مواصفات تناسب طبيعة العنصر الحقيقية فقط! ممنوع تماماً اختراع مواصفة غير موجودة في العنصر (مثلاً: لا تكتب معالج أو بطارية أو كاميرا لمفتاح أو محفظة أو شاشة كمبيوتر أو كرسي!).
   - لو موبايل/لابتوب/تابلت: { "المعالج": "...", "الشاشة": "...", "الرام والتخزين": "...", "الكاميرا": "...", "البطارية والشحن": "...", "النظام": "..." }
   - لو شاشة كمبيوتر/تلفزيون: { "مقاس الشاشة": "...", "الدقة (Resolution)": "...", "معدل التحديث": "...", "نوع اللوحة (Panel)": "...", "المنافذ": "..." }
   - لو ماوس/كيبورد/سماعة: { "طريقة التوصيل": "...", "النوع / الحساسية": "...", "التوافق": "...", "أبرز ميزة": "..." }
   - لو مفتاح/محفظة/نظارة/غرض يومي: { "النوع": "...", "الخامة": "...", "الاستخدام": "...", "ملاحظة عملية": "..." }
   - لو بوردة/هاردوير (ESP32/Arduino): { "المتحكم": "...", "جهد التشغيل": "...", "الاتصال": "...", "الاستخدام": "..." }
   - لو شخص (human): اكتب مواصفات وصفية عامة فقط (لا تكتب أسعار).
5. لو الصورة ضلمة أو مهزوزة تماماً: أرجع نوع "unknown" واسم "تعذر التعرف على هذا العنصر".
6. ${toneRule}

أرجع JSON صحيح فقط بدون أي كلام خارجه:
{
  "items": [
    {
      "type": "product | hardware | everyday | human | unknown",
      "en_name": "Exact Brand & Model or Object Name in English",
      "ar_name": "الاسم الواضح بالعربية",
      "category": "التصنيف بالعربية",
      "confidence": 90,
      "description_ar": "وصف تفصيلي دقيق وذكي في 2 إلى 3 جمل بالعربية يناسب طبيعة العنصر.",
      "voice_eg": "ملخص صوتي بالمصري في جملتين.",
      "price_new_egp": "متوسط السعر في مصر (أو تكلفة النسخ للمفتاح، أو 'غير مطبق' للبشر)",
      "price_used_egp": "متوسط السعر مستعمل في مصر (أو '—' لو لا يوجد سوق مستعمل)",
      "specs": { "مفتاح مواصفة مناسب للعنصر": "القيمة الحقيقية" },
      "pros": ["ميزة حقيقية 1", "ميزة 2"],
      "cons": ["ملاحظة أو عيب واقعي 1"],
      "places_egypt": ["أشهر مكان بيع أو خدمة في مصر 1", "مكان 2"],
      "tip_eg": "نصيحة عملية مفيدة في مصر.",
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
  if (mode === 'direct' && apiKey) {
    routes.push({ kind: 'direct', timeout: 15000 });
  } else if (mode === 'proxy') {
    routes.push({ kind: 'proxy', timeout: 30000 });
  } else {
    routes.push({ kind: 'proxy', timeout: 30000 });
    if (apiKey) routes.push({ kind: 'direct', timeout: 15000 });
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
        lastReason = `HTTP ${res.status}: ${serverMsg ? serverMsg.slice(0, 110) : rawBody.slice(0, 90)}`;
        continue;
      }

      const json = JSON.parse(rawBody);
      const rawText = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      const parsed = safeParseAiJson(rawText);
      if (!parsed) { lastReason = 'الرد غير مكتمل'; continue; }
      if (!parsed.items?.length) { lastReason = 'لم يتم استخراج عناصر'; continue; }
      // Auto-strip irrelevant/empty specs like "لا يوجد" or "N/A"
      parsed.items.forEach((it) => {
        if (it.specs && typeof it.specs === 'object') {
          const clean = {};
          for (const [k, v] of Object.entries(it.specs)) {
            const val = String(v || '').trim();
            if (!val || /^(غير مطبق|لا يوجد|غير متوفر|لا ينطبق|n\/?a|none|null|-|—)$/i.test(val)) continue;
            clean[k] = val;
          }
          it.specs = clean;
        }
      });

      parsed.provider = json.provider || (route.kind === 'direct' ? 'gemini' : engine);
      parsed.cache_hit = Boolean(json.cache_hit);
      parsed.live_enriched = Boolean(json.live_enriched);
      return parsed;
    } catch (err) {
      if (err.message === 'CANCELLED') throw err;
      lastReason = err.message === 'TIMEOUT' ? 'انتهت مهلة الاتصال بالنت' : err.message;
    }
  }
  throw new Error(lastReason || 'تعذر الاتصال بالـ AI');
}

// ================================================================
// 7. Render Result Card, History & Export DB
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

  const srcTag = bundle.provider || (r._fromDb ? '⚡ فحص فوري' : '✨ AI');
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

  const refineBanner = (r._fromDb && !r._learned && getActiveMedia())
    ? `<button class="btn ghost small" type="button" onclick="refineWithAiAndSave()" style="width:100%;border-style:dashed;">✨ إعادة التحليل الدقيق لتفاصيل أكتر</button>`
    : '';

  els.resultBody.innerHTML = `
    ${chipsHtml}
    <button class="btn phone-dual-btn" type="button" onclick="openCurrentShowcase()" style="width:100%;padding:9px 12px;font-size:0.84rem;">🖼️ فتح شاشة العرض المبهرة (صورة واحدة للجنة)</button>
    <div class="res-hero">
      <img src="${r.official_image || bundle.snapshot}" onerror="this.onerror=null;this.src='${bundle.snapshot}';this.style.background='';" alt="${r.ar_name}" style="${r.official_image ? 'background:#ffffff;padding:3px;object-fit:contain;' : ''}" />
      <div style="flex:1;min-width:0;">
        <span class="res-badge">${r.category} • ثقة ${r.confidence || 95}% • ${srcTag}</span>
        <h3>${r.ar_name}</h3>
        <div class="res-en">${r.en_name}</div>
      </div>
    </div>

    ${refineBanner}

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
        <div class="section-title">اسأل المساعد عن هذا المنتج (صوت أو كتابة)</div>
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

els.exportDbBtn?.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state.dbItems, null, 2)], { type: 'application/json;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rover-database-${state.dbItems.length}-items.json`;
  a.click();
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
function getCurrentResultItem() { return state.currentBundle?.items?.[state.activeItemIdx] || null; }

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
      : `مفيش عيوب خطيرة مسجلة لـ ${item.ar_name} في فئته، بس تأكد من الضمان قبل الشراء.`;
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
  try { reply = await askProductFollowUpAI(item, question); }
  catch { reply = answerFromLocalDb(item, question); }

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

  const res = await fetchWithTimeout(
    `${getProxyUrl()}/?engine=${encodeURIComponent(getEngine())}&model=${encodeURIComponent(getModel())}&groq_model=${encodeURIComponent(getGroqModel())}`,
    {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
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
      const res = await fetchWithTimeout(r.url, { method: 'POST', headers: r.headers, body }, 18000);
      if (!res.ok) { console.warn('TTS HTTP', res.status); continue; }
      const data = await res.json();
      const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data || p.inline_data?.data);
      const inline = part?.inlineData || part?.inline_data;
      if (!inline?.data) continue;
      const mime = inline.mimeType || inline.mime_type || 'audio/mpeg';
      if (/pcm|l16/i.test(mime)) {
        state.currentAudioUrl = pcmToWavUrl(inline.data, mime);
      } else {
        const bin = atob(inline.data);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        state.currentAudioUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
      }
      state.currentAudio = new Audio(state.currentAudioUrl);
      state.currentAudio.onended = () => { els.speakBtn.textContent = 'استماع بالمصري'; };
      state.currentAudio.onerror = () => { els.speakBtn.textContent = 'استماع بالمصري'; };
      await state.currentAudio.play();
      return;
    } catch (e) { console.warn('TTS error:', e?.message || e); }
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

initLocalDatabase();
refreshSettingsUI();
loadSavedHistory();
initLocalVisionModel();


// ================================================================
// 10. DUAL-SIDE PHONE SCANNER (FRONT + BACK) & LUXURY SHOWCASE (v9.3)
// ================================================================
const dualState = {
  frontUrl: null,
  backUrl: null
};

const scEls = {
  toggleBtn: document.getElementById('dualPhoneToggleBtn'),
  dock: document.getElementById('dualPhoneDock'),
  closeDockBtn: document.getElementById('closeDualDockBtn'),
  frontSlot: document.getElementById('frontSlot'),
  backSlot: document.getElementById('backSlot'),
  frontPreview: document.getElementById('frontPreview'),
  backPreview: document.getElementById('backPreview'),
  capFrontBtn: document.getElementById('capFrontBtn'),
  capBackBtn: document.getElementById('capBackBtn'),
  uploadFrontInput: document.getElementById('uploadFrontInput'),
  uploadBackInput: document.getElementById('uploadBackInput'),
  runDualBtn: document.getElementById('runDualPhoneBtn'),

  modal: document.getElementById('showcaseModal'),
  closeTopBtn: document.getElementById('closeShowcaseTopBtn'),
  closeBtn: document.getElementById('closeShowcaseBtn'),
  badge: document.getElementById('scBadge'),
  title: document.getElementById('scTitle'),
  subtitle: document.getElementById('scSubtitle'),
  photosGrid: document.getElementById('scPhotosGrid'),
  pricesRow: document.getElementById('scPricesRow'),
  summary: document.getElementById('scSummary'),
  specsGrid: document.getElementById('scSpecsGrid'),
  prosCons: document.getElementById('scProsCons'),
  storesBox: document.getElementById('scStoresBox'),
  speakBtn: document.getElementById('scSpeakBtn'),
  downloadPngBtn: document.getElementById('scDownloadPngBtn')
};

function updateDualDockUI() {
  if (dualState.frontUrl) {
    scEls.frontSlot?.classList.add('ready');
    if (scEls.frontPreview) scEls.frontPreview.innerHTML = `<img src="${dualState.frontUrl}" alt="الوش" />`;
  } else {
    scEls.frontSlot?.classList.remove('ready');
    if (scEls.frontPreview) scEls.frontPreview.textContent = '1. صورة الوش (الشاشة)';
  }

  if (dualState.backUrl) {
    scEls.backSlot?.classList.add('ready');
    if (scEls.backPreview) scEls.backPreview.innerHTML = `<img src="${dualState.backUrl}" alt="الضهر" />`;
  } else {
    scEls.backSlot?.classList.remove('ready');
    if (scEls.backPreview) scEls.backPreview.textContent = '2. صورة الضهر (الكاميرات)';
  }

  if (scEls.runDualBtn) {
    scEls.runDualBtn.disabled = !(dualState.frontUrl && dualState.backUrl);
  }
}

scEls.toggleBtn?.addEventListener('click', () => {
  scEls.dock?.classList.toggle('hidden');
  updateDualDockUI();
});
scEls.closeDockBtn?.addEventListener('click', () => { scEls.dock?.classList.add('hidden'); resetAutoDualCamera(); });

function captureSideFromCamera(side) {
  const media = getActiveMedia();
  if (!media) return toast('شغّل الكاميرا (ESP32 أو كاميرا الجهاز) الأول، أو ارفع الصورة من زرار 📁');
  const shot = safeCaptureJpeg(media, 720, 0.88);
  if (!shot.startsWith('data:image')) return toast('تعذر التقاط الصورة من الكاميرا');
  if (side === 'front') {
    dualState.frontUrl = shot;
    toast('✓ تم التقاط الوش — اقلب الموبايل دلوقتي واضغط "التقاط الضهر"');
  } else {
    dualState.backUrl = shot;
    toast('✓ تم التقاط الضهر! اضغط تحليل الوش والضهر الآن');
  }
  updateDualDockUI();
}

function loadSideFromFile(e, side) {
  const f = e.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      const scale = Math.min(1, 720 / Math.max(img.width, img.height));
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', 0.88);
      if (side === 'front') dualState.frontUrl = dataUrl;
      else dualState.backUrl = dataUrl;
      updateDualDockUI();
      toast(side === 'front' ? '✓ تم تحميل صورة الوش' : '✓ تم تحميل صورة الضهر');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(f);
  e.target.value = '';
}

scEls.capFrontBtn?.addEventListener('click', () => captureSideFromCamera('front'));
scEls.capBackBtn?.addEventListener('click', () => captureSideFromCamera('back'));
scEls.uploadFrontInput?.addEventListener('change', (e) => loadSideFromFile(e, 'front'));
scEls.uploadBackInput?.addEventListener('change', (e) => loadSideFromFile(e, 'back'));

function loadImageAsync(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawContained(ctx, img, x, y, w, h) {
  const ratio = Math.min(w / img.width, h / img.height);
  const dw = img.width * ratio;
  const dh = img.height * ratio;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

// Stitch Front + Back side-by-side into ONE high-clarity composite image for AI Vision
async function stitchFrontBackImage(frontUrl, backUrl) {
  const [fImg, bImg] = await Promise.all([loadImageAsync(frontUrl), loadImageAsync(backUrl)]);
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 540;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, c.width, c.height);

  drawContained(ctx, fImg, 20, 48, 445, 472);
  drawContained(ctx, bImg, 495, 48, 445, 472);

  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 46, 449, 476);
  ctx.strokeRect(493, 46, 449, 476);

  ctx.fillStyle = '#00e5ff';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRONT SIDE (SCREEN)', 242, 32);
  ctx.fillText('BACK SIDE (CAMERAS & BRAND LOGO)', 717, 32);

  return c.toDataURL('image/jpeg', 0.88);
}

scEls.runDualBtn?.addEventListener('click', async () => {
  if (!dualState.frontUrl || !dualState.backUrl) return toast('التقط أو ارفع الوش والضهر الأول');
  if (state.isAnalyzing) return;

  state.isAnalyzing = true;
  state.activeAbort = new AbortController();
  scEls.runDualBtn.disabled = true;
  els.scanLoader.classList.remove('hidden');
  hideAlert();

  const startMs = Date.now();
  els.loaderMsg.textContent = 'جاري تحليل الوش والضهر وتحديد موديل الموبايل... (0ث)';
  clearInterval(state.loaderTick);
  state.loaderTick = setInterval(() => {
    const sec = Math.floor((Date.now() - startMs) / 1000);
    els.loaderMsg.textContent = `جاري تحليل الوش والضهر وتحديد موديل الموبايل... (${sec}ث)`;
  }, 500);

  try {
    const compositeUrl = await stitchFrontBackImage(dualState.frontUrl, dualState.backUrl);
    let items = [];
    let provTag = '📱 فحص مزدوج (وش + ضهر)';

    try {
      const aiBundle = await callDualVision(compositeUrl, state.activeAbort.signal);
      items = (aiBundle.items || []).map((aiItem) => {
        const dbMatch = matchAiItemWithCatalog(aiItem);
        if (!dbMatch) return aiItem;
        return {
          ...dbMatch,
          ...aiItem,
          price_new_egp: (aiItem.price_new_egp && aiItem.price_new_egp !== 'غير محدد') ? aiItem.price_new_egp : dbMatch.price_new_egp,
          places_egypt: aiItem.places_egypt?.length ? aiItem.places_egypt : dbMatch.places_egypt,
          tip_eg: aiItem.tip_eg || dbMatch.tip_eg,
          _matchedDb: true
        };
      });
      provTag = getCloudSourceBadge(aiBundle, items[0], true);
    } catch (aiErr) {
      if (aiErr.message === 'CANCELLED') throw aiErr;
      // Offline fallback to database.js phones
      items = findDbMatchesForClass('cell phone', 0.92);
      provTag = '📂 فحص مزدوج (وش+ضهر) • الداتا بيز';
    }

    if (!items.length) throw new Error('لم يتم التعرف على الموبايل');

    // Attach Front & Back photos onto the bundle for the Luxury Showcase Card
    const bundle = {
      items,
      snapshot: compositeUrl,
      frontPhoto: dualState.frontUrl,
      backPhoto: dualState.backUrl,
      isDualPhone: true,
      provider: provTag,
      time: new Date().toLocaleTimeString('en-US', { hour12: true }),
      id: Date.now()
    };

    if (items[0] && items[0].type !== 'unknown') {
      saveLearnedItemToDb(items[0], null, compositeUrl, 'cell phone');
    }

    state.currentBundle = bundle;
    state.activeItemIdx = 0;
    state.history.unshift(bundle);
    saveHistoryToStorage();
    renderResult(bundle, 0);
    renderHistory();

    // Immediately launch the Full-Screen Luxury Showcase Card!
    openShowcaseModal(bundle, 0);
    if (isAutoVoiceOn() && items[0]?.voice_eg) speakEgyptian(items[0].voice_eg);
  } catch (err) {
    if (err.message === 'CANCELLED') toast('تم إلغاء الفحص');
    else showAlert(err.message || 'تعذر تحليل الوش والضهر');
  } finally {
    clearInterval(state.loaderTick);
    state.isAnalyzing = false;
    state.activeAbort = null;
    els.scanLoader.classList.add('hidden');
    updateDualDockUI();
  }
});

// Open Full-Screen Luxury Showcase Modal
function openShowcaseModal(bundle, idx = 0) {
  if (!bundle || !bundle.items?.length) return;
  const r = bundle.items[idx] || bundle.items[0];
  scEls.badge.textContent = `${r.category} • ثقة ${r.confidence || 96}% • ${bundle.provider || 'ROVER VISION'}`;
  scEls.title.textContent = r.ar_name || '—';
  scEls.subtitle.textContent = r.en_name || '';

  // Front + Back OR Single Photo
  if (bundle.frontPhoto && bundle.backPhoto) {
    scEls.photosGrid.className = 'sc-photos-grid';
    scEls.photosGrid.innerHTML = `
      <div class="sc-photo-frame"><img src="${bundle.frontPhoto}" alt="الوش" /><span class="sc-photo-lbl">الوجه الأمامي (الشاشة)</span></div>
      <div class="sc-photo-frame"><img src="${bundle.backPhoto}" alt="الضهر" /><span class="sc-photo-lbl">الوجه الخلفي (الكاميرات)</span></div>`;
  } else if (r.official_image) {
    scEls.photosGrid.className = 'sc-photos-grid';
    scEls.photosGrid.innerHTML = `
      <div class="sc-photo-frame"><img src="${bundle.snapshot}" alt="${r.ar_name}" /><span class="sc-photo-lbl">لقطة الكاميرا الذكية</span></div>
      <div class="sc-photo-frame"><img src="${r.official_image}" onerror="this.closest('.sc-photo-frame').remove();document.getElementById('scPhotosGrid').className='sc-photos-grid single';" alt="${r.ar_name}" style="background:#fff;padding:6px;" /><span class="sc-photo-lbl">الصورة الرسمية للمنتج</span></div>`;
  } else {
    scEls.photosGrid.className = 'sc-photos-grid single';
    scEls.photosGrid.innerHTML = `
      <div class="sc-photo-frame"><img src="${bundle.snapshot}" alt="${r.ar_name}" /><span class="sc-photo-lbl">لقطة الكاميرا الذكية</span></div>`;
  }

  // Prices
  if (r.type !== 'human' && r.type !== 'unknown') {
    scEls.pricesRow.classList.remove('hidden');
    scEls.pricesRow.innerHTML = `
      <div class="sc-price-card"><div class="lbl">متوسط السعر جديد في مصر</div><div class="val">${r.price_new_egp || '—'}</div></div>
      <div class="sc-price-card used"><div class="lbl">متوسط السعر مستعمل</div><div class="val">${r.price_used_egp || '—'}</div></div>`;
  } else {
    scEls.pricesRow.classList.add('hidden');
  }

  scEls.summary.textContent = r.voice_eg || r.description_ar || '';

  // Specs
  scEls.specsGrid.innerHTML = Object.entries(r.specs || {})
    .slice(0, 8)
    .map(([k, v]) => `<div class="spec-item"><div class="k">${escapeHtml(k)}</div><div class="v">${escapeHtml(v)}</div></div>`)
    .join('');

  // Pros & Cons
  const prosHtml = r.pros?.length
    ? `<div><div class="section-title" style="color:#34d399;">✓ أبرز المميزات</div><ul class="bullet-list pros">${r.pros.slice(0, 3).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`
    : '';
  const consHtml = r.cons?.length
    ? `<div><div class="section-title" style="color:#fca5a5;">! ملاحظات وعيوب</div><ul class="bullet-list cons">${r.cons.slice(0, 3).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`
    : '';
  scEls.prosCons.innerHTML = prosHtml + consHtml;

  // Stores in Egypt
  const stores = buildStores(r.search_query || r.en_name, r.type);
  if (r.type !== 'human' && (r.places_egypt?.length || stores.length)) {
    scEls.storesBox.classList.remove('hidden');
    const placesLine = r.places_egypt?.length ? `<p style="font-size:0.8rem;color:#cbd5e1;margin-bottom:7px;">📍 ${escapeHtml(r.places_egypt.join(' • '))}</p>` : '';
    const linksLine = stores.length ? `<div class="stores-wrap" style="margin-top:0;">${stores.map((s) => `<a href="${s.u}" target="_blank" rel="noopener" class="store-btn">${s.n} ↗</a>`).join('')}</div>` : '';
    scEls.storesBox.innerHTML = `<div class="section-title">أماكن الشراء والمتاجر في مصر</div>${placesLine}${linksLine}`;
  } else {
    scEls.storesBox.classList.add('hidden');
  }

  scEls.modal.classList.remove('hidden');
}

window.openCurrentShowcase = function () {
  if (!state.currentBundle) return toast('افحص منتج أولاً');
  openShowcaseModal(state.currentBundle, state.activeItemIdx);
};

function closeShowcaseModal() {
  scEls.modal?.classList.add('hidden');
  resetAutoDualCamera();
  smartLockGate.cooldownUntil = Date.now() + 4500;
  smartLockGate.lastCenter = null;
  state.lockedClass = '';
  state.lockStartMs = Date.now();
  state.lockCompleted = false;
}
scEls.closeTopBtn?.addEventListener('click', closeShowcaseModal);
scEls.closeBtn?.addEventListener('click', closeShowcaseModal);
scEls.modal?.addEventListener('click', (e) => { if (e.target === scEls.modal) closeShowcaseModal(); });
scEls.speakBtn?.addEventListener('click', () => {
  const item = getCurrentResultItem();
  if (item?.voice_eg) speakEgyptian(item.voice_eg);
});

// Pure HTML5 Canvas Export: Render ENTIRE Showcase Card into ONE crisp PNG image!
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedRtlText(ctx, text, rightX, startY, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let y = startY;
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, rightX, y);
      line = words[i];
      y += lineHeight;
      count++;
      if (count >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && count < maxLines) ctx.fillText(line, rightX, y);
  return y + lineHeight;
}

scEls.downloadPngBtn?.addEventListener('click', async () => {
  const bundle = state.currentBundle;
  const r = getCurrentResultItem();
  if (!bundle || !r) return;

  toast('جاري تجهيز البطاقة كصورة واحدة PNG...');
  const W = 1200, H = 1480;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // 1. Luxury Dark Gradient Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070d1f');
  bg.addColorStop(0.5, '#0b142c');
  bg.addColorStop(1, '#060a16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer Glowing Frame
  drawRoundRect(ctx, 24, 24, W - 48, H - 48, 28);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header Banner
  drawRoundRect(ctx, 26, 26, W - 52, 160, 26);
  const hGrad = ctx.createLinearGradient(0, 0, W, 0);
  hGrad.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
  hGrad.addColorStop(1, 'rgba(0, 229, 255, 0.20)');
  ctx.fillStyle = hGrad;
  ctx.fill();

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#00e5ff';
  ctx.font = 'bold 22px Tahoma, Arial, sans-serif';
  ctx.fillText(`ROVER VISION PRO  •  ${r.category}  •  ثقة ${r.confidence || 96}%`, W - 64, 72);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Tahoma, Arial, sans-serif';
  ctx.fillText(String(r.ar_name || '').slice(0, 38), W - 64, 128);

  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 22px Consolas, monospace';
  ctx.fillText(String(r.en_name || '').slice(0, 44), 64, 164);

  // 2. Phone Photos Section (Front + Back Side by Side OR Single)
  const photoY = 212, photoH = 380;
  try {
    if (bundle.frontPhoto && bundle.backPhoto) {
      const [fImg, bImg] = await Promise.all([loadImageAsync(bundle.frontPhoto), loadImageAsync(bundle.backPhoto)]);
      const boxes = [
        { img: bImg, x: 60, lbl: 'الوجه الخلفي (الكاميرات)' },
        { img: fImg, x: 615, lbl: 'الوجه الأمامي (الشاشة)' }
      ];
      for (const bx of boxes) {
        drawRoundRect(ctx, bx.x, photoY, 525, photoH, 20);
        ctx.fillStyle = '#050a16';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawContained(ctx, bx.img, bx.x + 18, photoY + 18, 489, photoH - 64);
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
        ctx.fillText(bx.lbl, bx.x + 262, photoY + photoH - 16);
      }
    } else {
      const sImg = await loadImageAsync(bundle.snapshot);
      drawRoundRect(ctx, 60, photoY, W - 120, photoH, 20);
      ctx.fillStyle = '#050a16';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      drawContained(ctx, sImg, 90, photoY + 20, W - 180, photoH - 40);
    }
  } catch {}

  // 3. Egypt Prices Row
  const priceY = 620;
  // New price (right)
  drawRoundRect(ctx, 615, priceY, 525, 110, 18);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.direction = 'rtl'; ctx.textAlign = 'right';
  ctx.fillStyle = '#a7f3d0'; ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
  ctx.fillText('متوسط السعر جديد في مصر', 1115, priceY + 38);
  ctx.fillStyle = '#34d399'; ctx.font = 'bold 34px Tahoma, Arial, sans-serif';
  ctx.fillText(String(r.price_new_egp || '—').slice(0, 32), 1115, priceY + 86);

  // Used price (left)
  drawRoundRect(ctx, 60, priceY, 525, 110, 18);
  ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.5)';
  ctx.stroke();

  ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
  ctx.fillText('متوسط السعر مستعمل في مصر', 560, priceY + 38);
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 34px Tahoma, Arial, sans-serif';
  ctx.fillText(String(r.price_used_egp || '—').slice(0, 32), 560, priceY + 86);

  // 4. Summary Box
  const sumY = 755;
  drawRoundRect(ctx, 60, sumY, W - 120, 96, 16);
  ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '22px Tahoma, Arial, sans-serif';
  drawWrappedRtlText(ctx, r.voice_eg || r.description_ar || '', W - 86, sumY + 40, W - 172, 34, 2);

  // 5. Specs Grid (2x2)
  const specY = 878;
  ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 23px Tahoma, Arial, sans-serif';
  ctx.fillText('أبرز المواصفات الفنية', W - 64, specY);
  const specEntries = Object.entries(r.specs || {}).slice(0, 4);
  specEntries.forEach(([k, v], idx) => {
    const col = idx % 2; // 0 right, 1 left
    const row = Math.floor(idx / 2);
    const sx = col === 0 ? 615 : 60;
    const sy = specY + 18 + row * 86;
    drawRoundRect(ctx, sx, sy, 525, 74, 14);
    ctx.fillStyle = '#131d36';
    ctx.fill();
    ctx.strokeStyle = '#1e2d4d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8'; ctx.font = '18px Tahoma, Arial, sans-serif';
    ctx.fillText(String(k).slice(0, 32), sx + 505, sy + 28);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Tahoma, Arial, sans-serif';
    ctx.fillText(String(v).slice(0, 42), sx + 505, sy + 58);
  });

  // 6. Pros & Cons + Egypt Stores
  const pcY = 1095;
  drawRoundRect(ctx, 615, pcY, 525, 160, 16);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.08)'; ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)'; ctx.stroke();
  ctx.fillStyle = '#34d399'; ctx.font = 'bold 21px Tahoma, Arial, sans-serif';
  ctx.fillText('✓ المميزات', 1115, pcY + 34);
  ctx.fillStyle = '#e2e8f0'; ctx.font = '19px Tahoma, Arial, sans-serif';
  (r.pros || ['مواصفات ممتازة في فئته']).slice(0, 3).forEach((p, i) => {
    ctx.fillText('• ' + String(p).slice(0, 44), 1115, pcY + 70 + i * 32);
  });

  drawRoundRect(ctx, 60, pcY, 525, 160, 16);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.08)'; ctx.fill();
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)'; ctx.stroke();
  ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 21px Tahoma, Arial, sans-serif';
  ctx.fillText('! ملاحظات / عيوب', 560, pcY + 34);
  ctx.fillStyle = '#e2e8f0'; ctx.font = '19px Tahoma, Arial, sans-serif';
  (r.cons?.length ? r.cons : ['تأكد من الضمان المحلي عند الشراء']).slice(0, 3).forEach((co, i) => {
    ctx.fillText('• ' + String(co).slice(0, 44), 560, pcY + 70 + i * 32);
  });

  // Stores Strip
  const stY = 1280;
  drawRoundRect(ctx, 60, stY, W - 120, 86, 16);
  ctx.fillStyle = '#10192f'; ctx.fill();
  ctx.strokeStyle = '#1e2d4d'; ctx.stroke();
  ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
  ctx.fillText('متوفر في مصر لدى:', W - 86, stY + 34);
  const storeText = (r.places_egypt?.length ? r.places_egypt : ['Amazon EG', 'Noon EG', 'B.TECH', 'Dream 2000']).join('  •  ');
  ctx.fillStyle = '#f1f5f9'; ctx.font = '20px Tahoma, Arial, sans-serif';
  ctx.fillText(storeText.slice(0, 78), W - 86, stY + 68);

  // Footer Signature
  ctx.direction = 'ltr'; ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b'; ctx.font = 'bold 19px Consolas, monospace';
  ctx.fillText('ROVER VISION PRO  •  Dual-Side Smart Scanner  •  Developed by Eng:Ahmed M Hosny', W / 2, H - 56);

  const a = document.createElement('a');
  const safeName = String(r.en_name || 'product').replace(/[^a-z0-9]+/gi, '_').slice(0, 28);
  a.href = c.toDataURL('image/png');
  a.download = `RoverVision_${safeName}.png`;
  a.click();
  toast('✓ تم حفظ البطاقة كصورة PNG عالية الجودة!');
});


// =========================================================================
// SMART ALTERNATIVES & COMPARISON ENGINE v10.1 (Phones, Tablets & Laptops)
// =========================================================================
const compareCache = new Map();

function getComparableDeviceType(item) {
  if (!item || item.type === 'unknown' || item.type === 'human' || item.type === 'everyday') return null;
  const blob = `${item.category || ''} ${item.ar_name || ''} ${item.en_name || ''}`.toLowerCase();
  if (/(laptop|macbook|thinkpad|ideapad|latitude|pavilion|victus|inspiron|zenbook|vivobook|rog|tuf|omen|لابتوب|لاب توب|كمبيوتر محمول|ماك بوك)/i.test(blob)) {
    return 'laptop';
  }
  if (/(phone|iphone|galaxy|redmi|xiaomi|poco|oppo|realme|honor|vivo|infinix|tecno|pixel|oneplus|huawei|ipad|tablet|موبايل|هاتف|ايفون|آيفون|جوال|تابلت|أيباد|آيباد)/i.test(blob)) {
    return 'phone';
  }
  return null;
}

function syncCompareButtons() {
  const item = state.currentBundle?.items?.[state.activeItemIdx];
  const devType = getComparableDeviceType(item);
  const mainBtn = document.getElementById('compareAltBtn');
  if (mainBtn) {
    mainBtn.classList.toggle('hidden', !devType);
    if (devType) {
      const nextLabel = devType === 'laptop'
        ? '⚖️ بدائل ومقارنة اللابتوب في نفس السعر'
        : '⚖️ بدائل ومقارنة الموبايل في نفس السعر';
      if (mainBtn.textContent !== nextLabel) mainBtn.textContent = nextLabel;
    }
  }
  const scBtn = document.getElementById('scCompareBtn');
  if (scBtn) scBtn.classList.toggle('hidden', !devType);
}

function attachShowcaseCompareButton() {
  const scModal = document.getElementById('scModal') || document.getElementById('showcaseModal');
  if (!scModal || document.getElementById('scCompareBtn')) return;
  const actionsBar = scModal.querySelector('.sc-actions, .sc-footer, .sc-head-actions, .showcase-actions');
  if (!actionsBar) return;
  const btn = document.createElement('button');
  btn.id = 'scCompareBtn';
  btn.type = 'button';
  btn.className = 'btn-compare sc-inline hidden';
  btn.textContent = '⚖️ بدائل ومقارنة في نفس السعر';
  btn.addEventListener('click', openSmartComparisonModal);
  actionsBar.prepend(btn);
}

function renderComparisonContent(item, data) {
  const bodyEl = document.getElementById('cmpBody');
  const subEl = document.getElementById('cmpSubtitle');
  const voiceBtn = document.getElementById('cmpSpeakBtn');
  const mainName = item.en_name || item.ar_name;

  if (subEl) {
    subEl.textContent = `الجهاز المفحوص: ${item.ar_name} (${data.price_tier_ar || item.price_new_egp || 'السوق المصري'})`;
  }

  if (voiceBtn) {
    if (data.voice_summary_eg) {
      voiceBtn.classList.remove('hidden');
      voiceBtn.onclick = () => speakEgyptian(data.voice_summary_eg);
    } else {
      voiceBtn.classList.add('hidden');
    }
  }

  const alts = Array.isArray(data.alternatives) ? data.alternatives.slice(0, 3) : [];
  const rows = Array.isArray(data.comparison_rows) ? data.comparison_rows : [];
  const verdicts = Array.isArray(data.when_to_buy) ? data.when_to_buy : [];

  const altsHtml = alts.map((a) => `
    <div class="cmp-alt-card">
      <div class="cmp-alt-name">${a.name || 'بديل مقترح'}</div>
      <div class="cmp-alt-price">💰 ${a.price_egp || 'نفس الفئة السعرية'}</div>
      <div class="cmp-alt-pro">✅ <strong>أقوى ميزة:</strong> ${a.key_strength || '—'}</div>
      <div class="cmp-alt-con">⚠️ <strong>نقطة الضعف:</strong> ${a.weakness || '—'}</div>
    </div>`).join('');

  const tableHeaderCols = [mainName, ...alts.map((a) => a.name || 'بديل')];
  const tableHeadHtml = `<tr><th>وجه المقارنة</th>${tableHeaderCols.map((c, idx) => `<th class="${idx === 0 ? 'is-main' : ''}">${idx === 0 ? '📌 ' + c : c}</th>`).join('')}</tr>`;

  const tableRowsHtml = rows.map((r) => {
    const vals = [r.scanned || '—', ...(Array.isArray(r.alts) ? r.alts : [])];
    while (vals.length < tableHeaderCols.length) vals.push('—');
    return `<tr><td>${r.aspect || ''}</td>${vals.slice(0, tableHeaderCols.length).map((v, idx) => `<td class="${idx === 0 ? 'is-main' : ''}">${v}</td>`).join('')}</tr>`;
  }).join('');

  const verdictsHtml = verdicts.map((v, idx) => `
    <div class="cmp-verdict-card ${idx === 0 ? 'main-pick' : ''}">
      <div class="cmp-verdict-title">${idx === 0 ? '🏆 ' : '🎯 '}أجيب ${v.device || ''} إمتى؟</div>
      <div class="cmp-verdict-text">${v.reason || ''}</div>
    </div>`).join('');

  bodyEl.innerHTML = `
    <div>
      <h3 class="cmp-sec-title">🔥 أقوى البدائل في السوق المصري (نفس الفئة السعرية)</h3>
      <div class="cmp-alts-grid">${altsHtml}</div>
    </div>
    ${rows.length ? `
    <div>
      <h3 class="cmp-sec-title">📊 جدول المقارنة المباشرة</h3>
      <div class="cmp-table-wrap"><table class="cmp-table"><thead>${tableHeadHtml}</thead><tbody>${tableRowsHtml}</tbody></table></div>
    </div>` : ''}
    <div>
      <h3 class="cmp-sec-title">🧠 الخلاصة الذكية: أشتري ده إمتى وده إمتى؟</h3>
      <div class="cmp-verdicts">${verdictsHtml}</div>
    </div>`;
}

async function openSmartComparisonModal() {
  const item = state.currentBundle?.items?.[state.activeItemIdx];
  const devType = getComparableDeviceType(item);
  if (!item || !devType) return;

  const modal = document.getElementById('compareModal');
  const bodyEl = document.getElementById('cmpBody');
  const titleEl = document.getElementById('cmpTitle');
  const voiceBtn = document.getElementById('cmpSpeakBtn');
  if (!modal || !bodyEl) return;

  modal.classList.remove('hidden');
  voiceBtn?.classList.add('hidden');
  titleEl.textContent = devType === 'laptop'
    ? `⚖️ بدائل ومقارنة اللابتوب: ${item.ar_name}`
    : `⚖️ بدائل ومقارنة الموبايل: ${item.ar_name}`;

  const cacheKey = `${devType}::${(item.en_name || item.ar_name || '').toLowerCase().trim()}`;
  if (compareCache.has(cacheKey)) {
    renderComparisonContent(item, compareCache.get(cacheKey));
    return;
  }

  bodyEl.innerHTML = `
    <div class="cmp-loading">
      <div class="cmp-spinner"></div>
      <div>جاري تحليل أقوى 3 بدائل في السوق المصري وإعداد جدول المقارنة...</div>
    </div>`;

  const aspects = devType === 'laptop'
    ? '["السعر في مصر", "المعالج", "كارت الشاشة", "الشاشة والرام", "أفضل استخدام"]'
    : '["السعر في مصر", "المعالج والأداء", "الشاشة", "الكاميرا", "البطارية والشحن"]';

  const cmpPrompt = `أنت خبير مبيعات ومقارنات تقنية في السوق المصري.
المستخدم فحص جهاز: "${item.en_name || item.ar_name}" (${item.ar_name})
النوع: ${devType === 'laptop' ? 'لابتوب' : 'موبايل / تابلت'}
متوسط السعر في مصر: ${item.price_new_egp || 'متوسط الفئة'}

المطلوب بدقة واختصار عملي (مناسب للعرض في جدول):
1. اقترح أقوى 3 بدائل حقيقية متوفرة في السوق المصري في نفس الفئة السعرية تقريباً.
2. قارن بين الجهاز المفحوص والـ 3 بدائل في العناصر دي بالترتيب: ${aspects}.
3. اكتب ملخص واضح ومباشر "أجيب كل جهاز إمتى؟" (أول عنصر للجهاز المفحوص ثم الـ 3 بدائل).
4. اكتب ملخص صوتي مصري طبيعي في جملتين (voice_summary_eg) يلخص قرار الشراء.

أرجع JSON صحيح فقط بدون أي كلام خارجه:
{
  "price_tier_ar": "الفئة السعرية بالجنيه المصري",
  "alternatives": [
    { "name": "اسم البديل 1", "price_egp": "السعر بالجنيه", "key_strength": "أقوى ميزة باختصار", "weakness": "نقطة الضعف باختصار" },
    { "name": "اسم البديل 2", "price_egp": "السعر بالجنيه", "key_strength": "أقوى ميزة", "weakness": "نقطة الضعف" },
    { "name": "اسم البديل 3", "price_egp": "السعر بالجنيه", "key_strength": "أقوى ميزة", "weakness": "نقطة الضعف" }
  ],
  "comparison_rows": [
    { "aspect": "وجه المقارنة", "scanned": "قيمة الجهاز المفحوص", "alts": ["قيمة بديل 1", "قيمة بديل 2", "قيمة بديل 3"] }
  ],
  "when_to_buy": [
    { "device": "${item.en_name || item.ar_name}", "reason": "هاته لو أنت عايز..." },
    { "device": "اسم البديل 1", "reason": "هاته لو الأولوية عندك..." },
    { "device": "اسم البديل 2", "reason": "هاته لو..." },
    { "device": "اسم البديل 3", "reason": "هاته لو..." }
  ],
  "voice_summary_eg": "ملخص صوتي بالمصري في جملتين عن قرار الشراء."
}`;

  const proxyUrl = getProxyUrl();
  const apiKey = getApiKey();
  const payload = JSON.stringify({
    contents: [{ parts: [{ text: cmpPrompt }] }],
    generationConfig: { temperature: 0.25 }
  });

  const endpoints = [];
  if (proxyUrl) endpoints.push({ url: `${proxyUrl}/?engine=auto&nocache=1`, headers: { 'Content-Type': 'application/json' } });
  if (apiKey) endpoints.push({ url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey } });

  let parsed = null;
  for (const ep of endpoints) {
    try {
      const res = await fetchWithTimeout(ep.url, { method: 'POST', headers: ep.headers, body: payload }, 18000);
      if (!res.ok) continue;
      const json = await res.json();
      const rawText = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      parsed = safeParseAiJson(rawText);
      if (parsed?.alternatives?.length) break;
    } catch {}
  }

  if (!parsed?.alternatives?.length) {
    bodyEl.innerHTML = `<div class="cmp-loading" style="color:#fca5a5;">تعذر تحميل المقارنة حالياً — تأكد من الاتصال بالإنترنت وحاول مرة أخرى.</div>`;
    return;
  }

  compareCache.set(cacheKey, parsed);
  renderComparisonContent(item, parsed);
}

(function initCompareFeature() {
  attachShowcaseCompareButton();
  document.getElementById('compareAltBtn')?.addEventListener('click', openSmartComparisonModal);
  document.getElementById('cmpCloseBtn')?.addEventListener('click', () => {
    document.getElementById('compareModal')?.classList.add('hidden');
  });
  document.getElementById('compareModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'compareModal') e.currentTarget.classList.add('hidden');
  });

  // Auto-sync compare button visibility whenever result UI updates
  const resultPanel = document.getElementById('speakBtn')?.closest('section, .card, .panel, main') || document.body;
  let _cmpRaf = 0;
  const obs = new MutationObserver(() => {
    if (_cmpRaf) return;
    _cmpRaf = requestAnimationFrame(() => { _cmpRaf = 0; syncCompareButtons(); });
  });
  obs.observe(resultPanel, { childList: true, subtree: true });
  syncCompareButtons();
})();


// =========================================================================
// GOOGLE LENS VISUAL MATCHES & LOOKALIKE MODELS VIEWER (v10.4 LENS-MATCH)
// =========================================================================
const lookalikeLookupCache = new Map();
let _lastLookalikeSig = '';

function ensureLookalikeBoxEl() {
  let box = document.getElementById('lookalikeBox');
  if (box) return box;
  const anchor = document.getElementById('compareAltBtn') || document.getElementById('speakBtn');
  const parent = anchor?.closest('section, .card, .panel') || anchor?.parentElement;
  if (!parent) return null;
  box = document.createElement('div');
  box.id = 'lookalikeBox';
  box.className = 'lookalike-box hidden';
  const btnRow = anchor.parentElement;
  if (btnRow && btnRow.parentElement) {
    btnRow.insertAdjacentElement('afterend', box);
  } else {
    parent.appendChild(box);
  }
  return box;
}

function renderLookalikeModelsBox() {
  const box = ensureLookalikeBoxEl();
  if (!box) return;
  const item = state.currentBundle?.items?.[state.activeItemIdx];
  if (!item || item.type === 'unknown' || item.type === 'human') {
    if (!box.classList.contains('hidden')) box.classList.add('hidden');
    _lastLookalikeSig = '';
    return;
  }

  const aiLookalikes = Array.isArray(item.lookalike_models) ? item.lookalike_models : [];
  const lensRaw = Array.isArray(item.lens_matches) ? item.lens_matches : [];
  const sig = `${item.en_name || item.ar_name}::${aiLookalikes.length}::${lensRaw.length}`;
  if (sig === _lastLookalikeSig) return;
  _lastLookalikeSig = sig;

  if (!aiLookalikes.length && !lensRaw.length) {
    box.classList.add('hidden');
    return;
  }

  const mainLower = String(item.en_name || item.ar_name || '').toLowerCase();
  const chips = [];
  const seen = new Set();

  for (const m of aiLookalikes) {
    const name = String(m?.name || m || '').trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key) || key === mainLower) continue;
    seen.add(key);
    chips.push({ name, note: m?.reason_ar || 'شكل وتصميم متطابق — اضغط لعرض المواصفات والسعر في مصر' });
  }

  // Fallback: extract distinct candidate titles from Google Lens if AI didn't list enough lookalikes
  if (chips.length < 3 && lensRaw.length) {
    for (const lm of lensRaw) {
      const cleanTitle = String(lm.title || '').split(/[|\-–—:]/)[0].trim().slice(0, 48);
      const key = cleanTitle.toLowerCase();
      if (!cleanTitle || seen.has(key) || key === mainLower) continue;
      seen.add(key);
      chips.push({ name: cleanTitle, note: lm.source ? `مرصود عبر Google Lens (${lm.source})` : 'مطابقة بصرية عبر Google Lens' });
      if (chips.length >= 4) break;
    }
  }

  if (!chips.length) {
    box.classList.add('hidden');
    return;
  }

  box.innerHTML = `
    <div class="lookalike-head">
      <span>🔍 أشكال متطابقة ومطابقات بصرية محتملة (اضغط لعرض سعره ومواصفاته)</span>
      ${item.lens_verified ? '<span class="lookalike-badge">🟢 Google Lens Verified</span>' : ''}
    </div>
    <div class="lookalike-chips"></div>
  `;

  const wrap = box.querySelector('.lookalike-chips');
  chips.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lookalike-chip';
    btn.innerHTML = `<strong>📱 ${c.name}</strong><small>${c.note}</small>`;
    btn.addEventListener('click', () => openLookalikeModelDetails(c.name));
    wrap.appendChild(btn);
  });

  box.classList.remove('hidden');
}

async function openLookalikeModelDetails(modelName) {
  const modal = document.getElementById('compareModal');
  const bodyEl = document.getElementById('cmpBody');
  const titleEl = document.getElementById('cmpTitle');
  const subEl = document.getElementById('cmpSubtitle');
  const voiceBtn = document.getElementById('cmpSpeakBtn');
  if (!modal || !bodyEl) return;

  modal.classList.remove('hidden');
  voiceBtn?.classList.add('hidden');
  titleEl.textContent = `🔍 تفاصيل الموديل المتطابق: ${modelName}`;
  if (subEl) subEl.textContent = 'سحب حي للمواصفات الرسمية والأسعار الحالية في السوق المصري';

  const renderModel = (d) => {
    if (voiceBtn) {
      if (d.voice_eg) {
        voiceBtn.classList.remove('hidden');
        voiceBtn.onclick = () => speakEgyptian(d.voice_eg);
      } else {
        voiceBtn.classList.add('hidden');
      }
    }
    const specsEntries = Object.entries(d.specs || {});
    const specsHtml = specsEntries.map(([k, v]) => `
      <div class="lookalike-spec-card">
        <div class="lookalike-spec-k">${k}</div>
        <div class="lookalike-spec-v">${v}</div>
      </div>`).join('') || '<div class="lookalike-spec-card">لم تتوفر مواصفات تفصيلية حالياً.</div>';

    const prosHtml = (d.pros || []).map((p) => `<li>✅ ${p}</li>`).join('');
    const consHtml = (d.cons || []).map((c) => `<li>⚠️ ${c}</li>`).join('');
    const placesHtml = (d.places_egypt || []).join(' • ');

    bodyEl.innerHTML = `
      <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:#0f172a;border:1px solid #1e2d4d;border-radius:14px;padding:14px;">
        ${d.official_image ? `<img src="${d.official_image}" alt="${d.en_name}" style="width:96px;height:96px;object-fit:contain;background:#fff;border-radius:12px;padding:6px;" />` : ''}
        <div style="flex:1;min-width:220px;">
          <div style="font-size:1.15rem;font-weight:900;color:#fff;">${d.ar_name || modelName}</div>
          <div style="font-size:0.84rem;color:#94a3b8;margin:4px 0 8px;">${d.summary_ar || ''}</div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;">
            <span style="background:rgba(16,185,129,0.16);color:#34d399;border:1px solid rgba(16,185,129,0.4);padding:5px 10px;border-radius:8px;font-weight:800;font-size:0.85rem;">💰 جديد في مصر: ${d.price_new_egp || '—'}</span>
            <span style="background:rgba(56,189,248,0.14);color:#38bdf8;border:1px solid rgba(56,189,248,0.35);padding:5px 10px;border-radius:8px;font-weight:700;font-size:0.85rem;">♻️ مستعمل: ${d.price_used_egp || '—'}</span>
          </div>
        </div>
      </div>
      <div>
        <h3 class="cmp-sec-title">⚙️ المواصفات الرسمية</h3>
        <div class="lookalike-lookup-grid">${specsHtml}</div>
      </div>
      ${(prosHtml || consHtml) ? `
      <div class="cmp-verdicts">
        ${prosHtml ? `<div class="cmp-verdict-card main-pick"><div class="cmp-verdict-title">أبرز المميزات</div><ul style="margin:0;padding-right:18px;color:#e2e8f0;font-size:0.84rem;line-height:1.6;">${prosHtml}</ul></div>` : ''}
        ${consHtml ? `<div class="cmp-verdict-card"><div class="cmp-verdict-title">ملاحظات / عيوب</div><ul style="margin:0;padding-right:18px;color:#fca5a5;font-size:0.84rem;line-height:1.6;">${consHtml}</ul></div>` : ''}
      </div>` : ''}
      ${placesHtml ? `<div style="color:#94a3b8;font-size:0.84rem;">🏬 <strong style="color:#fff;">أماكن البيع في مصر:</strong> ${placesHtml}</div>` : ''}
    `;
  };

  const key = modelName.toLowerCase().trim();
  if (lookalikeLookupCache.has(key)) {
    renderModel(lookalikeLookupCache.get(key));
    return;
  }

  bodyEl.innerHTML = `
    <div class="cmp-loading">
      <div class="cmp-spinner"></div>
      <div>جاري سحب المواصفات الرسمية والأسعار الحية في مصر لـ ${modelName}...</div>
    </div>`;

  try {
    const proxyUrl = getProxyUrl();
    const res = await fetchWithTimeout(`${proxyUrl}/?lookup=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_name: modelName })
    }, 18000);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (!json?.item) throw new Error('Empty lookup');
    lookalikeLookupCache.set(key, json.item);
    renderModel(json.item);
  } catch (e) {
    bodyEl.innerHTML = `<div class="cmp-loading" style="color:#fca5a5;">تعذر سحب تفاصيل ${modelName} حالياً — تأكد من رفع Worker v4.2 والإنترنت وحاول تاني.</div>`;
  }
}

(function initLookalikeViewer() {
  let _laRaf = 0;
  const host = document.getElementById('speakBtn')?.closest('section, .card, .panel') || document.body;
  const obs = new MutationObserver(() => {
    if (_laRaf) return;
    _laRaf = requestAnimationFrame(() => { _laRaf = 0; renderLookalikeModelsBox(); });
  });
  obs.observe(host, { childList: true, subtree: true });
  renderLookalikeModelsBox();
})();
