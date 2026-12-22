// ==========================================
// ROVER VISION OS v2.0 — Core Engine
// ==========================================

const state = {
  model: null,
  activeSource: 'webcam',
  isRunning: false,
  isFrozen: false,
  soundEnabled: true,
  confidenceThreshold: 0.55,
  currentPredictions: [],
  selectedClass: null,
  pinnedClass: null,
  latestCropDataUrl: null,
  detectionLog: [],
  lastLoggedMap: new Map(),
  streamObj: null,
  rafId: null,
  frameCount: 0,
  lastFpsTime: performance.now(),
  audioCtx: null,
  aiScanning: false
};

const els = {
  modelDot: document.getElementById('modelDot'),
  modelStatusText: document.getElementById('modelStatusText'),
  fpsValue: document.getElementById('fpsValue'),
  inFrameCount: document.getElementById('inFrameCount'),
  totalLoggedCount: document.getElementById('totalLoggedCount'),

  settingsBtn: document.getElementById('settingsBtn'),
  aiKeyDot: document.getElementById('aiKeyDot'),
  soundToggleBtn: document.getElementById('soundToggleBtn'),
  soundIconWrap: document.getElementById('soundIconWrap'),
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
  liveBadge: document.getElementById('liveBadge'),
  liveBadgeText: document.getElementById('liveBadgeText'),
  mediaWrapper: document.getElementById('mediaWrapper'),
  webcamVideo: document.getElementById('webcamVideo'),
  rpiStreamImg: document.getElementById('rpiStreamImg'),
  testImageEl: document.getElementById('testImageEl'),
  overlayCanvas: document.getElementById('overlayCanvas'),

  confidenceSlider: document.getElementById('confidenceSlider'),
  confidenceVal: document.getElementById('confidenceVal'),
  freezeBtn: document.getElementById('freezeBtn'),
  manualSnapBtn: document.getElementById('manualSnapBtn'),

  detectedChips: document.getElementById('detectedChips'),
  inspectorBody: document.getElementById('inspectorBody'),
  unpinBtn: document.getElementById('unpinBtn'),
  aiAnalyzeBtn: document.getElementById('aiAnalyzeBtn'),
  aiBtnLabel: document.getElementById('aiBtnLabel'),
  aiKeyBadge: document.getElementById('aiKeyBadge'),

  logSearchInput: document.getElementById('logSearchInput'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  clearLogBtn: document.getElementById('clearLogBtn'),
  logTableBody: document.getElementById('logTableBody'),

  aiSettingsModal: document.getElementById('aiSettingsModal'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  aiModelSelect: document.getElementById('aiModelSelect'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  clearKeyBtn: document.getElementById('clearKeyBtn'),
  toast: document.getElementById('toast')
};

const ctx = els.overlayCanvas.getContext('2d');

const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
const ICON_EXT_LINK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
const ICON_TAG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`;
const ICON_SPARK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3Z"/></svg>`;

// ==========================================
// 1. Initialize TensorFlow.js & COCO-SSD
// ==========================================
async function initModel() {
  refreshApiKeyUi();
  try {
    els.modelDot.className = 'status-dot loading';
    els.modelStatusText.textContent = 'Loading AI Model...';
    await tf.ready();
    state.model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    els.modelDot.className = 'status-dot ready';
    els.modelStatusText.textContent = 'AI Vision Ready';
    showToast('نظام الرؤية الذكي جاهز للعمل — اضغط Start Camera');
  } catch (err) {
    console.error('Model Load Error:', err);
    els.modelDot.className = 'status-dot error';
    els.modelStatusText.textContent = 'Model Load Failed';
    showStageAlert('تعذر تحميل موديل COCO-SSD. تأكد من الاتصال بالإنترنت أو أعد تحميل الصفحة (Ctrl+Shift+R).');
  }
}

// ==========================================
// 2. Source Switching & Controls
// ==========================================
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
  state.isRunning = false;
  state.isFrozen = false;
  if (state.rafId) cancelAnimationFrame(state.rafId);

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
  els.liveBadge.classList.add('hidden');

  els.startWebcamBtn.classList.remove('hidden');
  els.stopWebcamBtn.classList.add('hidden');
  els.connectRpiBtn.classList.remove('hidden');
  els.disconnectRpiBtn.classList.add('hidden');

  els.freezeBtn.disabled = true;
  els.manualSnapBtn.disabled = true;
  els.fpsValue.textContent = '0';
  els.inFrameCount.textContent = '0';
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
    els.liveBadge.classList.remove('hidden');
    els.liveBadgeText.textContent = 'LIVE WEBCAM';

    els.startWebcamBtn.classList.add('hidden');
    els.stopWebcamBtn.classList.remove('hidden');
    els.freezeBtn.disabled = false;
    els.manualSnapBtn.disabled = false;
    els.aiAnalyzeBtn.disabled = false;

    state.isRunning = true;
    detectLoop();
  } catch (err) {
    console.error(err);
    showStageAlert('تعذر فتح الكاميرا. تأكد من السماح للمتصفح بالوصول إلى الكاميرا (Camera Permission).');
  }
});

