// ================================================================
// ROVER VISION OS v4.5 — Main Orchestrator
// Vision + ESP32-S3 Wi-Fi Control + USB/ESP32-CAM + Auto-Brake
// ================================================================

const LOCK_DURATION_MS = 2200;
const DETECT_INTERVAL_MS = 160;

const state = {
  model: null,
  activeSource: 'webcam',
  mode: 'STANDBY',
  scanMode: 'universal',
  autoLockOn: true,
  confidenceThreshold: 0.62,
  streamObj: null,
  loopTimer: null,

  lockTargetClass: null,
  lockStartTime: 0,
  lockLastSeenTime: 0,
  lockBestPred: null,
  latestHumanStatus: { present: false, count: 0, zone: 'CLEAR', distanceText: '—', actionAr: 'المسار آمن' },
  cooldownUntil: 0,

  currentReport: null,
  reportLog: [],
  audioCtx: null
};

const els = {
  modelDot: document.getElementById('modelDot'),
  modelStatusText: document.getElementById('modelStatusText'),
  humanSafetyPill: document.getElementById('humanSafetyPill'),
  humanSafetyText: document.getElementById('humanSafetyText'),
  scannerStateVal: document.getElementById('scannerStateVal'),

  micCommandBtn: document.getElementById('micCommandBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  aiKeyDot: document.getElementById('aiKeyDot'),
  voiceToggleBtn: document.getElementById('voiceToggleBtn'),
  voiceIconWrap: document.getElementById('voiceIconWrap'),
  fullscreenBtn: document.getElementById('fullscreenBtn'),

  tabBtns: document.querySelectorAll('.tab-btn'),
  webcamControls: document.getElementById('webcamControls'),
  rpiControls: document.getElementById('rpiControls'),
  imageControls: document.getElementById('imageControls'),

  cameraSelect: document.getElementById('cameraSelect'),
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

  scanModeSelect: document.getElementById('scanModeSelect'),
  autoScanChk: document.getElementById('autoScanChk'),
  confidenceSlider: document.getElementById('confidenceSlider'),
  confidenceVal: document.getElementById('confidenceVal'),
  forceScanBtn: document.getElementById('forceScanBtn'),

  carIpInput: document.getElementById('carIpInput'),
  pingCarBtn: document.getElementById('pingCarBtn'),
  carStatusBadge: document.getElementById('carStatusBadge'),
  autoBrakeChk: document.getElementById('autoBrakeChk'),

  tacticalRadarCanvas: document.getElementById('tacticalRadarCanvas'),
  analyticsContainer: document.getElementById('analyticsContainer'),
  speakSummaryBtn: document.getElementById('speakSummaryBtn'),
  inspectorBody: document.getElementById('inspectorBody'),
  openFullReportBtn: document.getElementById('openFullReportBtn'),

  exportPdfBtn: document.getElementById('exportPdfBtn'),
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
  voiceSelect: document.getElementById('voiceSelect'),
  testVoiceBtn: document.getElementById('testVoiceBtn'),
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

// ================================================================
// 1. Startup
// ================================================================
function checkMagicLinkImport() {
  try {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#setup=')) return;
    const decoded = JSON.parse(atob(decodeURIComponent(hash.slice(7))));
    if (decoded.k) localStorage.setItem('rover_gemini_key', decoded.k);
    if (decoded.m) localStorage.setItem('rover_gemini_model', decoded.m);
    if (decoded.p) localStorage.setItem('rover_proxy_url', decoded.p);
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setTimeout(() => showToast('تم تفعيل مفتاح الذكاء الاصطناعي تلقائياً!'), 500);
  } catch {}
}

async function boot() {
  checkMagicLinkImport();
  refreshSettingsUi();
  TacticalRadar.init(els.tacticalRadarCanvas);
  MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);

  if (window.PrecisionMode) {
    PrecisionMode.init({
      getActiveSourceEl: () => getActiveSourceEl(),
      getLatestBbox: () => state.lockBestPred?.bbox || null,
      onOpen: () => {
        clearTimeout(state.loopTimer);
        RoverControl.stopMove(true);
      },
      onClose: () => {
        if (state.activeSource === 'webcam' || state.activeSource === 'rpi') {
          if (getActiveSourceEl()) { setMode('SCANNING'); scheduleNextTick(); }
        }
      },
      onRequestCameraStart: async () => {
        await startWebcamStream(els.cameraSelect.value || null);
        clearTimeout(state.loopTimer);
      },
      onPlayTone: playLockTone,
      onToast: showToast,
      onOpenSettings: () => { refreshSettingsUi(); els.aiSettingsModal.classList.remove('hidden'); },
      onComplete: (report) => {
        state.currentReport = report;
        state.reportLog.unshift(report);
        MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);
        renderSidebarSummary(report);
        renderArchiveTable();
        openTargetDossier(report);
      }
    });
  }

  RoverControl.init({
    ipInput: els.carIpInput,
    pingBtn: els.pingCarBtn,
    statusBadge: els.carStatusBadge,
    autoBrakeChk: els.autoBrakeChk,
    onToast: showToast
  });

  VoiceAssistant.init(
    {
      onScanNow: () => els.forceScanBtn.click(),
      onSpeakSummary: () => VoiceAssistant.speak(MissionReport.getSpokenSummaryEgyptian(state.reportLog)),
      onResume: () => { if (!els.productReportModal.classList.contains('hidden')) els.resumeScanBtn.click(); },
      onPrintPdf: () => els.exportPdfBtn.click(),
      onCarStop: () => RoverControl.stopMove(true),
      onCarPulse: (dir) => {
        RoverControl.startMove(dir);
        setTimeout(() => RoverControl.stopMove(true), 650);
      }
    },
    {
      onMicState: (listening) => els.micCommandBtn.classList.toggle('listening', listening),
      onSpeakState: (speaking, label) => {
        els.replayVoiceBtn.classList.toggle('speaking', speaking);
        els.voiceBtnText.textContent = speaking ? (label || 'جاري التحدث...') : 'استماع بالمصري';
      },
      onToast: showToast
    }
  );

  try {
    els.modelDot.className = 'status-dot loading';
    els.modelStatusText.textContent = 'Loading Vision Net...';
    await tf.ready();
    state.model = await cocoSsd.load({ base: 'mobilenet_v2' });
    els.modelDot.className = 'status-dot ready';
    els.modelStatusText.textContent = 'Vision Suite Ready';
    showToast('النظام ولوحة قيادة العربية جاهزين للعمل');
  } catch (err) {
    console.error(err);
    els.modelDot.className = 'status-dot error';
    els.modelStatusText.textContent = 'Load Error';
    showStageAlert('تعذر تحميل موديل الرؤية. تأكد من الإنترنت وأعد التحميل.');
  }
}

