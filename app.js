// =======================================================
// ROVER VISION OS v3.0 — Smart Lock-On + Egyptian Voice AI
// =======================================================

const LOCK_DURATION_MS = 2200; // Must hold steady for 2.2 seconds before deep analysis
const DETECT_INTERVAL_MS = 160; // Calm ~6 FPS detection to eliminate flicker & CPU heat

const state = {
  model: null,
  activeSource: 'webcam',
  mode: 'STANDBY', // STANDBY | SCANNING | LOCKING | ANALYZING | REPORT
  voiceEnabled: true,
  ignorePeople: true,
  autoLockOn: true,
  confidenceThreshold: 0.65,
  streamObj: null,
  loopTimer: null,

  // Lock-on stability tracker
  lockTargetClass: null,
  lockStartTime: 0,
  lockLastSeenTime: 0,
  lockBestPred: null,
  cooldownUntil: 0,

  // Reports & History
  currentReport: null,
  reportLog: [],
  audioCtx: null,
  voices: []
};

const els = {
  modelDot: document.getElementById('modelDot'),
  modelStatusText: document.getElementById('modelStatusText'),
  scannerStateVal: document.getElementById('scannerStateVal'),
  totalLoggedCount: document.getElementById('totalLoggedCount'),

  settingsBtn: document.getElementById('settingsBtn'),
  aiKeyDot: document.getElementById('aiKeyDot'),
  voiceToggleBtn: document.getElementById('voiceToggleBtn'),
  voiceIconWrap: document.getElementById('voiceIconWrap'),
  scanlineToggleBtn: document.getElementById('scanlineToggleBtn'),
  scannerLine: document.getElementById('scannerLine'),
  fullscreenBtn: document.getElementById('fullscreenBtn'),

  tabBtns: document.querySelectorAll('.tab-btn'),
  webcamControls: document.getElementById('webcamControls'),
  rpiControls: document.getElementById('rpiControls'),
  imageControls: document.getElementById('imageControls'),

  startWebcamBtn: document.getElementById('startWebcamBtn'),
  stopWebcamBtn: document.getElementById('stopWebcamBtn'),
  rpiUrlInput: document.getElementById('rpiUrlInput'),
  connectRpiBtn: document.getElementById('connectRpiBtn'),
  disconnectRpiBtn: document.getElementById('disconnectRpiBtn'),
  imageUploadInput: document.getElementById('imageUploadInput'),

  emptyStage: document.getElementById('emptyStage'),
  stageAlert: document.getElementById('stageAlert'),
  mediaWrapper: document.getElementById('mediaWrapper'),
  webcamVideo: document.getElementById('webcamVideo'),
  rpiStreamImg: document.getElementById('rpiStreamImg'),
  testImageEl: document.getElementById('testImageEl'),
  overlayCanvas: document.getElementById('overlayCanvas'),

  lockBanner: document.getElementById('lockBanner'),
  lockDot: document.getElementById('lockDot'),
  lockBannerText: document.getElementById('lockBannerText'),
  lockPctText: document.getElementById('lockPctText'),
  lockProgressFill: document.getElementById('lockProgressFill'),
  analyzingOverlay: document.getElementById('analyzingOverlay'),

  ignorePeopleChk: document.getElementById('ignorePeopleChk'),
  autoScanChk: document.getElementById('autoScanChk'),
  confidenceSlider: document.getElementById('confidenceSlider'),
  confidenceVal: document.getElementById('confidenceVal'),
  forceScanBtn: document.getElementById('forceScanBtn'),

  inspectorBody: document.getElementById('inspectorBody'),
  openFullReportBtn: document.getElementById('openFullReportBtn'),

  exportCsvBtn: document.getElementById('exportCsvBtn'),
  clearLogBtn: document.getElementById('clearLogBtn'),
  logTableBody: document.getElementById('logTableBody'),

  productReportModal: document.getElementById('productReportModal'),
  dossierBadge: document.getElementById('dossierBadge'),
  dossierModelTitle: document.getElementById('dossierModelTitle'),
  dossierBody: document.getElementById('dossierBody'),
  replayVoiceBtn: document.getElementById('replayVoiceBtn'),
  voiceBtnText: document.getElementById('voiceBtnText'),
  resumeScanBtn: document.getElementById('resumeScanBtn'),

  aiSettingsModal: document.getElementById('aiSettingsModal'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  aiModelSelect: document.getElementById('aiModelSelect'),
  proxyUrlInput: document.getElementById('proxyUrlInput'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  copyMagicLinkBtn: document.getElementById('copyMagicLinkBtn'),
  clearKeyBtn: document.getElementById('clearKeyBtn'),
  toast: document.getElementById('toast')
};

const ctx = els.overlayCanvas.getContext('2d');

const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
const ICON_EXT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;

// =======================================================
// 1. Magic Cross-Device Key Auto-Import (#k=...)
// =======================================================
function checkMagicLinkImport() {
  try {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#setup=')) return;
    const decoded = JSON.parse(atob(decodeURIComponent(hash.slice(7))));
    if (decoded.k) localStorage.setItem('rover_gemini_key', decoded.k);
    if (decoded.m) localStorage.setItem('rover_gemini_model', decoded.m);
    if (decoded.p) localStorage.setItem('rover_proxy_url', decoded.p);
    // Clean URL immediately so key doesn't stay visible in address bar
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setTimeout(() => showToast('تم تفعيل مفتاح الذكاء الاصطناعي تلقائياً على هذا الجهاز!'), 600);
  } catch (e) {
    console.warn('Magic link decode failed:', e);
  }
}

// =======================================================
// 2. Egyptian Arabic Voice Engine (Web Speech API)
// =======================================================
function initVoices() {
  if (!('speechSynthesis' in window)) return;
  const load = () => { state.voices = window.speechSynthesis.getVoices(); };
  load();
  window.speechSynthesis.onvoiceschanged = load;
}

function getBestArabicVoice() {
  const list = state.voices.length ? state.voices : (window.speechSynthesis?.getVoices() || []);
  // Priority 1: Egyptian Arabic (Edge Salma / Shakir or Android ar-EG)
  let v = list.find((x) => x.lang.toLowerCase().replace('_', '-') === 'ar-eg');
  if (v) return v;
  // Priority 2: Any voice mentioning Egypt
  v = list.find((x) => /egypt/i.test(x.name));
  if (v) return v;
  // Priority 3: Any Arabic voice (Google Arabic / Saudi)
  return list.find((x) => x.lang.toLowerCase().startsWith('ar')) || null;
}

function speakEgyptianArabic(text) {
  if (!state.voiceEnabled || !text || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = getBestArabicVoice();
    if (voice) utter.voice = voice;
    utter.lang = voice ? voice.lang : 'ar-EG';
    utter.rate = 1.02;
    utter.pitch = 1.0;

    utter.onstart = () => {
      els.replayVoiceBtn.classList.add('speaking');
      els.voiceBtnText.textContent = 'جاري التحدث...';
    };
    utter.onend = utter.onerror = () => {
      els.replayVoiceBtn.classList.remove('speaking');
      els.voiceBtnText.textContent = 'استماع بالمصري';
    };
    window.speechSynthesis.speak(utter);
  } catch (e) {
    console.warn('Speech failed:', e);
  }
}

function stopVoice() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  els.replayVoiceBtn.classList.remove('speaking');
  els.voiceBtnText.textContent = 'استماع بالمصري';
}

// =======================================================
// 3. Init Model & Startup
// =======================================================
async function boot() {
  checkMagicLinkImport();
  initVoices();
  refreshSettingsUi();

  try {
    els.modelDot.className = 'status-dot loading';
    els.modelStatusText.textContent = 'Loading Vision Net...';
    await tf.ready();
    state.model = await cocoSsd.load({ base: 'mobilenet_v2' }); // Higher accuracy than lite
    els.modelDot.className = 'status-dot ready';
    els.modelStatusText.textContent = 'Vision Net Ready';
    showToast('النظام جاهز — اضغط Start Camera وثبّت الكاميرا على أي جهاز');
  } catch (err) {
    console.error(err);
    els.modelDot.className = 'status-dot error';
    els.modelStatusText.textContent = 'Load Error';
    showStageAlert('تعذر تحميل موديل الرؤية. تأكد من الإنترنت وأعد التحميل.');
  }
}

function setMode(newMode) {
  state.mode = newMode;
  els.scannerStateVal.textContent = newMode;
}

// =======================================================
// 4. Camera / RPi / Image Controls
// =======================================================
els.tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    stopAllSources();
    els.tabBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.activeSource = btn.dataset.source;
    els.webcamControls.classList.toggle('hidden', state.activeSource !== 'webcam');
    els.rpiControls.classList.toggle('hidden', state.activeSource !== 'rpi');
    els.imageControls.classList.toggle('hidden', state.activeSource !== 'image');
    hideStageAlert();
  });
});