els.stopWebcamBtn.addEventListener('click', stopAllSources);

els.connectRpiBtn.addEventListener('click', () => {
  if (!state.model) return showToast('انتظر حتى يكتمل تحميل الموديل...');
  const url = els.rpiUrlInput.value.trim();
  if (!url) return showToast('اكتب رابط بث الراسبيري باي أولاً');

  hideStageAlert();
  els.emptyStage.classList.add('hidden');
  els.mediaWrapper.classList.remove('hidden');
  els.rpiStreamImg.classList.remove('hidden');
  els.rpiStreamImg.crossOrigin = 'anonymous';
  els.rpiStreamImg.src = url;

  els.rpiStreamImg.onload = () => {
    els.liveBadge.classList.remove('hidden');
    els.liveBadgeText.textContent = 'RASPBERRY PI FEED';
    els.connectRpiBtn.classList.add('hidden');
    els.disconnectRpiBtn.classList.remove('hidden');
    els.freezeBtn.disabled = false;
    els.manualSnapBtn.disabled = false;
    els.aiAnalyzeBtn.disabled = false;

    if (!state.isRunning) {
      state.isRunning = true;
      detectLoop();
      showToast('تم الاتصال ببث كاميرا العربية بنجاح');
    }
  };

  els.rpiStreamImg.onerror = () => {
    stopAllSources();
    showStageAlert('فشل الاتصال ببث الراسبيري باي! تأكد إن pi_stream.py شغال وإن الرابط صحيح (أو استخدم Cloudflare Quick Tunnel لو فاتح الموقع عبر HTTPS).');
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
      els.liveBadge.classList.remove('hidden');
      els.liveBadgeText.textContent = 'STATIC IMAGE SCAN';
      els.manualSnapBtn.disabled = false;
      els.aiAnalyzeBtn.disabled = false;
      await runSingleDetection(els.testImageEl, els.testImageEl.naturalWidth, els.testImageEl.naturalHeight);
    };
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

// ==========================================
// 3. Real-Time Detection Loop
// ==========================================
function getActiveSourceElement() {
  if (state.activeSource === 'webcam' && els.webcamVideo.readyState >= 2) return els.webcamVideo;
  if (state.activeSource === 'rpi' && els.rpiStreamImg.complete && els.rpiStreamImg.naturalWidth > 0) return els.rpiStreamImg;
  if (state.activeSource === 'image' && els.testImageEl.naturalWidth > 0) return els.testImageEl;
  return null;
}

async function detectLoop() {
  if (!state.isRunning) return;

  if (!state.isFrozen) {
    const sourceEl = getActiveSourceElement();
    if (sourceEl) {
      const srcW = sourceEl.videoWidth || sourceEl.naturalWidth;
      const srcH = sourceEl.videoHeight || sourceEl.naturalHeight;
      if (srcW > 0 && srcH > 0) {
        await runSingleDetection(sourceEl, srcW, srcH);
        updateFPS();
      }
    }
  }
  state.rafId = requestAnimationFrame(detectLoop);
}

async function runSingleDetection(sourceEl, srcW, srcH) {
  try {
    if (els.overlayCanvas.width !== srcW || els.overlayCanvas.height !== srcH) {
      els.overlayCanvas.width = srcW;
      els.overlayCanvas.height = srcH;
    }

    const rawPredictions = await state.model.detect(sourceEl);
    const filtered = rawPredictions
      .filter((p) => p.score >= state.confidenceThreshold)
      .sort((a, b) => b.score - a.score);

    state.currentPredictions = filtered;
    els.inFrameCount.textContent = filtered.length;

    drawHudBoxes(filtered);
    updateDetectedChips(filtered);

    if (filtered.length > 0 && !state.aiScanning) {
      filtered.forEach((pred) => maybeLogDetection(pred, sourceEl));

      let targetPred = filtered[0];
      if (state.pinnedClass) {
        const found = filtered.find((p) => p.class === state.pinnedClass);
        if (found) targetPred = found;
      }

      if (!state.pinnedClass || state.selectedClass !== targetPred.class) {
        const snap = captureCropSnapshot(sourceEl, targetPred.bbox, 320);
        state.latestCropDataUrl = snap;
        renderInspector(targetPred.class, targetPred.score, snap);
      } else {
        updateLiveConfidence(targetPred.score);
      }
    }
  } catch (err) {
    console.error('Detection Error:', err);
    if (err.name === 'SecurityError') {
      stopAllSources();
      showStageAlert('خطأ CORS (Tainted Canvas): كود الراسبيري باي يجب أن يرسل هيدر Access-Control-Allow-Origin: *');
    }
  }
}

// ==========================================
// 4. Clean Vector HUD Bounding Boxes
// ==========================================
function drawHudBoxes(predictions) {
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);

  predictions.forEach((pred, idx) => {
    const [x, y, w, h] = pred.bbox;
    const isPrimary = (state.pinnedClass && pred.class === state.pinnedClass) || (!state.pinnedClass && idx === 0);
    const color = isPrimary ? '#00f0ff' : '#10b981';
    const conf = Math.round(pred.score * 100);
    const cornerLen = Math.min(24, w * 0.25, h * 0.25);

    ctx.fillStyle = isPrimary ? 'rgba(0, 240, 255, 0.08)' : 'rgba(16, 185, 129, 0.06)';
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = isPrimary ? 'rgba(0, 240, 255, 0.32)' : 'rgba(16, 185, 129, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y + cornerLen); ctx.lineTo(x, y); ctx.lineTo(x + cornerLen, y);
    ctx.moveTo(x + w - cornerLen, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cornerLen);
    ctx.moveTo(x, y + h - cornerLen); ctx.lineTo(x, y + h); ctx.lineTo(x + cornerLen, y + h);
    ctx.moveTo(x + w - cornerLen, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cornerLen);
    ctx.stroke();

    const labelText = `${pred.class.toUpperCase()}  ${conf}%`;
    ctx.font = 'bold 13px "JetBrains Mono", sans-serif';
    const textW = ctx.measureText(labelText).width;
    const labelH = 25;
    const labelY = y > labelH + 6 ? y - labelH - 4 : y + 4;

    ctx.fillStyle = 'rgba(4, 7, 15, 0.9)';
    ctx.fillRect(x, labelY, textW + 18, labelH);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, labelY, textW + 18, labelH);

    ctx.fillStyle = color;
    ctx.fillText(labelText, x + 9, labelY + 17);
  });
}