function setMode(m) {
  state.mode = m;
  els.scannerStateVal.textContent = m;
}

// ================================================================
// 2. USB Camera Selector + Source Controls
// ================================================================
async function populateCameraList(activeDeviceId = null) {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cams = devices.filter((d) => d.kind === 'videoinput');
    if (cams.length <= 1) {
      els.cameraSelect.classList.add('hidden');
      return;
    }
    els.cameraSelect.innerHTML = cams
      .map((c, idx) => `<option value="${c.deviceId}" ${c.deviceId === activeDeviceId ? 'selected' : ''}>${c.label || `USB Camera ${idx + 1}`}</option>`)
      .join('');
    els.cameraSelect.classList.remove('hidden');
  } catch {}
}

async function startWebcamStream(deviceId = null) {
  if (!state.model) return showToast('انتظر ثواني حتى يكتمل تحميل الموديل...');
  hideStageAlert();
  if (state.streamObj) {
    state.streamObj.getTracks().forEach((t) => t.stop());
    state.streamObj = null;
  }
  try {
    const videoConstraints = deviceId
      ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
      : { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } };

    const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
    state.streamObj = stream;
    const activeTrackId = stream.getVideoTracks()[0]?.getSettings()?.deviceId || deviceId;
    await populateCameraList(activeTrackId);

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
    updateLockBanner('الرادار نشط — وجّه الكاميرا لأي جهاز أو شخص وثبّت ثانيتين...', 0, false);
    scheduleNextTick();
  } catch {
    showStageAlert('تعذر فتح الكاميرا — تأكد من توصيل الكاميرا الـ USB وإعطاء الصلاحية للمتصفح.');
  }
}

els.startWebcamBtn.addEventListener('click', () => startWebcamStream(els.cameraSelect.value || null));
els.cameraSelect.addEventListener('change', () => {
  if (state.streamObj) startWebcamStream(els.cameraSelect.value);
});
els.stopWebcamBtn.addEventListener('click', stopAllSources);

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
  VoiceAssistant.stopSpeaking();
  resetLockState();
  setMode('STANDBY');
  TacticalRadar.updateTargets([], 0, 0);
  HumanSafety.updateLiveSafetyHud({ present: false }, els.humanSafetyPill, els.humanSafetyText);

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

