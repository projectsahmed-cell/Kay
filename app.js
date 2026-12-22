// ==========================================
// ROVER VISION OS — Core Engine
// ==========================================

const state = {
  model: null,
  activeSource: 'webcam', // 'webcam' | 'rpi' | 'image'
  isRunning: false,
  isFrozen: false,
  soundEnabled: true,
  confidenceThreshold: 0.55,
  currentPredictions: [],
  selectedClass: null,
  pinnedClass: null,
  detectionLog: [],
  lastLoggedMap: new Map(), // Cooldown map to prevent log spam
  streamObj: null,
  rafId: null,
  frameCount: 0,
  lastFpsTime: performance.now(),
  audioCtx: null
};

// DOM Elements
const els = {
  modelDot: document.getElementById('modelDot'),
  modelStatusText: document.getElementById('modelStatusText'),
  fpsValue: document.getElementById('fpsValue'),
  inFrameCount: document.getElementById('inFrameCount'),
  totalLoggedCount: document.getElementById('totalLoggedCount'),

  soundToggleBtn: document.getElementById('soundToggleBtn'),
  soundIcon: document.getElementById('soundIcon'),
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

  logSearchInput: document.getElementById('logSearchInput'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  clearLogBtn: document.getElementById('clearLogBtn'),
  logTableBody: document.getElementById('logTableBody'),

  aiModal: document.getElementById('aiModal'),
  aiModalBody: document.getElementById('aiModalBody'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  toast: document.getElementById('toast')
};

const ctx = els.overlayCanvas.getContext('2d');

// ==========================================
// 1. Initialize TensorFlow.js COCO-SSD Model
// ==========================================
async function initModel() {
  try {
    els.modelDot.className = 'status-dot loading';
    els.modelStatusText.textContent = 'Loading COCO-SSD Model...';
    state.model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    els.modelDot.className = 'status-dot ready';
    els.modelStatusText.textContent = 'AI Vision Ready';
    showToast('✅ الذكاء الاصطناعي جاهز للعمل');
  } catch (err) {
    console.error(err);
    els.modelDot.className = 'status-dot error';
    els.modelStatusText.textContent = 'Model Load Failed';
    showStageAlert('تعذر تحميل موديل الذكاء الاصطناعي. تأكد من الاتصال بالإنترنت عند أول تشغيل.');
  }
}

// ==========================================
// 2. Source Switching & Media Controls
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
  els.freezeBtn.textContent = '⏸ Freeze Frame';
  els.manualSnapBtn.disabled = true;
  els.fpsValue.textContent = '0';
  els.inFrameCount.textContent = '0';
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);
}

// Start Webcam
els.startWebcamBtn.addEventListener('click', async () => {
  if (!state.model) return showToast('⏳ انتظر تحميل الموديل أولاً...');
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

    state.isRunning = true;
    detectLoop();
  } catch (err) {
    console.error(err);
    showStageAlert('تعذر فتح الكاميرا. تأكد من إعطاء صلاحية الكاميرا للمتصفح (Camera Permission).');
  }
});

els.stopWebcamBtn.addEventListener('click', stopAllSources);

// Connect Raspberry Pi MJPEG Stream
els.connectRpiBtn.addEventListener('click', () => {
  if (!state.model) return showToast('⏳ انتظر تحميل الموديل أولاً...');
  const url = els.rpiUrlInput.value.trim();
  if (!url) return showToast('⚠️ اكتب رابط بث الراسبيري باي أولاً');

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

    if (!state.isRunning) {
      state.isRunning = true;
      detectLoop();
      showToast('🤖 تم الاتصال بكاميرا العربية بنجاح');
    }
  };

  els.rpiStreamImg.onerror = () => {
    stopAllSources();
    showStageAlert(
      'فشل الاتصال بالراسبيري باي! تأكد إنك على نفس شبكة الـ Wi-Fi، وإن كود pi_stream.py شغال ومفعل فيه CORS، ولو فاتح الموقع من GitHub (HTTPS) راجع ملاحظة الـ Mixed Content.'
    );
  };
});

els.disconnectRpiBtn.addEventListener('click', stopAllSources);

// Upload Test Image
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

      await runSingleDetection(els.testImageEl, els.testImageEl.naturalWidth, els.testImageEl.naturalHeight);
    };
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