// ==========================================
// 5. Inspector Panel (Local + AI Verified)
// ==========================================
function updateDetectedChips(predictions) {
  if (predictions.length === 0) {
    els.detectedChips.innerHTML = '<span class="chip-placeholder">Scanning frame... No targets above threshold</span>';
    return;
  }

  els.detectedChips.innerHTML = predictions
    .map((p) => {
      const info = getObjectDetails(p.class);
      const isActive = state.selectedClass === p.class;
      return `
        <button class="obj-chip ${isActive ? 'active' : ''}" onclick="pinObject('${p.class}', ${p.score})">
          ${getSvgIcon(info.iconKey)}
          <span>${p.class}</span>
          <strong class="mono">${Math.round(p.score * 100)}%</strong>
        </button>
      `;
    })
    .join('');
}

window.pinObject = function (className, score, customSnap = null) {
  state.pinnedClass = className;
  els.unpinBtn.classList.remove('hidden');
  renderInspector(className, score, customSnap || state.latestCropDataUrl);
};

els.unpinBtn.addEventListener('click', () => {
  state.pinnedClass = null;
  els.unpinBtn.classList.add('hidden');
  showToast('تم تفعيل التتبع التلقائي');
});

function renderInspector(className, score, snapshotUrl = null, aiData = null) {
  state.selectedClass = className;
  const info = getObjectDetails(className);
  const pct = Math.round(score * 100);
  els.aiAnalyzeBtn.disabled = false;

  const enName = aiData?.brand_and_model || info.enName;
  const arName = aiData?.ar_name || info.arName;
  const category = aiData?.category || info.category;
  const description = aiData?.description_ar || info.description;
  const priceRange = aiData?.estimated_price_egp || info.priceRange;
  const specsObj = aiData?.specs || info.specs;
  const searchQuery = aiData?.search_query || info.searchQuery;
  const storesList = buildEgyptStoreLinks(searchQuery);

  const specsHtml = Object.entries(specsObj)
    .map(([k, v]) => `
      <div class="spec-box">
        <div class="k">${k}</div>
        <div class="v">${v}</div>
      </div>
    `)
    .join('');

  const compsArr = aiData?.stores_egypt?.length ? aiData.stores_egypt : info.components;
  const compsTitle = aiData?.stores_egypt?.length ? 'Recommended Stores in Egypt' : 'Key Hardware / Components';
  const compsHtml = compsArr.map((c) => `<span class="comp-tag">${c}</span>`).join('');

  const storesHtml = storesList.length
    ? `<div class="store-links">
        ${storesList.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" class="store-link"><span>${s.name}</span>${ICON_EXT_LINK}</a>`).join('')}
       </div>`
    : '';

  const aiBanner = aiData
    ? `<div class="ai-verified-banner">
         <span style="display:flex;align-items:center;gap:6px;">${ICON_SPARK} AI Deep Scan — Exact Model Identified</span>
         <span class="mono">LIVE</span>
       </div>`
    : '';

  els.inspectorBody.innerHTML = `
    ${aiBanner}
    <div class="spec-hero">
      <div class="spec-thumb">
        ${snapshotUrl ? `<img src="${snapshotUrl}" alt="${enName}" />` : getSvgIcon(info.iconKey)}
      </div>
      <div class="spec-titles">
        <span class="spec-badge">${category}</span>
        <h3>${enName}</h3>
        <div class="ar-name">${arName}</div>
      </div>
    </div>

    <div class="confidence-bar-wrap">
      <div class="confidence-head">
        <span>Detection Confidence</span>
        <strong class="mono accent" id="liveConfText">${pct}%</strong>
      </div>
      <div class="confidence-track">
        <div class="confidence-fill" id="liveConfBar" style="width: ${pct}%"></div>
      </div>
    </div>

    <div class="market-box">
      <div class="market-top">
        <span class="market-label">${ICON_TAG} Est. Egypt Price</span>
        <span class="market-price">${priceRange}</span>
      </div>
      ${storesHtml}
    </div>

    <div class="spec-desc ar-text">${description}</div>

    <div class="specs-grid">${specsHtml}</div>

    <div class="components-box">
      <h4>${compsTitle}</h4>
      <div class="tags-wrap">${compsHtml}</div>
    </div>
  `;
}

function updateLiveConfidence(score) {
  const pct = Math.round(score * 100);
  const txt = document.getElementById('liveConfText');
  const bar = document.getElementById('liveConfBar');
  if (txt) txt.textContent = `${pct}%`;
  if (bar) bar.style.width = `${pct}%`;
}

// ==========================================
// 6. Real Gemini Vision AI Deep Scan
// ==========================================
function refreshApiKeyUi() {
  const savedKey = localStorage.getItem('rover_gemini_key') || '';
  const savedModel = localStorage.getItem('rover_gemini_model') || 'gemini-flash-latest';
  els.apiKeyInput.value = savedKey;
  els.aiModelSelect.value = savedModel;
  els.aiKeyDot.classList.toggle('configured', Boolean(savedKey));
  els.aiKeyBadge.textContent = savedKey ? 'Ready' : 'Setup Key';
}

els.settingsBtn.addEventListener('click', () => {
  refreshApiKeyUi();
  els.aiSettingsModal.classList.remove('hidden');
});
els.closeSettingsBtn.addEventListener('click', () => els.aiSettingsModal.classList.add('hidden'));
els.aiSettingsModal.addEventListener('click', (e) => {
  if (e.target === els.aiSettingsModal) els.aiSettingsModal.classList.add('hidden');
});

els.saveSettingsBtn.addEventListener('click', () => {
  const key = els.apiKeyInput.value.trim();
  const model = els.aiModelSelect.value;
  if (!key) return showToast('أدخل مفتاح API أولاً');
  localStorage.setItem('rover_gemini_key', key);
  localStorage.setItem('rover_gemini_model', model);
  refreshApiKeyUi();
  els.aiSettingsModal.classList.add('hidden');
  showToast('تم حفظ إعدادات الذكاء الاصطناعي بنجاح');
});

els.clearKeyBtn.addEventListener('click', () => {
  localStorage.removeItem('rover_gemini_key');
  refreshApiKeyUi();
  showToast('تم حذف المفتاح من المتصفح');
});

els.aiAnalyzeBtn.addEventListener('click', async () => {
  const apiKey = localStorage.getItem('rover_gemini_key');
  if (!apiKey) {
    els.aiSettingsModal.classList.remove('hidden');
    showToast('أضف مفتاح Gemini API المجاني أولاً لتحديد الموديل والسعر');
    return;
  }

  const sourceEl = getActiveSourceElement();
  if (!sourceEl && !state.latestCropDataUrl) {
    return showToast('شغّل الكاميرا أو ارفع صورة أولاً');
  }

  state.aiScanning = true;
  els.aiAnalyzeBtn.disabled = true;
  els.aiBtnLabel.textContent = 'Analyzing Model & EGP Price...';

  try {
    let imageDataUrl = state.latestCropDataUrl;
    if (sourceEl) {
      const activePred = state.currentPredictions.find((p) => p.class === state.selectedClass) || state.currentPredictions[0];
      imageDataUrl = activePred
        ? captureCropSnapshot(sourceEl, activePred.bbox, 640)
        : captureFullFrameSnapshot(sourceEl, 640);
    }

    const base64Data = imageDataUrl.split(',')[1];
    const model = localStorage.getItem('rover_gemini_model') || 'gemini-flash-latest';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const prompt = `You are a computer vision hardware expert in Egypt. Analyze the main electronic device or object in this image.
