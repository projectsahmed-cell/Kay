// ================================================================
// ROVER VISION OS v7.0 — Full Autonomous Vision & VIP Welcome Suite
// ================================================================

const LOCK_DURATION_MS = 2200;
const DETECT_INTERVAL_MS = 160;

const state = {
  model: null,
  activeSource: 'webcam',
  mode: 'STANDBY',
  scanMode: 'universal',
  personaMode: 'witty',
  autoLockOn: true,
  confidenceThreshold: 0.62,
  streamObj: null,
  loopTimer: null,
  espCaptureTimer: null,
  espMode: 'capture',
  espBaseUrl: '',
  espConnected: false,
  espFailCount: 0,

  lockTargetClass: null,
  lockStartTime: 0,
  lockLastSeenTime: 0,
  lockBestPred: null,
  latestHumanStatus: { present: false, count: 0, zone: 'CLEAR', distanceText: '—', actionAr: 'المسار آمن' },
  cooldownUntil: 0,

  currentReport: null,
  activeSceneItemIndex: 0,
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
  espModeSelect: document.getElementById('espModeSelect'),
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

  personaModeSelect: document.getElementById('personaModeSelect'),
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
  dossierCardRoot: document.getElementById('dossierCardRoot'),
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
// 1. Startup & All Modules Init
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

  const savedPersona = localStorage.getItem('rover_persona_mode');
  if (savedPersona && els.personaModeSelect) {
    state.personaMode = savedPersona;
    els.personaModeSelect.value = savedPersona;
  }

  // Self-binding Hardware Guide + VIP People Registry
  if (window.HardwareGuide) HardwareGuide.init(showToast);
  if (window.VIPRegistry) {
    VIPRegistry.init({
      getActiveSourceEl: () => getActiveSourceEl(),
      onToast: showToast,
      onSpeak: (txt) => VoiceAssistant.speak(txt)
    });
  }

  TacticalRadar.init(els.tacticalRadarCanvas);
  MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);

  if (window.PrecisionMode) {
    PrecisionMode.init({
      getActiveSourceEl: () => getActiveSourceEl(),
      getLatestBbox: () => state.lockBestPred?.bbox || null,
      onOpen: () => { clearTimeout(state.loopTimer); RoverControl.stopMove(true); },
      onClose: () => {
        if ((state.activeSource === 'webcam' || state.activeSource === 'rpi') && getActiveSourceEl()) {
          setMode('SCANNING'); scheduleNextTick(); if (state.activeSource === 'rpi' && state.espMode === 'capture') pollNextEspFrame();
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
        report.scene_items = [report];
        state.currentReport = report;
        state.activeSceneItemIndex = 0;
        state.reportLog.unshift(report);
        MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);
        renderSidebarSummary(report);
        renderArchiveTable();
        openTargetDossier(report, 0, true);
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
    try {
      state.model = await cocoSsd.load({ modelUrl: './vendor/model/model.json' });
    } catch {
      state.model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    }
    els.modelDot.className = 'status-dot ready';
    els.modelStatusText.textContent = 'Vision v7 Ready';
    showToast('النظام جاهز! تقدر تضيف صور الدكاترة من أيقونة VIP الذهبية فوق');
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
// 2. USB Camera Selector & Media Sources
// ================================================================
async function populateCameraList(activeDeviceId = null) {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cams = devices.filter((d) => d.kind === 'videoinput');
    if (cams.length <= 1) { els.cameraSelect.classList.add('hidden'); return; }
    els.cameraSelect.innerHTML = cams
      .map((c, idx) => `<option value="${c.deviceId}" ${c.deviceId === activeDeviceId ? 'selected' : ''}>${c.label || `USB Camera ${idx + 1}`}</option>`)
      .join('');
    els.cameraSelect.classList.remove('hidden');
  } catch {}
}

async function startWebcamStream(deviceId = null) {
  if (!state.model) return showToast('انتظر ثواني حتى يكتمل تحميل الموديل...');
  hideStageAlert();
  if (state.streamObj) { state.streamObj.getTracks().forEach((t) => t.stop()); state.streamObj = null; }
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
    updateLockBanner('الرادار نشط — ثبّت على أي شخص أو جهاز للفحص والترحيب...', 0, false);
    scheduleNextTick();
  } catch {
    showStageAlert('تعذر فتح الكاميرا — تأكد من إعطاء الصلاحية للمتصفح.');
  }
}

els.startWebcamBtn.addEventListener('click', () => startWebcamStream(els.cameraSelect.value || null));
els.cameraSelect.addEventListener('change', () => { if (state.streamObj) startWebcamStream(els.cameraSelect.value); });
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
  clearTimeout(state.espCaptureTimer);
  state.espConnected = false;
  state.espFailCount = 0;
  state.espBaseUrl = '';
  els.rpiStreamImg.onload = null;
  els.rpiStreamImg.onerror = null;
  VoiceAssistant.stopSpeaking();
  resetLockState();
  setMode('STANDBY');
  TacticalRadar.updateTargets([], 0, 0);
  HumanSafety.updateLiveSafetyHud({ present: false }, els.humanSafetyPill, els.humanSafetyText);

  if (state.streamObj) { state.streamObj.getTracks().forEach((t) => t.stop()); state.streamObj = null; }
  els.webcamVideo.srcObject = null; els.webcamVideo.classList.add('hidden');
  els.rpiStreamImg.src = ''; els.rpiStreamImg.classList.add('hidden');
  els.testImageEl.src = ''; els.testImageEl.classList.add('hidden');
  els.mediaWrapper.classList.add('hidden'); els.emptyStage.classList.remove('hidden');
  els.lockBanner.classList.add('hidden'); els.analyzingOverlay.classList.add('hidden');
  els.startWebcamBtn.classList.remove('hidden'); els.stopWebcamBtn.classList.add('hidden');
  els.connectRpiBtn.classList.remove('hidden'); els.disconnectRpiBtn.classList.add('hidden');
  els.forceScanBtn.disabled = true;
  ctx.clearRect(0, 0, els.overlayCanvas.width, els.overlayCanvas.height);
}

els.espModeSelect?.addEventListener('change', () => {
  state.espMode = els.espModeSelect.value;
  const cur = (els.rpiUrlInput.value || 'http://192.168.5.1').trim();
  const hostMatch = cur.match(/^(https?:\/\/[^/:]+)/i);
  const host = hostMatch ? hostMatch[1] : 'http://192.168.5.1';
  els.rpiUrlInput.value = state.espMode === 'capture' ? `${host}/capture` : `${host}:81/stream`;
});

function pollNextEspFrame() {
  clearTimeout(state.espCaptureTimer);
  if (!state.espConnected || state.activeSource !== 'rpi' || state.espMode !== 'capture') return;
  if (state.mode !== 'SCANNING' && state.mode !== 'LOCKING') return;
  const sep = state.espBaseUrl.includes('?') ? '&' : '?';
  els.rpiStreamImg.src = `${state.espBaseUrl}${sep}t=${Date.now()}`;
}

els.connectRpiBtn.addEventListener('click', () => {
  if (!state.model) return showToast('انتظر تحميل الموديل أولاً...');
  const url = els.rpiUrlInput.value.trim();
  if (!url) return showToast('أدخل رابط كاميرا ESP32-CAM');

  hideStageAlert();
  clearTimeout(state.espCaptureTimer);
  state.espMode = els.espModeSelect ? els.espModeSelect.value : (/\/capture/i.test(url) ? 'capture' : 'stream');
  state.espBaseUrl = url;
  state.espConnected = false;
  state.espFailCount = 0;

  els.emptyStage.classList.add('hidden');
  els.mediaWrapper.classList.remove('hidden');
  els.rpiStreamImg.classList.remove('hidden');
  els.rpiStreamImg.crossOrigin = 'anonymous';

  els.rpiStreamImg.onload = () => {
    state.espFailCount = 0;
    if (!state.espConnected) {
      state.espConnected = true;
      els.lockBanner.classList.remove('hidden');
      els.connectRpiBtn.classList.add('hidden');
      els.disconnectRpiBtn.classList.remove('hidden');
      els.forceScanBtn.disabled = false;
      setMode('SCANNING');
      updateLockBanner(
        state.espMode === 'capture' ? 'متصل بكاميرا Hiwonder (Frameshots) — الرادار نشط...' : 'متصل بالبث المباشر — الرادار نشط...',
        0,
        false
      );
      scheduleNextTick();
    }
    if (state.espMode === 'capture' && (state.mode === 'SCANNING' || state.mode === 'LOCKING')) {
      state.espCaptureTimer = setTimeout(pollNextEspFrame, 350);
    }
  };

  els.rpiStreamImg.onerror = () => {
    if (state.espConnected && state.espMode === 'capture' && state.espFailCount < 6) {
      state.espFailCount++;
      state.espCaptureTimer = setTimeout(pollNextEspFrame, 750);
      return;
    }
    stopAllSources();
    showStageAlert('فشل الاتصال بالكاميرا! تأكد إن الجهاز شابك على واي فاي الكاميرا وإن الرابط 192.168.5.1/capture صحيح.');
  };

  const sep = url.includes('?') ? '&' : '?';
  els.rpiStreamImg.src = state.espMode === 'capture' ? `${url}${sep}t=${Date.now()}` : url;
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
      await triggerDeepAnalysis(els.testImageEl, null, true);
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
  state.lockTargetClass = null; state.lockStartTime = 0; state.lockLastSeenTime = 0; state.lockBestPred = null;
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
    els.overlayCanvas.width = srcW; els.overlayCanvas.height = srcH;
  }

  try {
    const now = Date.now();
    const raw = await state.model.detect(sourceEl);
    const valid = raw.filter((p) => p.score >= state.confidenceThreshold).sort((a, b) => b.score - a.score);

    TacticalRadar.updateTargets(valid, srcW, srcH);

    const personPreds = valid.filter((p) => p.class === 'person');
    state.latestHumanStatus = HumanSafety.evaluateProximity(personPreds, srcW, srcH);
    HumanSafety.updateLiveSafetyHud(state.latestHumanStatus, els.humanSafetyPill, els.humanSafetyText, playDangerBeep);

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
        const targetAr = target.class === 'person' ? 'شخص / VIP' : 'عنصر / جهاز';
        updateLockBanner(`ثبّت الكاميرا على (${targetAr})... جاري التحقق`, pct, true);

        if (elapsed >= LOCK_DURATION_MS) {
          playLockTone();
          await triggerDeepAnalysis(sourceEl, target, false);
          return;
        }
      } else {
        state.lockTargetClass = target.class;
        state.lockStartTime = now;
        state.lockLastSeenTime = now;
        state.lockBestPred = target;
        setMode('LOCKING');
        drawVisionHud(valid, target, 8);
        updateLockBanner('تم رصد هدف — ثبّت الكاميرا لحظة...', 8, true);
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
          state.autoLockOn ? 'ثبّت الكاميرا على أي شخصية (VIP) أو جهاز أو اضغط فحص فوري...' : 'الوضع اليدوي — اضغط "فحص فوري الآن"',
          0,
          false
        );
      }
    }
  } catch (err) {
    console.error('Tick error:', err);
    if (err.name === 'SecurityError') { stopAllSources(); showStageAlert('خطأ CORS من بث الكاميرا.'); return; }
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
    ctx.fillStyle = color + '14'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = isLocked ? 3.8 : 2.6;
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
// 4. Universal Multi-Object + VIP Face Matching Analysis
// ================================================================
els.forceScanBtn.addEventListener('click', async () => {
  const sourceEl = getActiveSourceEl();
  if (!sourceEl) return showToast('شغّل الكاميرا أو ارفع صورة أولاً');
  playLockTone();
  await triggerDeepAnalysis(sourceEl, null, true);
});

async function triggerDeepAnalysis(sourceEl, hintPred, isManualForce = false) {
  clearTimeout(state.loopTimer);
  RoverControl.stopMove(true);
  setMode('ANALYZING');
  els.analyzingOverlay.classList.remove('hidden');

  const snapshotUrl = captureSnapshot(sourceEl, 1080);
  const apiKey = (localStorage.getItem('rover_gemini_key') || '').trim();
  const proxyUrl = (localStorage.getItem('rover_proxy_url') || '').trim();
  const hasAi = Boolean(apiKey || proxyUrl);
  const vipList = window.VIPRegistry ? VIPRegistry.getAll() : [];

  let primaryReport = null;

  if (hasAi) {
    try {
      const bundle = await SceneAnalyzer.analyzeScene(snapshotUrl, {
        apiKey,
        proxyUrl,
        personaMode: state.personaMode,
        modelPref: localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash',
        vipList
      });

      const items = (bundle.items || []).map((item) => {
        item.isAiVerified = true;
        item.snapshot = snapshotUrl;

        // Check VIP Match!
        if (item.entity_type === 'vip_human' && item.matched_vip_id && window.VIPRegistry) {
          const matchedVip = VIPRegistry.getById(item.matched_vip_id);
          if (matchedVip) {
            return VIPRegistry.buildVipDossier(matchedVip, snapshotUrl, item, state.latestHumanStatus);
          }
        }
        if (item.entity_type === 'human') {
          const hs = state.latestHumanStatus.present
            ? state.latestHumanStatus
            : { present: true, count: 1, zone: 'SAFE', estMeters: 1.5, distanceText: '~1.5m', actionAr: 'تم رصد عنصر بشري وتفعيل الأمان' };
          return HumanSafety.buildHumanDossier(hs, snapshotUrl, item);
        }
        return item;
      });

      // Put matched VIP first if present in multi-object scene!
      items.sort((a, b) => (b.entity_type === 'vip_human' ? 1 : 0) - (a.entity_type === 'vip_human' ? 1 : 0));

      primaryReport = items[0] || SceneAnalyzer.buildUnknownItem();
      primaryReport.scene_items = items;
      primaryReport.scene_summary_ar = bundle.scene_summary_ar || '';
      primaryReport.scene_voice_eg =
        primaryReport.entity_type === 'vip_human'
          ? primaryReport.voice_summary_eg
          : items.length > 1
          ? (bundle.scene_voice_eg || primaryReport.voice_summary_eg)
          : primaryReport.voice_summary_eg;
    } catch (err) {
      console.error('Scene Analysis Error:', err);
      showToast('تعذر الاتصال بـ Gemini — تم التحويل للقاعدة المحلية');
      primaryReport = buildOfflineReport(hintPred, snapshotUrl, isManualForce);
    }
  } else {
    await new Promise((r) => setTimeout(r, 600));
    primaryReport = buildOfflineReport(hintPred, snapshotUrl, isManualForce);
  }

  primaryReport.id = Date.now();
  primaryReport.snapshot = snapshotUrl;
  primaryReport.timestamp = new Date().toLocaleTimeString('en-US', { hour12: true });
  if (!primaryReport.scene_items) primaryReport.scene_items = [primaryReport];

  els.analyzingOverlay.classList.add('hidden');
  state.currentReport = primaryReport;
  state.activeSceneItemIndex = 0;
  state.reportLog.unshift(primaryReport);

  MissionReport.renderAnalyticsWidget(els.analyticsContainer, state.reportLog);
  renderSidebarSummary(primaryReport);
  renderArchiveTable();
  openTargetDossier(primaryReport, 0, true);
}

function buildOfflineReport(hintPred, snapshotUrl, isManualForce) {
  if (!hintPred && isManualForce) {
    const u = SceneAnalyzer.buildUnknownItem(); u.snapshot = snapshotUrl; u.scene_items = [u]; return u;
  }
  if (hintPred && hintPred.class === 'person') {
    const h = HumanSafety.buildHumanDossier(state.latestHumanStatus, snapshotUrl); h.scene_items = [h]; return h;
  }
  const local = getLocalFallbackReport(hintPred?.class || 'unknown'); local.snapshot = snapshotUrl; local.scene_items = [local]; return local;
}

// ================================================================
// 5. Render Royal VIP / Multi-Object / Unknown / Product Dossier
// ================================================================
window.selectSceneItem = function (idx) {
  if (!state.currentReport?.scene_items?.[idx]) return;
  state.activeSceneItemIndex = idx;
  openTargetDossier(state.currentReport, idx, false);
  const item = state.currentReport.scene_items[idx];
  if (item?.voice_summary_eg) VoiceAssistant.speak(item.voice_summary_eg);
};

function openTargetDossier(bundleReport, itemIdx = 0, isInitialOpen = true) {
  setMode('REPORT');
  const items = bundleReport.scene_items?.length ? bundleReport.scene_items : [bundleReport];
  const r = items[itemIdx] || items[0];
  const isVip = r.entity_type === 'vip_human';
  const isHuman = r.entity_type === 'human' || isVip;
  const isUnknown = r.entity_type === 'unknown';

  els.dossierCardRoot?.classList.toggle('vip-royal', isVip);
  els.dossierBadge.className = `dossier-pill ${isVip ? 'vip-gold-pill' : isHuman ? 'human' : ''}`;
  els.dossierBadge.textContent = isVip
    ? '★ VIP RECOGNIZED • ROYAL WELCOME ★'
    : isUnknown
    ? 'HONEST UNKNOWN GATE • ZERO GUESSING'
    : isHuman
    ? 'HUMAN SAFETY PROTOCOL'
    : r.isUltraPrecision
    ? 'ULTRA PRECISION • XAI VERIFIED'
    : items.length > 1
    ? `MULTI-OBJECT SCENE (${items.length} ITEMS)`
    : r.isAiVerified
    ? 'AI VERIFIED DOSSIER'
    : 'LOCAL SPEC DOSSIER';

  els.dossierModelTitle.textContent = r.brand_and_model;

  const multiBarHtml =
    items.length > 1
      ? `<div class="scene-multi-bar">
           <div class="scene-multi-head ar-text">
             <span>تم رصد ${items.length} عناصر في نفس الصورة — اضغط على أي عنصر لعرض تفاصيله:</span>
             <span class="mono">${items.length} OBJECTS</span>
           </div>
           <div class="scene-tabs-wrap">
             ${items
               .map((it, i) => `<button class="scene-item-tab ${i === itemIdx ? 'active' : ''}" onclick="selectSceneItem(${i})"><span class="idx">${i + 1}</span><span>${it.ar_name || it.brand_and_model}</span></button>`)
               .join('')}
           </div>
         </div>`
      : '';

  if (isUnknown) {
    els.dossierBody.innerHTML = `
      ${multiBarHtml}
      <div class="dossier-top-grid">
        <div class="dossier-photo-box"><img src="${bundleReport.snapshot}" alt="Unknown" /><span class="photo-tag" style="color:var(--amber);border-color:var(--amber);">UNIDENTIFIED</span></div>
        <div class="unknown-card ar-text">
          <svg class="unknown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <h3>${r.ar_name}</h3>
          <p>${r.description_ar}</p>
          <div class="voice-quote-box" style="width:100%;text-align:right;"><p class="ar-text">${r.voice_summary_eg}</p></div>
          <div class="tip-banner ar-text" style="width:100%;">${r.buying_tip_eg}</div>
        </div>
      </div>`;
    els.productReportModal.classList.remove('hidden');
    if (isInitialOpen) VoiceAssistant.speak(r.voice_summary_eg);
    return;
  }

  const vipBannerHtml = isVip
    ? `<div class="vip-welcome-banner ar-text">
         ${r.vip_ref_photo ? `<img src="${r.vip_ref_photo}" alt="${r.ar_name}" />` : ''}
         <div>
           <h3>أهلاً وسهلاً بحضرتك — ${r.ar_name}</h3>
           <p><strong>${r.vip_role || ''}</strong>${r.vip_bio ? ` — ${r.vip_bio}` : ''}</p>
         </div>
       </div>`
    : '';

  const specsHtml = Object.entries(r.specs || {}).map(([k, v]) => `<div class="spec-box"><div class="k ar-text">${k}</div><div class="v ar-text">${v}</div></div>`).join('');
  const variantsHtml = (r.variants_and_types || []).map((v) => `<li class="ar-text">${v}</li>`).join('');

  let topMetricsHtml = '', bottomMarketSection = '';
  if (isHuman) {
    const sp = r.safety_profile || {};
    topMetricsHtml = `
      <div class="price-cards-row">
        <div class="price-card ${sp.zone === 'DANGER' ? 'danger-box' : 'highlight'}"><div class="lbl">حالة البروتوكول</div><div class="val ar-text">${sp.zone_ar || 'SAFE'}</div></div>
        <div class="price-card neutral"><div class="lbl">المسافة التقديرية</div><div class="val mono">${sp.distance || '~1.5m'}</div></div>
        <div class="price-card neutral"><div class="lbl">${isVip ? 'التحقق' : 'عدد الأشخاص'}</div><div class="val mono">${isVip ? 'VIP MATCH ★' : (sp.people_count || 1)}</div></div>
      </div>`;
  } else {
    topMetricsHtml = `
      <div class="price-cards-row">
        <div class="price-card highlight"><div class="lbl">متوسط السعر جديد في مصر</div><div class="val mono">${r.prices_egp?.new_range || '—'}</div></div>
        <div class="price-card"><div class="lbl">متوسط السعر مستعمل</div><div class="val mono">${r.prices_egp?.used_range || '—'}</div></div>
        <div class="price-card neutral"><div class="lbl">الفئة</div><div class="val ar-text">${r.prices_egp?.price_tier || r.category}</div></div>
      </div>`;
    const stores = buildEgyptStoreLinks(r.search_query || r.brand_and_model, r.entity_type);
    const placesHtml = (r.physical_places_egypt || []).map((p) => `<li class="ar-text">${p}</li>`).join('');
    const storesHtml = stores.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" class="store-link-btn"><span>${s.name}</span>${ICON_EXT}</a>`).join('');
    if (placesHtml || storesHtml) {
      bottomMarketSection = `
        <div class="d-section">
          <h3 class="ar-text"><span>أماكن البيع والشراء في مصر</span><span class="mono">EGYPT MARKET</span></h3>
          ${placesHtml ? `<ul class="bullet-list" style="margin-bottom:10px;">${placesHtml}</ul>` : ''}
          ${storesHtml ? `<div class="store-links-grid">${storesHtml}</div>` : ''}
        </div>`;
    }
  }

  els.dossierBody.innerHTML = `
    ${multiBarHtml}
    ${vipBannerHtml}
    <div class="dossier-top-grid">
      <div class="dossier-photo-box"><img src="${r.snapshot || bundleReport.snapshot}" alt="${r.brand_and_model}" /><span class="photo-tag">${r.category}</span></div>
      <div class="dossier-overview">
        <div>
          <span class="spec-badge ${isVip ? 'vip' : isHuman ? 'human' : ''}">${r.category}</span>
          <h3 class="ar-text" style="font-size:1.22rem;color:${isVip ? '#fde68a' : isHuman ? '#fca5a5' : 'var(--cyan)'};margin-top:2px;">${r.ar_name}</h3>
          <p class="ar-text" style="font-size:0.86rem;color:#cbd5e1;margin-top:5px;">${r.description_ar}</p>
        </div>
        <div class="voice-quote-box">
          <div class="voice-quote-head ar-text"><span>${isVip ? 'رسالة الترحيب الصوتية بالمصري' : 'التعليق الصوتي بالمصري'}</span><span class="mono">AR-EG VOICE</span></div>
          <p class="ar-text">${r.voice_summary_eg}</p>
        </div>
        ${topMetricsHtml}
      </div>
    </div>

    ${window.PrecisionMode ? PrecisionMode.renderExplainableAiSection(r) : ''}

    <div class="dossier-sections-grid">
      <div class="d-section"><h3 class="ar-text"><span>${isVip ? 'بطاقة تعريف الشخصية' : isHuman ? 'بيانات بروتوكول الأمان' : 'المواصفات والتفاصيل'}</span><span class="mono">SPECS</span></h3><div class="specs-grid">${specsHtml}</div></div>
      <div class="d-section"><h3 class="ar-text"><span>${isHuman ? 'بروتوكول التفاعل والأمان' : 'الأنواع والإصدارات'}</span><span class="mono">DETAILS</span></h3><ul class="bullet-list">${variantsHtml || '<li class="ar-text">—</li>'}</ul></div>
    </div>

    ${!isHuman && (r.pros?.length || r.cons?.length) ? `
    <div class="dossier-sections-grid">
      <div class="d-section"><h3 class="ar-text"><span>أهم المميزات</span><span class="mono emerald">PROS</span></h3><ul class="bullet-list pros">${(r.pros || []).map((x) => `<li class="ar-text">${x}</li>`).join('')}</ul></div>
      <div class="d-section"><h3 class="ar-text"><span>العيوب والملاحظات</span><span class="mono" style="color:#f87171">CONS</span></h3><ul class="bullet-list cons">${(r.cons || []).map((x) => `<li class="ar-text">${x}</li>`).join('')}</ul></div>
    </div>` : ''}

    ${!isHuman && r.alternatives?.length ? `<div class="d-section"><h3 class="ar-text"><span>بدائل مقترحة في مصر</span><span class="mono">ALTERNATIVES</span></h3><ul class="bullet-list">${r.alternatives.map((x) => `<li class="ar-text">${x}</li>`).join('')}</ul></div>` : ''}
    ${!isHuman && r.buying_tip_eg ? `<div class="tip-banner ar-text"><strong>نصيحة ذكية:</strong> ${r.buying_tip_eg}</div>` : ''}
    ${bottomMarketSection}`;

  els.productReportModal.classList.remove('hidden');
  if (isInitialOpen) {
    const voiceText = items.length > 1 && bundleReport.scene_voice_eg ? bundleReport.scene_voice_eg : r.voice_summary_eg;
    VoiceAssistant.speak(voiceText);
  }
}

function renderSidebarSummary(r) {
  els.openFullReportBtn.classList.remove('hidden');
  const isVip = r.entity_type === 'vip_human';
  const isHuman = r.entity_type === 'human';
  const countTag = r.scene_items?.length > 1 ? ` (+${r.scene_items.length - 1})` : '';
  els.inspectorBody.innerHTML = `
    <div class="mini-hero">
      <img src="${r.snapshot}" alt="${r.brand_and_model}" />
      <div>
        <span class="spec-badge ${isVip ? 'vip' : isHuman ? 'human' : ''}">${r.category}${countTag}</span>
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
    const isVip = r.entity_type === 'vip_human';
    const isHuman = r.entity_type === 'human';
    const isUnknown = r.entity_type === 'unknown';
    const extra = r.scene_items?.length > 1 ? ` <span class="spec-badge">+${r.scene_items.length - 1}</span>` : '';
    const metric = isVip
      ? `<span style="color:#fde68a">★ VIP WELCOMED</span>`
      : isUnknown
      ? `<span style="color:#fbbf24">تعذر التعرف</span>`
      : isHuman
      ? `<span style="color:#fca5a5">${r.safety_profile?.zone || 'SAFE'} (${r.safety_profile?.distance || '—'})</span>`
      : `<span class="emerald"><strong>${r.prices_egp?.new_range || '—'}</strong></span>`;
    return `
      <tr>
        <td><img src="${r.snapshot}" class="log-thumb" alt="${r.brand_and_model}" /></td>
        <td><strong>${r.brand_and_model}</strong>${extra}<br/><span class="ar-inline" style="font-size:0.76rem;color:${isVip ? '#fde68a' : 'var(--cyan)'}">${r.ar_name}</span></td>
        <td><span class="spec-badge ${isVip ? 'vip' : isHuman ? 'human' : ''}">${r.category}</span></td>
        <td class="mono">${metric}</td>
        <td class="mono" style="color:var(--text-muted)">${r.timestamp}</td>
        <td><button class="btn ghost small" onclick="reopenReport('${r.id}')">Open</button></td>
      </tr>`;
  }).join('');
}

window.reopenReport = function (id) {
  const item = state.reportLog.find((x) => String(x.id) === String(id));
  if (item) { state.currentReport = item; state.activeSceneItemIndex = 0; openTargetDossier(item, 0, true); }
};

// ================================================================
// 6. Controls, Settings & Exports
// ================================================================
els.openFullReportBtn.addEventListener('click', () => { if (state.currentReport) openTargetDossier(state.currentReport, state.activeSceneItemIndex, false); });
els.replayVoiceBtn.addEventListener('click', () => {
  if (VoiceAssistant.isSpeaking()) VoiceAssistant.stopSpeaking();
  else if (state.currentReport) {
    const activeItem = state.currentReport.scene_items?.[state.activeSceneItemIndex] || state.currentReport;
    VoiceAssistant.speak(activeItem.voice_summary_eg);
  }
});
els.resumeScanBtn.addEventListener('click', () => {
  VoiceAssistant.stopSpeaking();
  els.productReportModal.classList.add('hidden');
  resetLockState();
  state.cooldownUntil = Date.now() + 2800;
  if (state.activeSource === 'webcam' || state.activeSource === 'rpi') { setMode('SCANNING'); scheduleNextTick(); if (state.activeSource === 'rpi' && state.espMode === 'capture') pollNextEspFrame(); }
  else setMode('STANDBY');
});

els.personaModeSelect?.addEventListener('change', (e) => {
  state.personaMode = e.target.value;
  localStorage.setItem('rover_persona_mode', state.personaMode);
  showToast(state.personaMode === 'witty' ? 'وضع الدردشة المصرية المرحة' : 'الوضع الأكاديمي الرسمي للجنة');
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
  const headers = ['Target', 'Arabic Name', 'Type', 'Category', 'Price / VIP Status', 'Time'];
  const lines = state.reportLog.map((r) => [
    r.brand_and_model, r.ar_name, r.entity_type, r.category,
    r.entity_type === 'vip_human' ? `VIP (${r.vip_role})` : r.entity_type === 'human' ? (r.safety_profile?.zone_ar || 'Human') : (r.prices_egp?.new_range || ''), r.timestamp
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

els.voiceSelect.addEventListener('change', () => localStorage.setItem('rover_ai_voice', els.voiceSelect.value));
els.testVoiceBtn.addEventListener('click', () => {
  const k = els.apiKeyInput.value.trim();
  if (k) localStorage.setItem('rover_gemini_key', k);
  localStorage.setItem('rover_ai_voice', els.voiceSelect.value);
  VoiceAssistant.populateVoiceDropdown();
  VoiceAssistant.speak('أهلاً وسهلاً بحضرتك يا هندسة! نظام الرؤية والترحيب بالشخصيات شغال بالصوت المصري الطبيعي وجاهز ليوم المناقشة.');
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
  showToast('تم حفظ الإعدادات بنجاح');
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

function captureSnapshot(sourceEl, maxDim = 1080) {
  const sw = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
  const sh = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  c.getContext('2d').drawImage(sourceEl, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.92);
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