els.connectRpiBtn.addEventListener('click', () => {
  if (!state.model) return showToast('انتظر تحميل الموديل أولاً...');
  const url = els.rpiUrlInput.value.trim();
  if (!url) return showToast('أدخل رابط بث الـ ESP32-CAM');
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
      updateLockBanner('تم الاتصال بكاميرا ESP32-CAM — الرادار نشط...', 0, false);
      scheduleNextTick();
    }
  };
  els.rpiStreamImg.onerror = () => {
    stopAllSources();
    showStageAlert('فشل الاتصال ببث ESP32-CAM! تأكد من نفس الشبكة وإعداد Insecure Content (Allow) + هيدر CORS في كود الكاميرا.');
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
      const preds = await state.model.detect(els.testImageEl);
      TacticalRadar.updateTargets(preds, els.testImageEl.naturalWidth, els.testImageEl.naturalHeight);
      await triggerDeepAnalysis(els.testImageEl, choosePriorityTarget(preds));
    };
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

// ================================================================
// 3. Detection Loop + Human Safety Auto-Brake
// ================================================================
function choosePriorityTarget(validPreds) {
  if (!validPreds.length) return null;
  const nonHumans = validPreds.filter((p) => p.class !== 'person');
  if (nonHumans.length > 0) {
    const electronics = nonHumans.filter((p) => getEntityGroup(p.class) === 'electronic');
    return electronics[0] || nonHumans[0];
  }
  return state.scanMode === 'universal' ? validPreds[0] : null;
}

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
    const valid = raw.filter((p) => p.score >= state.confidenceThreshold).sort((a, b) => b.score - a.score);

    TacticalRadar.updateTargets(valid, srcW, srcH);

    const personPreds = valid.filter((p) => p.class === 'person');
    state.latestHumanStatus = HumanSafety.evaluateProximity(personPreds, srcW, srcH);
    HumanSafety.updateLiveSafetyHud(state.latestHumanStatus, els.humanSafetyPill, els.humanSafetyText, playDangerBeep);

    // AUTO-BRAKE: Immediately halt ESP32-S3 if moving forward into a human!
    if (state.latestHumanStatus.zone === 'DANGER') {
      if (RoverControl.triggerSafetyBrakeIfMoving()) {
        VoiceAssistant.speak('تحذير! تم إيقاف العربية أوتوماتيكياً لوجود إنسان قريب جداً.');
        showToast('فرامل طوارئ تلقائية — تم إيقاف العربية!');
      }
    }

    if (now < state.cooldownUntil) {
      drawVisionHud(valid, null, 0);
      updateLockBanner(`وجّه الكاميرا للهدف التالي... (${Math.ceil((state.cooldownUntil - now) / 1000)}ث)`, 0, false);
      return scheduleNextTick();
    }

    const target = choosePriorityTarget(valid);

    if (target && state.autoLockOn) {
      if (state.lockTargetClass === target.class) {
        state.lockLastSeenTime = now;
        state.lockBestPred = target;
        const elapsed = now - state.lockStartTime;
        const pct = Math.min(100, Math.round((elapsed / LOCK_DURATION_MS) * 100));

        setMode('LOCKING');
        drawVisionHud(valid, target, pct);
        const targetAr = target.class === 'person' ? 'عنصر بشري (إنسان)' : target.class.toUpperCase();
        updateLockBanner(`ثبّت الكاميرا على (${targetAr})... جاري التركيز`, pct, true);

        if (elapsed >= LOCK_DURATION_MS) {
          playLockTone();
          await triggerDeepAnalysis(sourceEl, target);
          return;
        }
      } else {
        state.lockTargetClass = target.class;
        state.lockStartTime = now;
        state.lockLastSeenTime = now;
        state.lockBestPred = target;
        setMode('LOCKING');
        drawVisionHud(valid, target, 8);
        const targetAr = target.class === 'person' ? 'عنصر بشري' : target.class.toUpperCase();
        updateLockBanner(`تم رصد (${targetAr}) — ثبّت لحظة للفحص...`, 8, true);
      }
    } else {
      if (state.lockTargetClass && now - state.lockLastSeenTime < 450) {
        const pct = Math.min(99, Math.round(((now - state.lockStartTime) / LOCK_DURATION_MS) * 100));
        drawVisionHud(valid, null, pct);
      } else {
        resetLockState();
        setMode('SCANNING');
        drawVisionHud(valid, null, 0);
        updateLockBanner(
          state.autoLockOn ? 'وجّه الكاميرا نحو أي جهاز أو شخص وثبّت ثانيتين...' : 'الوضع اليدوي — اضغط "فحص فوري الآن"',
          0,
          false
        );
      }
    }
  } catch (err) {
    console.error('Tick error:', err);
    if (err.name === 'SecurityError') {
      stopAllSources();
      showStageAlert('خطأ CORS من بث الكاميرا.');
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

function drawVisionHud(predictions, lockedTarget, lockPct) {
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);
  predictions.forEach((pred) => {
    const [x, y, w, h] = pred.bbox;
    const isHuman = pred.class === 'person';
    const isLocked = lockedTarget && pred === lockedTarget && lockPct > 0;
    let color = isHuman ? '#ef4444' : getEntityGroup(pred.class) === 'electronic' ? '#00f0ff' : '#f59e0b';
    if (isLocked && lockPct > 75) color = '#10b981';

    const corner = Math.min(28, w * 0.25, h * 0.25);
    ctx.fillStyle = color + '14';
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = color;
    ctx.lineWidth = isLocked ? 3.8 : 2.6;
    ctx.beginPath();
    ctx.moveTo(x, y + corner); ctx.lineTo(x, y); ctx.lineTo(x + corner, y);
    ctx.moveTo(x + w - corner, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + corner);
    ctx.moveTo(x, y + h - corner); ctx.lineTo(x, y + h); ctx.lineTo(x + corner, y + h);
    ctx.moveTo(x + w - corner, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - corner);
    ctx.stroke();

    if (isLocked) {
      const cx = x + w / 2, cy = y + h / 2;
      const radius = Math.min(44, Math.max(24, Math.min(w, h) * 0.2));
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * lockPct) / 100);
      ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "JetBrains Mono", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${lockPct}%`, cx, cy + 5); ctx.textAlign = 'start';
    }

    const tagName = isHuman ? `HUMAN ${state.latestHumanStatus.distanceText}` : pred.class.toUpperCase();
    const label = `${tagName}  ${Math.round(pred.score * 100)}%`;
    ctx.font = 'bold 12px "JetBrains Mono", sans-serif';
    const tw = ctx.measureText(label).width;
    const ly = y > 28 ? y - 26 : y + 6;
    ctx.fillStyle = 'rgba(4, 7, 15, 0.9)'; ctx.fillRect(x, ly, tw + 14, 22);
    ctx.strokeStyle = color; ctx.lineWidth = 1.3; ctx.strokeRect(x, ly, tw + 14, 22);
    ctx.fillStyle = color; ctx.fillText(label, x + 7, ly + 15);
  });
}

// ================================================================
// 4. Deep AI Analysis & Dossier Rendering
// ================================================================
els.forceScanBtn.addEventListener('click', async () => {
  const sourceEl = getActiveSourceEl();
  if (!sourceEl) return showToast('شغّل الكاميرا أو ارفع صورة أولاً');
  playLockTone();
  await triggerDeepAnalysis(sourceEl, state.lockBestPred);
});

async function triggerDeepAnalysis(sourceEl, hintPred) {
  clearTimeout(state.loopTimer);
  RoverControl.stopMove(true); // Stop rover safely during deep scan
  setMode('ANALYZING');
  els.analyzingOverlay.classList.remove('hidden');

  const snapshotUrl = captureSnapshot(sourceEl, 820);
  const apiKey = (localStorage.getItem('rover_gemini_key') || '').trim();
  const proxyUrl = (localStorage.getItem('rover_proxy_url') || '').trim();
  let report = null;

  if (hintPred && hintPred.class === 'person') {
    VoiceAssistant.speak('تم رصد عنصر بشري قدام العربية، جاري تفعيل بروتوكول الأمان.');
    await new Promise((r) => setTimeout(r, 550));
    report = HumanSafety.buildHumanDossier(state.latestHumanStatus, snapshotUrl);
  } else {
    /* AI Egyptian voice speaks the full report automatically once ready */
    if (apiKey || proxyUrl) {
      try {
        report = await callUniversalGeminiVision(snapshotUrl, hintPred?.class || null, apiKey, proxyUrl);
        report.isAiVerified = true;
        if (report.entity_type === 'human') {
          const safeStatus = state.latestHumanStatus.present
            ? state.latestHumanStatus
            : { present: true, count: 1, zone: 'SAFE', estMeters: 1.5, distanceText: '~1.5m', actionAr: 'تم رصد عنصر بشري وتفعيل الأمان' };
          report = HumanSafety.buildHumanDossier(safeStatus, snapshotUrl, report);
        }
      } catch (err) {
        console.error('Gemini Vision Error:', err);
        showToast('تعذر الاتصال بـ Gemini — تم عرض التقرير المحلي');
        report = getLocalFallbackReport(hintPred?.class || 'device');
      }
    } else {
      await new Promise((r) => setTimeout(r, 650));
      report = getLocalFallbackReport(hintPred?.class || 'device');
    }
  }

  report.id = Date.now();
  report.snapshot = snapshotUrl;
  report.timestamp = new Date().toLocaleTimeString('en-US', { hour12: true });

  els.analyzingOverlay.classList.add('hidden');
  state.currentReport = report;
  state.reportLog.unshift(report);

  MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);
  renderSidebarSummary(report);
  renderArchiveTable();
  openTargetDossier(report);
}

async function callUniversalGeminiVision(dataUrl, hintClass, apiKey, proxyUrl) {
  const base64Data = dataUrl.split(',')[1];
  const preferredModel = localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash';
  const modelsToTry = [...new Set([preferredModel, 'gemini-2.5-flash', 'gemini-flash-latest'])];

  const prompt = `You are the AI Vision Brain of an Egyptian university smart autonomous rover.
Analyze the MAIN centered or held subject in this image${hintClass ? ` (detector hint: "${hintClass}")` : ''}.
Classify "entity_type" strictly as one of: "product" | "hardware_component" | "human" | "obstacle".
Return ONLY valid JSON:
{
  "entity_type": "product | hardware_component | human | obstacle",
  "brand_and_model": "Exact Brand & Model in English",
  "ar_name": "الاسم الواضح بالعربية",
  "category": "Short English category",
  "description_ar": "وصف تقني دقيق في جملتين بالعربية.",
  "voice_summary_eg": "ملخص طبيعي ولطيف بالعامية المصرية المحترمة (3 جمل كحد أقصى) كمهندس يعرض أمام الدكاترة. لو منتج أو قطعة هاردوير اذكر السعر في مصر وأشهر مكان للشراء، ولو إنسان رحب بيه واذكر بروتوكول الأمان فقط.",
  "prices_egp": { "new_range": "Egypt price in EGP", "used_range": "Used EGP", "price_tier": "الفئة السعرية" },
  "variants_and_types": ["نوع 1", "نوع 2", "نوع 3"],
  "specs": { "المواصفة 1": "القيمة", "المواصفة 2": "القيمة", "المواصفة 3": "القيمة", "المواصفة 4": "القيمة" },
  "physical_places_egypt": ["مكان بيع في مصر 1", "مكان 2", "مكان 3"],
  "search_query": "Clean English search query"
}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: base64Data } }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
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
      if (!res.ok) { lastErr = new Error(`${model} HTTP ${res.status}`); continue; }
      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return JSON.parse(rawText.replace(/```json|```/gi, '').trim());
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Gemini request failed');
}