Return ONLY valid raw JSON (no markdown fences) with this exact structure:
{
  "brand_and_model": "Exact brand and model if identifiable, otherwise specific type",
  "ar_name": "Arabic name of the device/model",
  "category": "Short English category",
  "description_ar": "2-sentence technical description in clear Arabic mentioning visible details",
  "estimated_price_egp": "Realistic price range in Egypt in EGP (e.g. 24,000 – 28,000 EGP)",
  "search_query": "Best short English search query for Egyptian online stores",
  "specs": {
    "Key Spec 1": "Value",
    "Key Spec 2": "Value",
    "Key Spec 3": "Value",
    "Key Spec 4": "Value"
  },
  "stores_egypt": ["Amazon Egypt", "Noon Egypt", "B.TECH", "Sigma Computer"]
}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: 'image/jpeg', data: base64Data } }
          ]
        }]
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API ${res.status}: ${errText.slice(0, 140)}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);

    // Pin the view so live camera doesn't immediately overwrite the AI result
    state.pinnedClass = state.selectedClass || 'ai-target';
    els.unpinBtn.classList.remove('hidden');
    renderInspector(state.selectedClass || 'device', 0.99, imageDataUrl, parsed);
    showToast(`تم التعرف بدقة: ${parsed.brand_and_model}`);
  } catch (err) {
    console.error('AI Deep Scan Error:', err);
    showToast('فشل التحليل العميق — تأكد من صحة مفتاح API أو جرّب موديل آخر من الإعدادات');
  } finally {
    state.aiScanning = false;
    els.aiAnalyzeBtn.disabled = false;
    els.aiBtnLabel.textContent = 'AI Deep Scan (Exact Model & Price)';
  }
});