// ==========================================
// 3. Real-Time Detection Loop
// ==========================================
async function detectLoop() {
  if (!state.isRunning) return;

  if (!state.isFrozen) {
    let sourceEl = null;
    let srcW = 0;
    let srcH = 0;

    if (state.activeSource === 'webcam' && els.webcamVideo.readyState >= 2) {
      sourceEl = els.webcamVideo;
      srcW = els.webcamVideo.videoWidth;
      srcH = els.webcamVideo.videoHeight;
    } else if (state.activeSource === 'rpi' && els.rpiStreamImg.complete && els.rpiStreamImg.naturalWidth > 0) {
      sourceEl = els.rpiStreamImg;
      srcW = els.rpiStreamImg.naturalWidth;
      srcH = els.rpiStreamImg.naturalHeight;
    }

    if (sourceEl && srcW > 0 && srcH > 0) {
      await runSingleDetection(sourceEl, srcW, srcH);
      updateFPS();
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

    if (filtered.length > 0) {
      // Auto-log unique objects with 10s cooldown per object class
      filtered.forEach((pred) => maybeLogDetection(pred, sourceEl));

      // Determine which object to show in Inspector
      let targetPred = filtered[0];
      if (state.pinnedClass) {
        const foundPinned = filtered.find((p) => p.class === state.pinnedClass);
        if (foundPinned) targetPred = foundPinned;
      }

      if (!state.pinnedClass || state.selectedClass !== targetPred.class) {
        const snap = captureCropSnapshot(sourceEl, targetPred.bbox);
        renderInspector(targetPred.class, targetPred.score, snap);
      } else {
        // Smoothly update live confidence bar without re-rendering whole DOM
        updateLiveConfidence(targetPred.score);
      }
    }
  } catch (err) {
    console.error('Detection Error:', err);
    if (err.name === 'SecurityError') {
      stopAllSources();
      showStageAlert('خطأ CORS (Tainted Canvas): كود الراسبيري باي لا يرسل هيدر Access-Control-Allow-Origin: *');
    }
  }
}

// ==========================================
// 4. Futuristic HUD Bounding Boxes Drawing
// ==========================================
function drawHudBoxes(predictions) {
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);

  predictions.forEach((pred, idx) => {
    const [x, y, w, h] = pred.bbox;
    const isPrimary = (state.pinnedClass && pred.class === state.pinnedClass) || (!state.pinnedClass && idx === 0);
    const color = isPrimary ? '#00f0ff' : '#10b981';
    const details = getObjectDetails(pred.class);
    const conf = Math.round(pred.score * 100);
    const cornerLen = Math.min(22, w * 0.25, h * 0.25);

    // Subtle translucent fill
    ctx.fillStyle = isPrimary ? 'rgba(0, 240, 255, 0.08)' : 'rgba(16, 185, 129, 0.06)';
    ctx.fillRect(x, y, w, h);

    // Thin outer border
    ctx.strokeStyle = isPrimary ? 'rgba(0, 240, 255, 0.35)' : 'rgba(16, 185, 129, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    // Glowing HUD Corner Brackets
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    // Top-Left
    ctx.moveTo(x, y + cornerLen); ctx.lineTo(x, y); ctx.lineTo(x + cornerLen, y);
    // Top-Right
    ctx.moveTo(x + w - cornerLen, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cornerLen);
    // Bottom-Left
    ctx.moveTo(x, y + h - cornerLen); ctx.lineTo(x, y + h); ctx.lineTo(x + cornerLen, y + h);
    // Bottom-Right
    ctx.moveTo(x + w - cornerLen, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cornerLen);
    ctx.stroke();

    // Label Pill
    const labelText = `${details.icon} ${pred.class.toUpperCase()}  ${conf}%`;
    ctx.font = 'bold 14px "JetBrains Mono", sans-serif';
    const textW = ctx.measureText(labelText).width;
    const labelH = 26;
    const labelY = y > labelH + 6 ? y - labelH - 4 : y + 4;

    ctx.fillStyle = 'rgba(6, 9, 19, 0.88)';
    ctx.fillRect(x, labelY, textW + 16, labelH);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, labelY, textW + 16, labelH);

    ctx.fillStyle = color;
    ctx.fillText(labelText, x + 8, labelY + 18);
  });
}