function stopAllSources() {
  clearTimeout(state.loopTimer);
  stopVoice();
  resetLockState();
  setMode('STANDBY');

  if (state.streamObj) {
    state.streamObj.getTracks().forEach((t) => t.stop());
    state.streamObj = null;
  }
  els.webcamVideo.srcObject = null;
  els.webcamVideo.classList.add('hidden');
  els.rpiStreamImg.src = '';
  els.rpiStreamImg.classList.add('hidden');
  els.testImageEl.src = '';
  els.testImageEl.classList.add('hidden');

  els.mediaWrapper.classList.add('hidden');
  els.emptyStage.classList.remove('hidden');
  els.lockBanner.classList.add('hidden');
  els.analyzingOverlay.classList.add('hidden');

  els.startWebcamBtn.classList.remove('hidden');
  els.stopWebcamBtn.classList.add('hidden');
  els.connectRpiBtn.classList.remove('hidden');
  els.disconnectRpiBtn.classList.add('hidden');
  els.forceScanBtn.disabled = true;
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);
}

els.startWebcamBtn.addEventListener('click', async () => {
  if (!state.model) return showToast('انتظر ثواني حتى يكتمل تحميل الموديل...');
  hideStageAlert();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    state.streamObj = stream;
    els.webcamVideo.srcObject = stream;
    await els.webcamVideo.play();

    els.emptyStage.classList.add('hidden');
    els.mediaWrapper.classList.remove('hidden');
    els.webcamVideo.classList.remove('hidden');
    els.lockBanner.classList.remove('hidden');
    els.startWebcamBtn.classList.add('hidden');
    els.stopWebcamBtn.classList.remove('hidden');
    els.forceScanBtn.disabled = false;

    setMode('SCANNING');
    updateLockBanner('وجّه الكاميرا نحو أي جهاز وثبّت ثانيتين...', 0, false);
    scheduleNextTick();
  } catch (err) {
    console.error(err);
    showStageAlert('تعذر فتح الكاميرا — تأكد من إعطاء صلاحية الكاميرا للمتصفح.');
  }
});