function openTargetDossier(r) {
  setMode('REPORT');
  const isHuman = r.entity_type === 'human';
  els.dossierBadge.className = `dossier-pill ${isHuman ? 'human' : ''}`;
  els.dossierBadge.textContent = isHuman ? 'HUMAN SAFETY PROTOCOL DOSSIER' : r.isUltraPrecision ? 'ULTRA PRECISION • XAI VERIFIED' : r.isAiVerified ? 'AI VERIFIED DOSSIER' : 'LOCAL SPEC DOSSIER';
  els.dossierModelTitle.textContent = r.brand_and_model;

  const specsHtml = Object.entries(r.specs || {}).map(([k, v]) => `<div class="spec-box"><div class="k ar-text">${k}</div><div class="v ar-text">${v}</div></div>`).join('');
  const variantsHtml = (r.variants_and_types || []).map((v) => `<li class="ar-text">${v}</li>`).join('');

  let topMetricsHtml = '', bottomMarketSection = '';
  if (isHuman) {
    const sp = r.safety_profile || {};
    topMetricsHtml = `
      <div class="price-cards-row">
        <div class="price-card ${sp.zone === 'DANGER' ? 'danger-box' : 'highlight'}"><div class="lbl">حالة الأمان</div><div class="val ar-text">${sp.zone_ar || 'SAFE'}</div></div>
        <div class="price-card neutral"><div class="lbl">المسافة التقديرية</div><div class="val mono">${sp.distance || '~1.5m'}</div></div>
        <div class="price-card neutral"><div class="lbl">عدد الأشخاص</div><div class="val mono">${sp.people_count || 1}</div></div>
      </div>`;
  } else {
    topMetricsHtml = `
      <div class="price-cards-row">
        <div class="price-card highlight"><div class="lbl">متوسط السعر جديد في مصر</div><div class="val mono">${r.prices_egp?.new_range || '—'}</div></div>
        <div class="price-card"><div class="lbl">متوسط السعر مستعمل</div><div class="val mono">${r.prices_egp?.used_range || '—'}</div></div>
        <div class="price-card neutral"><div class="lbl">الفئة السعرية</div><div class="val ar-text">${r.prices_egp?.price_tier || '—'}</div></div>
      </div>`;
    const stores = buildEgyptStoreLinks(r.search_query || r.brand_and_model, r.entity_type);
    const placesHtml = (r.physical_places_egypt || []).map((p) => `<li class="ar-text">${p}</li>`).join('');
    const storesHtml = stores.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" class="store-link-btn"><span>${s.name}</span>${ICON_EXT}</a>`).join('');
    bottomMarketSection = `
      <div class="d-section">
        <h3 class="ar-text"><span>أماكن البيع والشراء في مصر</span><span class="mono">EGYPT MARKET</span></h3>
        <ul class="bullet-list" style="margin-bottom:10px;">${placesHtml}</ul>
        <div class="store-links-grid">${storesHtml}</div>
      </div>`;
  }

  els.dossierBody.innerHTML = `
    <div class="dossier-top-grid">
      <div class="dossier-photo-box"><img src="${r.snapshot}" alt="${r.brand_and_model}" /><span class="photo-tag">${r.category}</span></div>
      <div class="dossier-overview">
        <div>
          <span class="spec-badge ${isHuman ? 'human' : ''}">${r.category}</span>
          <h3 class="ar-text" style="font-size:1.22rem;color:${isHuman ? '#fca5a5' : 'var(--cyan)'};margin-top:2px;">${r.ar_name}</h3>
          <p class="ar-text" style="font-size:0.86rem;color:#cbd5e1;margin-top:5px;">${r.description_ar}</p>
        </div>
        <div class="voice-quote-box">
          <div class="voice-quote-head ar-text"><span>التقرير الصوتي باللهجة المصرية</span><span class="mono">AR-EG VOICE</span></div>
          <p class="ar-text">${r.voice_summary_eg}</p>
        </div>
        ${topMetricsHtml}
      </div>
    </div>
    ${window.PrecisionMode ? PrecisionMode.renderExplainableAiSection(r) : ''}
    <div class="dossier-sections-grid">
      <div class="d-section"><h3 class="ar-text"><span>${isHuman ? 'بيانات بروتوكول الأمان' : 'المواصفات التقنية'}</span><span class="mono">TELEMETRY</span></h3><div class="specs-grid">${specsHtml}</div></div>
      <div class="d-section"><h3 class="ar-text"><span>${isHuman ? 'قواعد الأمان' : 'الأنواع والإصدارات'}</span><span class="mono">DETAILS</span></h3><ul class="bullet-list">${variantsHtml}</ul></div>
    </div>
    ${bottomMarketSection}`;

  els.productReportModal.classList.remove('hidden');
  VoiceAssistant.speak(r.voice_summary_eg);
}