// ==========================================
// 5. Inspector Panel & Multi-Object Chips
// ==========================================
function updateDetectedChips(predictions) {
  if (predictions.length === 0) {
    els.detectedChips.innerHTML = '<span class="chip-placeholder">Scanning environment... No targets above threshold</span>';
    return;
  }

  els.detectedChips.innerHTML = predictions
    .map((p) => {
      const info = getObjectDetails(p.class);
      const isActive = state.selectedClass === p.class;
      return `
        <button class="obj-chip ${isActive ? 'active' : ''}" onclick="pinObject('${p.class}', ${p.score})">
          <span>${info.icon}</span>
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
  renderInspector(className, score, customSnap);
};

els.unpinBtn.addEventListener('click', () => {
  state.pinnedClass = null;
  els.unpinBtn.classList.add('hidden');
  showToast('🔄 تم تفعيل التتبع التلقائي');
});

function renderInspector(className, score, snapshotUrl = null) {
  state.selectedClass = className;
  const info = getObjectDetails(className);
  const pct = Math.round(score * 100);
  els.aiAnalyzeBtn.disabled = false;

  const specsHtml = Object.entries(info.specs)
    .map(([k, v]) => `
      <div class="spec-box">
        <div class="k">${k}</div>
        <div class="v">${v}</div>
      </div>
    `)
    .join('');

  const compsHtml = info.components
    .map((c) => `<span class="comp-tag">${c}</span>`)
    .join('');

  els.inspectorBody.innerHTML = `
    <div class="spec-hero">
      <div class="spec-thumb">
        ${snapshotUrl ? `<img src="${snapshotUrl}" alt="${className}" />` : info.icon}
      </div>
      <div class="spec-titles">
        <span class="spec-badge">${info.category}</span>
        <h3>${info.enName}</h3>
        <div class="ar-name">${info.arName}</div>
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

    <div class="spec-desc">${info.description}</div>

    <div class="specs-grid">${specsHtml}</div>

    <div class="components-box">
      <h4>Key Hardware / Components</h4>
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
// 6. Smart Detection Logger & Snapshot Capture
// ==========================================
function maybeLogDetection(pred, sourceEl) {
  const now = Date.now();
  const lastTime = state.lastLoggedMap.get(pred.class) || 0;
  // 10-second cooldown per object type to avoid flooding log
  if (now - lastTime < 10000) return;

  state.lastLoggedMap.set(pred.class, now);
  const info = getObjectDetails(pred.class);
  const snap = captureCropSnapshot(sourceEl, pred.bbox);

  const entry = {
    id: now + Math.random(),
    className: pred.class,
    enName: info.enName,
    arName: info.arName,
    category: info.category,
    icon: info.icon,
    confidence: Math.round(pred.score * 100),
    time: new Date().toLocaleTimeString('en-US', { hour12: true }),
    snapshot: snap
  };

  state.detectionLog.unshift(entry);
  els.totalLoggedCount.textContent = state.detectionLog.length;
  renderLogTable();
  playBeep();
}

function captureCropSnapshot(sourceEl, bbox) {
  try {
    const [x, y, w, h] = bbox;
    const pad = 12;
    const sx = Math.max(0, x - pad);
    const sy = Math.max(0, y - pad);
    const sw = Math.max(10, w + pad * 2);
    const sh = Math.max(10, h + pad * 2);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 160;
    tempCanvas.height = 120;
    const tCtx = tempCanvas.getContext('2d');
    tCtx.drawImage(sourceEl, sx, sy, sw, sh, 0, 0, 160, 120);
    return tempCanvas.toDataURL('image/jpeg', 0.72);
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
    els.logTableBody.innerHTML = `<tr class="empty-row"><td colspan="6">لا توجد نتائج مطابقة في السجل.</td></tr>`;
    return;
  }

  els.logTableBody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td>
          ${r.snapshot ? `<img src="${r.snapshot}" class="log-thumb" alt="${r.className}" />` : `<span style="font-size:1.5rem">${r.icon}</span>`}
        </td>
        <td>
          <strong>${r.enName}</strong><br />
          <span class="ar" style="font-size:0.78rem; color:var(--cyan)">${r.arName}</span>
        </td>
        <td><span class="spec-badge">${r.category}</span></td>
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
// 7. Extra Controls (Export CSV, Sound, Freeze, Modal)
// ==========================================
els.logSearchInput.addEventListener('input', renderLogTable);

els.clearLogBtn.addEventListener('click', () => {
  state.detectionLog = [];
  state.lastLoggedMap.clear();
  els.totalLoggedCount.textContent = '0';
  renderLogTable();
  showToast('🗑 تم مسح سجل الرصد');
});

els.exportCsvBtn.addEventListener('click', () => {
  if (state.detectionLog.length === 0) return showToast('⚠️ السجل فارغ حالياً');
  const headers = ['Object (EN)', 'Object (AR)', 'AI Class', 'Category', 'Confidence (%)', 'Timestamp'];
  const lines = state.detectionLog.map((r) =>
    [r.enName, r.arName, r.className, r.category, r.confidence, r.time]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',')
  );
  // UTF-8 BOM for clean Arabic display in Excel
  const csvContent = '\uFEFF' + [headers.join(','), ...lines].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rover-detection-log-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  showToast('📊 تم تحميل تقرير Excel (CSV)');
});

els.confidenceSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  state.confidenceThreshold = val / 100;
  els.confidenceVal.textContent = `${val}%`;
});

els.freezeBtn.addEventListener('click', () => {
  state.isFrozen = !state.isFrozen;
  els.freezeBtn.textContent = state.isFrozen ? '▶ Resume Feed' : '⏸ Freeze Frame';
  if (state.activeSource === 'webcam') {
    state.isFrozen ? els.webcamVideo.pause() : els.webcamVideo.play();
  }
});

els.manualSnapBtn.addEventListener('click', () => {
  const sourceEl =
    state.activeSource === 'webcam'
      ? els.webcamVideo
      : state.activeSource === 'rpi'
      ? els.rpiStreamImg
      : els.testImageEl;

  const snapCanvas = document.createElement('canvas');
  snapCanvas.width = els.overlayCanvas.width || 640;
  snapCanvas.height = els.overlayCanvas.height || 480;
  const sCtx = snapCanvas.getContext('2d');
  try {
    sCtx.drawImage(sourceEl, 0, 0, snapCanvas.width, snapCanvas.height);
    sCtx.drawImage(els.overlayCanvas, 0, 0, snapCanvas.width, snapCanvas.height);
    const a = document.createElement('a');
    a.href = snapCanvas.toDataURL('image/png');
    a.download = `rover-snapshot-${Date.now()}.png`;
    a.click();
    showToast('📸 تم حفظ لقطة الشاشة');
  } catch {
    showToast('⚠️ تعذر حفظ اللقطة بسبب إعدادات CORS');
  }
});

els.soundToggleBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  els.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
});