// ==========================================
// 7. Detection Logger & Snapshots
// ==========================================
function maybeLogDetection(pred, sourceEl) {
  const now = Date.now();
  const lastTime = state.lastLoggedMap.get(pred.class) || 0;
  if (now - lastTime < 10000) return;

  state.lastLoggedMap.set(pred.class, now);
  const info = getObjectDetails(pred.class);
  const snap = captureCropSnapshot(sourceEl, pred.bbox, 220);

  const entry = {
    id: now + Math.random(),
    className: pred.class,
    enName: info.enName,
    arName: info.arName,
    category: info.category,
    priceRange: info.priceRange,
    iconKey: info.iconKey,
    confidence: Math.round(pred.score * 100),
    time: new Date().toLocaleTimeString('en-US', { hour12: true }),
    snapshot: snap
  };

  state.detectionLog.unshift(entry);
  els.totalLoggedCount.textContent = state.detectionLog.length;
  renderLogTable();
  playBeep();
}

function captureCropSnapshot(sourceEl, bbox, maxDim = 240) {
  try {
    const [x, y, w, h] = bbox;
    const pad = 16;
    const sx = Math.max(0, x - pad);
    const sy = Math.max(0, y - pad);
    const sw = Math.max(20, w + pad * 2);
    const sh = Math.max(20, h + pad * 2);
    const scale = Math.min(1, maxDim / Math.max(sw, sh));

    const c = document.createElement('canvas');
    c.width = Math.round(sw * scale);
    c.height = Math.round(sh * scale);
    c.getContext('2d').drawImage(sourceEl, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } catch {
    return null;
  }
}

function captureFullFrameSnapshot(sourceEl, maxDim = 640) {
  try {
    const sw = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
    const sh = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const c = document.createElement('canvas');
    c.width = Math.round(sw * scale);
    c.height = Math.round(sh * scale);
    c.getContext('2d').drawImage(sourceEl, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  } catch {
    return null;
  }
}

function renderLogTable() {
  const query = els.logSearchInput.value.trim().toLowerCase();
  const rows = state.detectionLog.filter(
    (item) =>
      item.className.toLowerCase().includes(query) ||
      item.enName.toLowerCase().includes(query) ||
      item.arName.includes(query) ||
      item.category.toLowerCase().includes(query)
  );

  if (rows.length === 0) {
    els.logTableBody.innerHTML = `<tr class="empty-row"><td colspan="7">لا توجد نتائج مطابقة في السجل.</td></tr>`;
    return;
  }

  els.logTableBody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td>
          ${r.snapshot ? `<img src="${r.snapshot}" class="log-thumb" alt="${r.className}" />` : `<div class="log-icon-fallback">${getSvgIcon(r.iconKey)}</div>`}
        </td>
        <td>
          <strong>${r.enName}</strong><br />
          <span class="ar-inline" style="font-size:0.78rem; color:var(--cyan)">${r.arName}</span>
        </td>
        <td><span class="spec-badge">${r.category}</span></td>
        <td class="mono" style="color:#34d399; font-size:0.78rem">${r.priceRange}</td>
        <td class="mono emerald"><strong>${r.confidence}%</strong></td>
        <td class="mono" style="color:var(--text-muted)">${r.time}</td>
        <td>
          <button class="btn ghost small" onclick="inspectFromLog('${r.id}')">Inspect</button>
        </td>
      </tr>
    `
    )
    .join('');
}

window.inspectFromLog = function (id) {
  const item = state.detectionLog.find((x) => String(x.id) === String(id));
  if (!item) return;
  window.pinObject(item.className, item.confidence / 100, item.snapshot);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ==========================================
// 8. Controls & Utilities
// ==========================================
els.logSearchInput.addEventListener('input', renderLogTable);

els.clearLogBtn.addEventListener('click', () => {
  state.detectionLog = [];
  state.lastLoggedMap.clear();
  els.totalLoggedCount.textContent = '0';
  renderLogTable();
  showToast('تم مسح سجل الرصد');
});

els.exportCsvBtn.addEventListener('click', () => {
  if (state.detectionLog.length === 0) return showToast('السجل فارغ حالياً');
  const headers = ['Object (EN)', 'Object (AR)', 'AI Class', 'Category', 'Est. Price (EGP)', 'Confidence (%)', 'Timestamp'];
  const lines = state.detectionLog.map((r) =>
    [r.enName, r.arName, r.className, r.category, r.priceRange, r.confidence, r.time]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',')
  );
  const csvContent = '\uFEFF' + [headers.join(','), ...lines].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rover-detection-log-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  showToast('تم تحميل ملف Excel (CSV) بنجاح');
});

els.confidenceSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  state.confidenceThreshold = val / 100;
  els.confidenceVal.textContent = `${val}%`;
});

els.freezeBtn.addEventListener('click', () => {
  state.isFrozen = !state.isFrozen;
  els.freezeBtn.querySelector('span').textContent = state.isFrozen ? 'Resume Feed' : 'Freeze Frame';
  if (state.activeSource === 'webcam') {
    state.isFrozen ? els.webcamVideo.pause() : els.webcamVideo.play();
  }
});

els.manualSnapBtn.addEventListener('click', () => {
  const sourceEl = getActiveSourceElement();
  if (!sourceEl) return;
  const c = document.createElement('canvas');
  c.width = els.overlayCanvas.width || 640;
  c.height = els.overlayCanvas.height || 480;
  const sCtx = c.getContext('2d');
  try {
    sCtx.drawImage(sourceEl, 0, 0, c.width, c.height);
    sCtx.drawImage(els.overlayCanvas, 0, 0, c.width, c.height);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `rover-snapshot-${Date.now()}.png`;
    a.click();
    showToast('تم حفظ لقطة الشاشة');
  } catch {
    showToast('تعذر حفظ اللقطة بسبب CORS');
  }
});

els.soundToggleBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  els.soundToggleBtn.classList.toggle('active', state.soundEnabled);
  els.soundIconWrap.innerHTML = state.soundEnabled ? ICON_SOUND_ON : ICON_SOUND_OFF;
});

els.scanlineToggleBtn.addEventListener('click', () => {
  const isHidden = els.scannerLine.classList.toggle('hidden');
  els.scanlineToggleBtn.classList.toggle('active', !isHidden);
});

els.fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
});

function playBeep() {
  if (!state.soundEnabled) return;
  try {
    if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1380, state.audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.04, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + 0.12);
  } catch {}
}

function updateFPS() {
  state.frameCount++;
  const now = performance.now();
  if (now - state.lastFpsTime >= 1000) {
    els.fpsValue.textContent = state.frameCount;
    state.frameCount = 0;
    state.lastFpsTime = now;
  }
}

function showStageAlert(msg) {
  els.stageAlert.textContent = msg;
  els.stageAlert.classList.remove('hidden');
}
function hideStageAlert() {
  els.stageAlert.classList.add('hidden');
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3000);
}

initModel();