els.stopWebcamBtn.addEventListener('click', stopAllSources);

els.connectRpiBtn.addEventListener('click', () => {
  if (!state.model) return showToast('انتظر تحميل الموديل أولاً...');
  const url = els.rpiUrlInput.value.trim();
  if (!url) return showToast('أدخل رابط بث الراسبيري باي');
  hideStageAlert();

  els.emptyStage.classList.add('hidden');
  els.mediaWrapper.classList.remove('hidden');
  els.rpiStreamImg.classList.remove('hidden');
  els.rpiStreamImg.crossOrigin = 'anonymous';
  els.rpiStreamImg.src = url;

  els.rpiStreamImg.onload = () => {
    els.lockBanner.classList.remove('hidden');
    els.connectRpiBtn.classList.add('hidden');
    els.disconnectRpiBtn.classList.remove('hidden');
    els.forceScanBtn.disabled = false;
    if (state.mode === 'STANDBY') {
      setMode('SCANNING');
      updateLockBanner('تم الاتصال بكاميرا العربية — في انتظار هدف...', 0, false);
      scheduleNextTick();
    }
  };
  els.rpiStreamImg.onerror = () => {
    stopAllSources();
    showStageAlert('فشل الاتصال بالراسبيري باي! تأكد إن البث شغال ومفتوح CORS.');
  };
});

els.disconnectRpiBtn.addEventListener('click', stopAllSources);