els.scanlineToggleBtn.addEventListener('click', () => {
  els.scannerLine.classList.toggle('hidden');
});

els.fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
});

// Phase 2 AI Modal Preview
els.aiAnalyzeBtn.addEventListener('click', () => {
  const info = getObjectDetails(state.selectedClass || 'object');
  els.aiModalBody.innerHTML = `
    <p>هذه الوحدة جاهزة للربط في <strong>المرحلة الثانية (Phase 2)</strong> مع Vision AI API (مثل Gemini Vision) لتحليل تفاصيل أعمق من الصورة مباشرة للعنصر المرصود: <strong>${info.arName}</strong>.</p>
    <ul style="margin: 12px 20px; color: #cbd5e1;">
      <li>تحديد نوع وموديل الجهاز بدقة من شكله الخارجي.</li>
      <li>تحليل حالته الفيزيائية (مفتوح / مغلق / اللون / قراءة أي نص عليه).</li>
      <li>الاعتماد الحالي على القاعدة المحلية يضمن سرعة فائقة (Real-Time) بدون استهلاك إنترنت أثناء حركة العربية.</li>
    </ul>
  `;
  els.aiModal.classList.remove('hidden');
});

els.closeModalBtn.addEventListener('click', () => els.aiModal.classList.add('hidden'));
els.aiModal.addEventListener('click', (e) => {
  if (e.target === els.aiModal) els.aiModal.classList.add('hidden');
});

// Utilities
function playBeep() {
  if (!state.soundEnabled) return;
  try {
    if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, state.audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.05, state.audioCtx.currentTime);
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
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2800);
}

// Start App
initModel();