function renderSidebarSummary(r) {
  els.openFullReportBtn.classList.remove('hidden');
  const isHuman = r.entity_type === 'human';
  els.inspectorBody.innerHTML = `
    <div class="mini-hero">
      <img src="${r.snapshot}" alt="${r.brand_and_model}" />
      <div>
        <span class="spec-badge ${isHuman ? 'human' : ''}">${r.category}</span>
        <h3>${r.brand_and_model}</h3>
        <div class="ar-name">${r.ar_name}</div>
      </div>
    </div>`;
}

function renderArchiveTable() {
  if (!state.reportLog.length) {
    els.logTableBody.innerHTML = `<tr class="empty-row"><td colspan="6">لم يتم تسجيل أي أهداف بعد — ابدأ التشغيل.</td></tr>`;
    return;
  }
  els.logTableBody.innerHTML = state.reportLog.map((r) => {
    const isHuman = r.entity_type === 'human';
    const metric = isHuman
      ? `<span style="color:#fca5a5">${r.safety_profile?.zone || 'SAFE'} (${r.safety_profile?.distance || '—'})</span>`
      : `<span class="emerald"><strong>${r.prices_egp?.new_range || '—'}</strong></span>`;
    return `
      <tr>
        <td><img src="${r.snapshot}" class="log-thumb" alt="${r.brand_and_model}" /></td>
        <td><strong>${r.brand_and_model}</strong><br/><span class="ar-inline" style="font-size:0.76rem;color:var(--cyan)">${r.ar_name}</span></td>
        <td><span class="spec-badge ${isHuman ? 'human' : ''}">${r.category}</span></td>
        <td class="mono">${metric}</td>
        <td class="mono" style="color:var(--text-muted)">${r.timestamp}</td>
        <td><button class="btn ghost small" onclick="reopenReport('${r.id}')">Open</button></td>
      </tr>`;
  }).join('');
}