els.imageUploadInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file || !state.model) return;
  stopAllSources();
  hideStageAlert();

  const reader = new FileReader();
  reader.onload = (evt) => {
    els.testImageEl.src = evt.target.result;
    els.testImageEl.onload = async () => {
      els.emptyStage.classList.add('hidden');
      els.mediaWrapper.classList.remove('hidden');
      els.testImageEl.classList.remove('hidden');
      els.forceScanBtn.disabled = false;
      // Immediately run deep analysis on uploaded image
      await triggerDeepAnalysis(els.testImageEl, null);
    };
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

// =======================================================
// 5. Calm Smart Lock-On Detection Engine
// =======================================================
function getActiveSourceEl() {
  if (state.activeSource === 'webcam' && els.webcamVideo.readyState >= 2) return els.webcamVideo;
  if (state.activeSource === 'rpi' && els.rpiStreamImg.complete && els.rpiStreamImg.naturalWidth > 0) return els.rpiStreamImg;
  if (state.activeSource === 'image' && els.testImageEl.naturalWidth > 0) return els.testImageEl;
  return null;
}

function resetLockState() {
  state.lockTargetClass = null;
  state.lockStartTime = 0;
  state.lockLastSeenTime = 0;
  state.lockBestPred = null;
}

function scheduleNextTick() {
  clearTimeout(state.loopTimer);
  if (state.mode === 'SCANNING' || state.mode === 'LOCKING') {
    state.loopTimer = setTimeout(detectionTick, DETECT_INTERVAL_MS);
  }
}

async function detectionTick() {
  if (state.mode !== 'SCANNING' && state.mode !== 'LOCKING') return;

  const sourceEl = getActiveSourceEl();
  if (!sourceEl) return scheduleNextTick();

  const srcW = sourceEl.videoWidth || sourceEl.naturalWidth;
  const srcH = sourceEl.videoHeight || sourceEl.naturalHeight;
  if (!srcW || !srcH) return scheduleNextTick();

  if (els.overlayCanvas.width !== srcW || els.overlayCanvas.height !== srcH) {
    els.overlayCanvas.width = srcW;
    els.overlayCanvas.height = srcH;
  }

  try {
    const now = Date.now();
    const raw = await state.model.detect(sourceEl);
    const filtered = raw
      .filter((p) => p.score >= state.confidenceThreshold)
      .filter((p) => !(state.ignorePeople && p.class === 'person'))
      .sort((a, b) => b.score - a.score);

    // Wait out cooldown after closing a report
    if (now < state.cooldownUntil) {
      drawLockHud(filtered, 0);
      const secLeft = Math.ceil((state.cooldownUntil - now) / 1000);
      updateLockBanner(`وجّه الكاميرا للمنتج الجديد... (${secLeft}ث)`, 0, false);
      return scheduleNextTick();
    }

    if (filtered.length > 0 && state.autoLockOn) {
      const top = filtered[0];

      if (state.lockTargetClass === top.class) {
        state.lockLastSeenTime = now;
        state.lockBestPred = top;
        const elapsed = now - state.lockStartTime;
        const pct = Math.min(100, Math.round((elapsed / LOCK_DURATION_MS) * 100));

        setMode('LOCKING');
        drawLockHud(filtered, pct);
        updateLockBanner(`ثبّت الكاميرا على (${top.class.toUpperCase()})... جاري التركيز`, pct, true);

        if (elapsed >= LOCK_DURATION_MS) {
          playLockTone();
          await triggerDeepAnalysis(sourceEl, top);
          return; // Pause loop until user clicks "فحص منتج آخر"
        }
      } else {
        // New candidate target spotted — start steady timer
        state.lockTargetClass = top.class;
        state.lockStartTime = now;
        state.lockLastSeenTime = now;
        state.lockBestPred = top;
        setMode('LOCKING');
        drawLockHud(filtered, 8);
        updateLockBanner(`تم رصد (${top.class.toUpperCase()}) — ثبّت الكاميرا لحظة...`, 8, true);
      }
    } else {
      // Allow 450ms grace period for slight hand shake before resetting
      if (state.lockTargetClass && now - state.lockLastSeenTime < 450) {
        const pct = Math.min(99, Math.round(((now - state.lockStartTime) / LOCK_DURATION_MS) * 100));
        drawLockHud([], pct);
      } else {
        resetLockState();
        setMode('SCANNING');
        drawLockHud(filtered, 0);
        updateLockBanner(
          state.autoLockOn
            ? 'وجّه الكاميرا بهدوء نحو جهاز (موبايل، لاب، ماوس) وثبّت ثانيتين...'
            : 'الوضع اليدوي مفعل — اضغط "فحص فوري الآن" لتحليل أي منتج',
          0,
          false
        );
      }
    }
  } catch (err) {
    console.error('Tick error:', err);
    if (err.name === 'SecurityError') {
      stopAllSources();
      showStageAlert('خطأ CORS من الراسبيري باي.');
      return;
    }
  }

  scheduleNextTick();
}

function updateLockBanner(text, pct, isLocking) {
  els.lockBannerText.textContent = text;
  els.lockPctText.textContent = pct > 0 ? `${pct}%` : '';
  els.lockProgressFill.style.width = `${pct}%`;
  els.lockDot.classList.toggle('locking', isLocking);
}

function drawLockHud(predictions, lockPct) {
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);

  predictions.forEach((pred, idx) => {
    const [x, y, w, h] = pred.bbox;
    const isTarget = idx === 0 && lockPct > 0;
    const color = isTarget ? (lockPct > 75 ? '#10b981' : '#f59e0b') : '#00f0ff';
    const corner = Math.min(28, w * 0.25, h * 0.25);

    ctx.fillStyle = isTarget ? 'rgba(245, 158, 11, 0.08)' : 'rgba(0, 240, 255, 0.05)';
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y + corner); ctx.lineTo(x, y); ctx.lineTo(x + corner, y);
    ctx.moveTo(x + w - corner, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + corner);
    ctx.moveTo(x, y + h - corner); ctx.lineTo(x, y + h); ctx.lineTo(x + corner, y + h);
    ctx.moveTo(x + w - corner, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - corner);
    ctx.stroke();

    // Circular Target Lock Progress Ring at center of primary object
    if (isTarget) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const radius = Math.min(44, Math.max(24, Math.min(w, h) * 0.2));
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * lockPct) / 100);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4.5;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px "JetBrains Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${lockPct}%`, cx, cy + 5);
      ctx.textAlign = 'start';
    }

    const label = `${pred.class.toUpperCase()}  ${Math.round(pred.score * 100)}%`;
    ctx.font = 'bold 13px "JetBrains Mono", sans-serif';
    const tw = ctx.measureText(label).width;
    const ly = y > 30 ? y - 28 : y + 6;
    ctx.fillStyle = 'rgba(4, 7, 15, 0.9)';
    ctx.fillRect(x, ly, tw + 16, 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, ly, tw + 16, 24);
    ctx.fillStyle = color;
    ctx.fillText(label, x + 8, ly + 16);
  });
}

// =======================================================
// 6. Deep AI Product Analysis (Full Frame + Egyptian Report)
// =======================================================
els.forceScanBtn.addEventListener('click', async () => {
  const sourceEl = getActiveSourceEl();
  if (!sourceEl) return showToast('شغّل الكاميرا أو ارفع صورة أولاً');
  playLockTone();
  await triggerDeepAnalysis(sourceEl, state.lockBestPred);
});

async function triggerDeepAnalysis(sourceEl, hintPred) {
  clearTimeout(state.loopTimer);
  setMode('ANALYZING');
  els.analyzingOverlay.classList.remove('hidden');

  // Speak short Egyptian Arabic status cue
  speakEgyptianArabic('تمام، ثبّت الهدف... جاري فحص الجهاز وتجهيز التقرير الكامل.');

  // Capture crisp full frame so AI sees logos, ports, and entire device accurately
  const snapshotUrl = captureSnapshot(sourceEl, 820);
  const apiKey = (localStorage.getItem('rover_gemini_key') || '').trim();
  const proxyUrl = (localStorage.getItem('rover_proxy_url') || '').trim();

  let report = null;

  if (apiKey || proxyUrl) {
    try {
      report = await callGeminiVision(snapshotUrl, hintPred?.class || null, apiKey, proxyUrl);
      report.isAiVerified = true;
    } catch (err) {
      console.error('Gemini Vision Failed:', err);
      showToast('تعذر الاتصال بـ Gemini — تم عرض التقرير المحلي');
      report = getLocalFallbackReport(hintPred?.class || 'device');
    }
  } else {
    // Small realistic delay if using offline fallback
    await new Promise((r) => setTimeout(r, 700));
    report = getLocalFallbackReport(hintPred?.class || 'device');
  }

  report.id = Date.now();
  report.snapshot = snapshotUrl;
  report.timestamp = new Date().toLocaleTimeString('en-US', { hour12: true });

  els.analyzingOverlay.classList.add('hidden');
  state.currentReport = report;
  state.reportLog.unshift(report);
  els.totalLoggedCount.textContent = state.reportLog.length;

  renderSidebarSummary(report);
  renderArchiveTable();
  openProductDossier(report);
}