window.reopenReport = function (id) {
  const item = state.reportLog.find((x) => String(x.id) === String(id));
  if (item) { state.currentReport = item; openTargetDossier(item); }
};

// ================================================================
// 5. Settings, Voice Picker & Exports
// ================================================================
els.openFullReportBtn.addEventListener('click', () => { if (state.currentReport) openTargetDossier(state.currentReport); });
els.replayVoiceBtn.addEventListener('click', () => {
  if (VoiceAssistant.isSpeaking()) VoiceAssistant.stopSpeaking();
  else if (state.currentReport) VoiceAssistant.speak(state.currentReport.voice_summary_eg);
});
els.resumeScanBtn.addEventListener('click', () => {
  VoiceAssistant.stopSpeaking();
  els.productReportModal.classList.add('hidden');
  resetLockState();
  state.cooldownUntil = Date.now() + 2800;
  if (state.activeSource === 'webcam' || state.activeSource === 'rpi') { setMode('SCANNING'); scheduleNextTick(); }
  else setMode('STANDBY');
});

els.micCommandBtn.addEventListener('click', () => VoiceAssistant.toggleListening());
els.speakSummaryBtn.addEventListener('click', () => VoiceAssistant.speak(MissionReport.getSpokenSummaryEgyptian(state.reportLog)));
els.voiceToggleBtn.addEventListener('click', () => {
  const next = !VoiceAssistant.isEnabled();
  VoiceAssistant.setEnabled(next);
  els.voiceToggleBtn.classList.toggle('active', next);
  els.voiceIconWrap.innerHTML = next ? ICON_SOUND_ON : ICON_SOUND_OFF;
});