async function callGeminiVision(dataUrl, hintClass, apiKey, proxyUrl) {
  const base64Data = dataUrl.split(',')[1];
  const preferredModel = localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash';
  const modelsToTry = [...new Set([preferredModel, 'gemini-2.5-flash', 'gemini-flash-latest'])];

  const prompt = `You are an expert Egyptian tech & hardware specialist for a university smart-rover showcase.
Analyze the main product/electronic device held or centered in this image${hintClass ? ` (initial detector hint: "${hintClass}")` : ''}.
Identify the exact brand and model if visible (or the closest accurate series/type if logos are partially hidden — be honest and don't hallucinate an impossible model).

Return ONLY valid JSON with this exact schema:
{
  "brand_and_model": "Exact Brand & Model in English",
  "ar_name": "الاسم التجاري والنوع بالعربية",
  "category": "Short English category (e.g. Smartphone, Gaming Laptop, Wireless Mouse)",
  "description_ar": "وصف تقني واضح في جملتين بالعربية يشمل اللون أو الحالة الظاهرة في الصورة.",
  "voice_summary_eg": "ملخص طبيعي ولطيف بالعامية المصرية المحترمة (3 جمل كحد أقصى) كأنك مهندس بتشرح للدكاترة: اسم الجهاز، أهم ميزة فيه، متوسط سعره في مصر بالجنيه، وأشهر مكان يشتريه منه.",
  "prices_egp": {
    "new_range": "Realistic current new price range in Egypt (e.g. 22,000 – 26,000 EGP)",
    "used_range": "Realistic used price range in Egypt (e.g. 15,000 – 18,000 EGP)",
    "price_tier": "الفئة السعرية (اقتصادية / متوسطة / فئة عليا)"
  },
  "variants_and_types": [
    "نوع أو نسخة 1 متوفرة من الجهاز في السوق (مثلاً السعات أو الإصدارات)",
    "نوع أو نسخة 2",
    "نوع أو نسخة 3"
  ],
  "specs": {
    "المعالج / التقنية": "القيمة",
    "الشاشة / الأبعاد": "القيمة",
    "الذاكرة / البطارية": "القيمة",
    "الاتصال والمنافذ": "القيمة",
    "الاستخدام الأساسي": "القيمة",
    "بلد المنشأ / الشركة": "القيمة"
  },
  "physical_places_egypt": [
    "أشهر مكان بيع فعلي في مصر 1 (مثلاً مول البستان أو شارع عبد العزيز)",
    "أشهر سلسلة متاجر 2 (مثلاً فروع B.TECH أو Sigma أو Tradeline)",
    "مكان 3"
  ],
  "search_query": "Clean short English search query for Egyptian online stores"
}`;

  const payload = {
    contents: [{
      parts: [
        { text: prompt },
        { inline_data: { mime_type: 'image/jpeg', data: base64Data } }
      ]
    }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2
    }
  };

  let lastErr = null;
  for (const model of modelsToTry) {
    try {
      const url = proxyUrl
        ? `${proxyUrl.replace(/\/$/, '')}?model=${encodeURIComponent(model)}`
        : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const headers = { 'Content-Type': 'application/json' };
      if (!proxyUrl && apiKey) headers['x-goog-api-key'] = apiKey;

      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!res.ok) {
        const txt = await res.text();
        lastErr = new Error(`${model} (${res.status}): ${txt.slice(0, 120)}`);
        continue;
      }
      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = rawText.replace(/```json|```/gi, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

// =======================================================
// 7. Render Full Product Dossier + Sidebar + Archive
// =======================================================
function openProductDossier(r) {
  setMode('REPORT');
  els.dossierBadge.textContent = r.isAiVerified ? 'AI VERIFIED PRODUCT DOSSIER' : 'LOCAL SPEC DOSSIER';
  els.dossierModelTitle.textContent = r.brand_and_model;

  const stores = buildEgyptStoreLinks(r.search_query || r.brand_and_model);
  const specsHtml = Object.entries(r.specs || {})
    .map(([k, v]) => `<div class="spec-box"><div class="k ar-text">${k}</div><div class="v ar-text">${v}</div></div>`)
    .join('');
  const variantsHtml = (r.variants_and_types || [])
    .map((v) => `<li class="ar-text">${v}</li>`)
    .join('');
  const placesHtml = (r.physical_places_egypt || [])
    .map((p) => `<li class="ar-text">${p}</li>`)
    .join('');
  const storesHtml = stores
    .map((s) => `<a href="${s.url}" target="_blank" rel="noopener" class="store-link-btn"><span>${s.name}</span>${ICON_EXT}</a>`)
    .join('');

  els.dossierBody.innerHTML = `
    <div class="dossier-top-grid">
      <div class="dossier-photo-box">
        <img src="${r.snapshot}" alt="${r.brand_and_model}" />
        <span class="photo-tag">${r.category}</span>
      </div>

      <div class="dossier-overview">
        <div>
          <span class="spec-badge">${r.category}</span>
          <h3 class="ar-text" style="font-size:1.25rem; color:var(--cyan); margin-top:2px;">${r.ar_name}</h3>
          <p class="ar-text" style="font-size:0.88rem; color:#cbd5e1; margin-top:6px;">${r.description_ar}</p>
        </div>

        <div class="voice-quote-box">
          <div class="voice-quote-head ar-text">
            <span>الملخص الصوتي باللهجة المصرية</span>
            <span class="mono">AR-EG VOICE</span>
          </div>
          <p class="ar-text">${r.voice_summary_eg}</p>
        </div>

        <div class="price-cards-row">
          <div class="price-card highlight">
            <div class="lbl">متوسط السعر جديد في مصر</div>
            <div class="val mono">${r.prices_egp?.new_range || '—'}</div>
          </div>
          <div class="price-card">
            <div class="lbl">متوسط السعر مستعمل</div>
            <div class="val mono">${r.prices_egp?.used_range || '—'}</div>
          </div>
          <div class="price-card neutral">
            <div class="lbl">الفئة السعرية</div>
            <div class="val ar-text">${r.prices_egp?.price_tier || '—'}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="dossier-sections-grid">
      <div class="d-section">
        <h3 class="ar-text"><span>المواصفات التقنية الكاملة</span><span class="mono">SPECS</span></h3>
        <div class="specs-grid">${specsHtml}</div>
      </div>

      <div class="d-section">
        <h3 class="ar-text"><span>الأنواع والإصدارات المتاحة في السوق</span><span class="mono">VARIANTS</span></h3>
        <ul class="bullet-list">${variantsHtml}</ul>
      </div>
    </div>

    <div class="d-section">
      <h3 class="ar-text"><span>أماكن البيع والشراء في مصر (محلات + أونلاين)</span><span class="mono">WHERE TO BUY IN EGYPT</span></h3>
      <ul class="bullet-list" style="margin-bottom:12px;">${placesHtml}</ul>
      <div class="store-links-grid">${storesHtml}</div>
    </div>
  `;

  els.productReportModal.classList.remove('hidden');
  speakEgyptianArabic(r.voice_summary_eg);
}

function renderSidebarSummary(r) {
  els.openFullReportBtn.classList.remove('hidden');
  els.inspectorBody.innerHTML = `
    <div class="mini-hero">
      <img src="${r.snapshot}" alt="${r.brand_and_model}" />
      <div>
        <span class="spec-badge">${r.category}</span>
        <h3>${r.brand_and_model}</h3>
        <div class="ar-name">${r.ar_name}</div>
      </div>
    </div>

    <div class="price-card highlight" style="margin-bottom:12px;">
      <div class="lbl">متوسط السعر في مصر (جديد)</div>
      <div class="val mono">${r.prices_egp?.new_range || '—'}</div>
    </div>

    <div class="voice-quote-box" style="margin-bottom:12px;">
      <p class="ar-text" style="font-size:0.84rem;">${r.voice_summary_eg}</p>
    </div>

    <button class="btn primary" style="width:100%;" onclick="reopenReport('${r.id}')">
      <span class="ar-inline">فتح اللوحة الكاملة (الأنواع + أماكن البيع)</span>
    </button>
  `;
}

function renderArchiveTable() {
  if (state.reportLog.length === 0) {
    els.logTableBody.innerHTML = `<tr class="empty-row"><td colspan="6">لم يتم فحص أي منتج حتى الآن.</td></tr>`;
    return;
  }
  els.logTableBody.innerHTML = state.reportLog
    .map(
      (r) => `
      <tr>
        <td><img src="${r.snapshot}" class="log-thumb" alt="${r.brand_and_model}" /></td>
        <td>
          <strong>${r.brand_and_model}</strong><br />
          <span class="ar-inline" style="font-size:0.78rem; color:var(--cyan)">${r.ar_name}</span>
        </td>
        <td><span class="spec-badge">${r.category}</span></td>
        <td class="mono emerald"><strong>${r.prices_egp?.new_range || '—'}</strong></td>
        <td class="mono" style="color:var(--text-muted)">${r.timestamp}</td>
        <td><button class="btn ghost small" onclick="reopenReport('${r.id}')">Open Dossier</button></td>
      </tr>
    `
    )
    .join('');
}

window.reopenReport = function (id) {
  const item = state.reportLog.find((x) => String(x.id) === String(id));
  if (item) {
    state.currentReport = item;
    openProductDossier(item);
  }
};

els.openFullReportBtn.addEventListener('click', () => {
  if (state.currentReport) openProductDossier(state.currentReport);
});

els.replayVoiceBtn.addEventListener('click', () => {
  if (window.speechSynthesis?.speaking) {
    stopVoice();
  } else if (state.currentReport) {
    speakEgyptianArabic(state.currentReport.voice_summary_eg);
  }
});

els.resumeScanBtn.addEventListener('click', () => {
  stopVoice();
  els.productReportModal.classList.add('hidden');
  resetLockState();
  state.cooldownUntil = Date.now() + 3000; // 3 seconds to move camera to next item

  if (state.activeSource === 'webcam' || state.activeSource === 'rpi') {
    setMode('SCANNING');
    scheduleNextTick();
  } else {
    setMode('STANDBY');
  }
});

// =======================================================
// 8. Settings & Cross-Device Magic Link
// =======================================================
function refreshSettingsUi() {
  const key = localStorage.getItem('rover_gemini_key') || '';
  const model = localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash';
  const proxy = localStorage.getItem('rover_proxy_url') || '';
  els.apiKeyInput.value = key;
  els.aiModelSelect.value = model;
  els.proxyUrlInput.value = proxy;
  els.aiKeyDot.classList.toggle('configured', Boolean(key || proxy));
}

els.settingsBtn.addEventListener('click', () => {
  refreshSettingsUi();
  els.aiSettingsModal.classList.remove('hidden');
});
els.closeSettingsBtn.addEventListener('click', () => els.aiSettingsModal.classList.add('hidden'));
els.aiSettingsModal.addEventListener('click', (e) => {
  if (e.target === els.aiSettingsModal) els.aiSettingsModal.classList.add('hidden');
});

els.saveSettingsBtn.addEventListener('click', () => {
  const key = els.apiKeyInput.value.trim();
  const model = els.aiModelSelect.value;
  const proxy = els.proxyUrlInput.value.trim();
  if (key) localStorage.setItem('rover_gemini_key', key);
  else localStorage.removeItem('rover_gemini_key');
  if (proxy) localStorage.setItem('rover_proxy_url', proxy);
  else localStorage.removeItem('rover_proxy_url');
  localStorage.setItem('rover_gemini_model', model);
  refreshSettingsUi();
  els.aiSettingsModal.classList.add('hidden');
  showToast('تم حفظ الإعدادات بنجاح');
});

els.copyMagicLinkBtn.addEventListener('click', async () => {
  const key = els.apiKeyInput.value.trim() || localStorage.getItem('rover_gemini_key') || '';
  const model = els.aiModelSelect.value || 'gemini-2.5-flash';
  const proxy = els.proxyUrlInput.value.trim() || localStorage.getItem('rover_proxy_url') || '';
  if (!key && !proxy) return showToast('أدخل المفتاح أولاً ثم اضغط نسخ الرابط');

  const payload = btoa(JSON.stringify({ k: key, m: model, p: proxy }));
  const baseUrl = window.location.origin + window.location.pathname;
  const magicUrl = `${baseUrl}#setup=${encodeURIComponent(payload)}`;
  try {
    await navigator.clipboard.writeText(magicUrl);
    showToast('تم نسخ رابط التشغيل السريع! افتحه على أي موبايل أو لاب وسيتفعل تلقائياً');
  } catch {
    prompt('انسخ الرابط ده وافتحه على الجهاز التاني:', magicUrl);
  }
});

els.clearKeyBtn.addEventListener('click', () => {
  localStorage.removeItem('rover_gemini_key');
  localStorage.removeItem('rover_proxy_url');
  refreshSettingsUi();
  showToast('تم مسح الإعدادات');
});

// =======================================================
// 9. Controls & Helpers
// =======================================================
els.ignorePeopleChk.addEventListener('change', (e) => { state.ignorePeople = e.target.checked; });
els.autoScanChk.addEventListener('change', (e) => { state.autoLockOn = e.target.checked; resetLockState(); });
els.confidenceSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  state.confidenceThreshold = val / 100;
  els.confidenceVal.textContent = `${val}%`;
});

els.voiceToggleBtn.addEventListener('click', () => {
  state.voiceEnabled = !state.voiceEnabled;
  els.voiceToggleBtn.classList.toggle('active', state.voiceEnabled);
  els.voiceIconWrap.innerHTML = state.voiceEnabled ? ICON_SOUND_ON : ICON_SOUND_OFF;
  if (!state.voiceEnabled) stopVoice();
});

els.scanlineToggleBtn.addEventListener('click', () => {
  const hidden = els.scannerLine.classList.toggle('hidden');
  els.scanlineToggleBtn.classList.toggle('active', !hidden);
});

els.fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
});

els.clearLogBtn.addEventListener('click', () => {
  state.reportLog = [];
  els.totalLoggedCount.textContent = '0';
  renderArchiveTable();
  showToast('تم مسح الأرشيف');
});

els.exportCsvBtn.addEventListener('click', () => {
  if (!state.reportLog.length) return showToast('الأرشيف فارغ');
  const headers = ['Brand & Model', 'Arabic Name', 'Category', 'New Price (EGP)', 'Used Price (EGP)', 'Timestamp'];
  const lines = state.reportLog.map((r) =>
    [r.brand_and_model, r.ar_name, r.category, r.prices_egp?.new_range || '', r.prices_egp?.used_range || '', r.timestamp]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  const blob = new Blob(['\uFEFF' + [headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rover-products-report-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
});

function captureSnapshot(sourceEl, maxDim = 820) {
  const sw = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
  const sh = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale);
  c.height = Math.round(sh * scale);
  c.getContext('2d').drawImage(sourceEl, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}

function playLockTone() {
  try {
    if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, state.audioCtx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.06, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + 0.18);
  } catch {}
}

function showStageAlert(msg) { els.stageAlert.textContent = msg; els.stageAlert.classList.remove('hidden'); }
function hideStageAlert() { els.stageAlert.classList.add('hidden'); }
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3200);
}

boot();