els.scanModeSelect.addEventListener('change', (e) => { state.scanMode = e.target.value; resetLockState(); });
els.autoScanChk.addEventListener('change', (e) => { state.autoLockOn = e.target.checked; resetLockState(); });
els.confidenceSlider.addEventListener('input', (e) => {
  state.confidenceThreshold = Number(e.target.value) / 100;
  els.confidenceVal.textContent = `${e.target.value}%`;
});
els.fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
});

els.exportPdfBtn.addEventListener('click', () => {
  if (!MissionReport.exportPrintablePdf(state.reportLog)) showToast('اسمح بالـ Pop-ups لطباعة تقرير PDF');
});
els.exportCsvBtn.addEventListener('click', () => {
  if (!state.reportLog.length) return showToast('الأرشيف فارغ');
  const headers = ['Target', 'Arabic Name', 'Type', 'Category', 'Egypt Price / Safety', 'Time'];
  const lines = state.reportLog.map((r) => [
    r.brand_and_model, r.ar_name, r.entity_type, r.category,
    r.entity_type === 'human' ? (r.safety_profile?.zone_ar || 'Human') : (r.prices_egp?.new_range || ''), r.timestamp
  ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const blob = new Blob(['\uFEFF' + [headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `rover-mission-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
});
els.clearLogBtn.addEventListener('click', () => {
  state.reportLog = [];
  MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);
  renderArchiveTable();
  showToast('تم مسح الأرشيف');
});

function refreshSettingsUi() {
  const key = localStorage.getItem('rover_gemini_key') || '';
  const model = localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash';
  const proxy = localStorage.getItem('rover_proxy_url') || '';
  els.apiKeyInput.value = key;
  els.aiModelSelect.value = model;
  els.proxyUrlInput.value = proxy;
  els.aiKeyDot.classList.toggle('configured', Boolean(key || proxy));
  VoiceAssistant.populateVoiceDropdown();
}

els.settingsBtn.addEventListener('click', () => { refreshSettingsUi(); els.aiSettingsModal.classList.remove('hidden'); });
els.closeSettingsBtn.addEventListener('click', () => els.aiSettingsModal.classList.add('hidden'));
els.aiSettingsModal.addEventListener('click', (e) => { if (e.target === els.aiSettingsModal) els.aiSettingsModal.classList.add('hidden'); });

els.voiceSelect.addEventListener('change', () => {
  localStorage.setItem('rover_ai_voice', els.voiceSelect.value);
});
els.testVoiceBtn.addEventListener('click', () => {
  const k = els.apiKeyInput.value.trim();
  if (k) localStorage.setItem('rover_gemini_key', k);
  localStorage.setItem('rover_ai_voice', els.voiceSelect.value);
  VoiceAssistant.populateVoiceDropdown();
  VoiceAssistant.speak('أهلاً بيك يا هندسة! نظام الرؤية والتحكم في العربية شغال بالصوت المصري الطبيعي وجاهز نبهر الدكاترة يوم المناقشة.');
});

els.saveSettingsBtn.addEventListener('click', () => {
  const k = els.apiKeyInput.value.trim();
  const p = els.proxyUrlInput.value.trim();
  if (k) localStorage.setItem('rover_gemini_key', k); else localStorage.removeItem('rover_gemini_key');
  if (p) localStorage.setItem('rover_proxy_url', p); else localStorage.removeItem('rover_proxy_url');
  localStorage.setItem('rover_gemini_model', els.aiModelSelect.value);
  localStorage.setItem('rover_ai_voice', els.voiceSelect.value);
  refreshSettingsUi();
  els.aiSettingsModal.classList.add('hidden');
  showToast('تم حفظ إعدادات الصوت والذكاء الاصطناعي');
});

els.copyMagicLinkBtn.addEventListener('click', async () => {
  const k = els.apiKeyInput.value.trim() || localStorage.getItem('rover_gemini_key') || '';
  const m = els.aiModelSelect.value || 'gemini-2.5-flash';
  const p = els.proxyUrlInput.value.trim() || localStorage.getItem('rover_proxy_url') || '';
  if (!k && !p) return showToast('أدخل مفتاح Gemini أولاً');
  const magicUrl = `${window.location.origin}${window.location.pathname}#setup=${encodeURIComponent(btoa(JSON.stringify({ k, m, p })))}`;
  try { await navigator.clipboard.writeText(magicUrl); showToast('تم نسخ رابط التشغيل السريع!'); }
  catch { prompt('انسخ الرابط ده:', magicUrl); }
});

els.clearKeyBtn.addEventListener('click', () => {
  localStorage.removeItem('rover_gemini_key');
  localStorage.removeItem('rover_proxy_url');
  refreshSettingsUi();
  showToast('تم مسح الإعدادات');
});

function captureSnapshot(sourceEl, maxDim = 820) {
  const sw = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
  const sh = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  c.getContext('2d').drawImage(sourceEl, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}

function playLockTone() {
  try {
    if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = state.audioCtx.createOscillator(), g = state.audioCtx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(660, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, state.audioCtx.currentTime + 0.14);
    g.gain.setValueAtTime(0.06, state.audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.18);
    osc.connect(g); g.connect(state.audioCtx.destination);
    osc.start(); osc.stop(state.audioCtx.currentTime + 0.18);
  } catch {}
}

function playDangerBeep() {
  try {
    if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = state.audioCtx.createOscillator(), g = state.audioCtx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(520, state.audioCtx.currentTime);
    g.gain.setValueAtTime(0.04, state.audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.22);
    osc.connect(g); g.connect(state.audioCtx.destination);
    osc.start(); osc.stop(state.audioCtx.currentTime + 0.22);
  } catch {}
}

function showStageAlert(msg) { els.stageAlert.textContent = msg; els.stageAlert.classList.remove('hidden'); }
function hideStageAlert() { els.stageAlert.classList.add('hidden'); }
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg; els.toast.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3200);
}

boot();
