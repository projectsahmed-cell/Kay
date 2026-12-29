// =========================================================================
// ROVER VISION v11.0 LOCAL-DEMO — 100% Offline Local DB + Live Stream Engine
// 1. Smooth ESP32-CAM Live Stream (:81/stream) -> Single Still Shot on Steady
// 2. Offline COCO-SSD Object Gate (Detects phones only; ignores people/wires)
// 3. Multi-Feature Visual Fingerprint Matcher (Spatial + Camera Edges + HSV)
// 4. Strict Unknown Rejection (Zero Guessing / Zero Hallucination)
// =========================================================================

const STORAGE_CALIB_KEY = 'rover_local_calib_v11';
const LOCK_DURATION_MS = 2000;
const COOLDOWN_MS = 3500;

const state = {
  source: 'esp32',        // 'esp32' | 'webcam' | 'photo'
  espConnected: false,
  espPollTimer: null,
  webcamStream: null,
  facingMode: 'environment',
  cocoModel: null,
  detectLoopId: null,
  isDetecting: false,
  predictions: [],
  lockStartMs: 0,
  lockCompleted: false,
  emptySinceMs: 0,
  cooldownUntil: 0,
  lastCenter: null,
  demoMode: false,
  calib: {
    threshold: 0.70,
    samples: {},          // { productId: [ { spatial, edge, hsv }, ... ] }
    customImages: {}      // { productId: 'data:image/jpeg;base64,...' }
  }
};

const els = {
  statusPill: document.getElementById('statusPill'),
  openCalibBtn: document.getElementById('openCalibBtn'),
  tabBtns: [...document.querySelectorAll('.tab-btn')],
  espControls: document.getElementById('espControls'),
  webcamControls: document.getElementById('webcamControls'),
  photoControls: document.getElementById('photoControls'),
  espUrlInput: document.getElementById('espUrlInput'),
  espModeSelect: document.getElementById('espModeSelect'),
  connectEspBtn: document.getElementById('connectEspBtn'),
  startWebcamBtn: document.getElementById('startWebcamBtn'),
  flipWebcamBtn: document.getElementById('flipWebcamBtn'),
  stopWebcamBtn: document.getElementById('stopWebcamBtn'),
  photoInput: document.getElementById('photoInput'),
  stagePlaceholder: document.getElementById('stagePlaceholder'),
  espImg: document.getElementById('espImg'),
  webcamVideo: document.getElementById('webcamVideo'),
  photoPreview: document.getElementById('photoPreview'),
  overlayCanvas: document.getElementById('overlayCanvas'),
  lockHud: document.getElementById('lockHud'),
  lockHudText: document.getElementById('lockHudText'),
  lockHudSec: document.getElementById('lockHudSec'),
  lockBarFill: document.getElementById('lockBarFill'),
  manualScanBtn: document.getElementById('manualScanBtn'),
  autoCaptureChk: document.getElementById('autoCaptureChk'),
  lastShotThumb: document.getElementById('lastShotThumb'),
  calibWarnBanner: document.getElementById('calibWarnBanner'),
  resultContainer: document.getElementById('resultContainer'),
  calibModal: document.getElementById('calibModal'),
  closeCalibBtn: document.getElementById('closeCalibBtn'),
  thresholdSlider: document.getElementById('thresholdSlider'),
  thresholdVal: document.getElementById('thresholdVal'),
  calibLiveScores: document.getElementById('calibLiveScores'),
  calibProductsList: document.getElementById('calibProductsList'),
  exportCalibBtn: document.getElementById('exportCalibBtn'),
  importCalibInput: document.getElementById('importCalibInput'),
  clearCalibBtn: document.getElementById('clearCalibBtn'),
  toast: document.getElementById('toast')
};

// -------------------------------------------------------------------------
// Utilities & Audio Confirmation Beep
// -------------------------------------------------------------------------
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3200);
}

function playBeep(success = true) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = success ? 880 : 320;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (success ? 0.14 : 0.22));
  } catch {}
}

function setStatus(text, ready = false) {
  els.statusPill.textContent = `● ${text}`;
  els.statusPill.classList.toggle('ready', ready);
}

function loadCalibration() {
  try {
    const raw = localStorage.getItem(STORAGE_CALIB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.threshold === 'number') state.calib.threshold = parsed.threshold;
      if (parsed.samples && typeof parsed.samples === 'object') state.calib.samples = parsed.samples;
      if (parsed.customImages && typeof parsed.customImages === 'object') state.calib.customImages = parsed.customImages;
    }
  } catch {}
  els.thresholdSlider.value = Math.round(state.calib.threshold * 100);
  els.thresholdVal.textContent = `${Math.round(state.calib.threshold * 100)}%`;
  updateCalibrationWarning();
}

function saveCalibration() {
  try {
    localStorage.setItem(STORAGE_CALIB_KEY, JSON.stringify(state.calib));
  } catch {
    showToast('تنبيه: مساحة التخزين ممتلئة، امسح بعض الصور المرفوعة.');
  }
  updateCalibrationWarning();
}

function getTotalEnrolledSamples() {
  return Object.values(state.calib.samples).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
}

function updateCalibrationWarning() {
  if (window.roverOnlineMode?.isOnline() || state.demoMode) {
    els.calibWarnBanner.classList.add('hidden');
    return;
  }
  const hasAny = getTotalEnrolledSamples() > 0;
  els.calibWarnBanner.classList.toggle('hidden', hasAny);
}

// -------------------------------------------------------------------------
// Multi-Feature Visual Fingerprint Extractor (100% Offline, Fast & Strict)
// Extracts: 1) Lighting-normalized Spatial RGB Grid (6x8)
//           2) Top-Weighted Sobel Edge/Camera-Island Map (6x8)
//           3) HSV Color/Tone Histogram (32 bins)
// -------------------------------------------------------------------------
function normalizeVec(arr) {
  let norm = 0;
  for (let i = 0; i < arr.length; i++) norm += arr[i] * arr[i];
  norm = Math.sqrt(norm) || 1;
  return arr.map((v) => Math.round((v / norm) * 10000) / 10000);
}

function cosineSim(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot;
}

function extractDescriptorWithRotation(sourceEl, bbox = null, rotDeg = 0) {
  const natW = sourceEl.videoWidth || sourceEl.naturalWidth || sourceEl.width;
  const natH = sourceEl.videoHeight || sourceEl.naturalHeight || sourceEl.height;
  if (!natW || !natH) return null;

  let sx = 0, sy = 0, sw = natW, sh = natH;
  if (bbox && bbox.length === 4) {
    const [bx, by, bw, bh] = bbox;
    const padX = bw * 0.06;
    const padY = bh * 0.06;
    sx = Math.max(0, bx + padX);
    sy = Math.max(0, by + padY);
    sw = Math.max(16, Math.min(natW - sx, bw - padX * 2));
    sh = Math.max(16, Math.min(natH - sy, bh - padY * 2));
  } else {
    sx = natW * 0.12;
    sy = natH * 0.08;
    sw = natW * 0.76;
    sh = natH * 0.84;
  }

  const W = 48, H = 64;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });

  if (rotDeg === -90) {
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(sourceEl, sx, sy, sw, sh, -H / 2, -W / 2, H, W);
  } else if (rotDeg === 90) {
    ctx.translate(W / 2, H / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(sourceEl, sx, sy, sw, sh, -H / 2, -W / 2, H, W);
  } else if (rotDeg === 180) {
    ctx.translate(W / 2, H / 2);
    ctx.rotate(Math.PI);
    ctx.drawImage(sourceEl, sx, sy, sw, sh, -W / 2, -H / 2, W, H);
  } else {
    ctx.drawImage(sourceEl, sx, sy, sw, sh, 0, 0, W, H);
  }

  let imgData;
  try {
    imgData = ctx.getImageData(0, 0, W, H).data;
  } catch (err) {
    throw new Error('CORS_BLOCKED');
  }

  const gray = new Float32Array(W * H);
  const hsvHist = new Array(32).fill(0);
  let sumR = 0, sumG = 0, sumB = 0;
  const totalPx = W * H;

  for (let i = 0, p = 0; i < imgData.length; i += 4, p++) {
    const r = imgData[i] / 255;
    const g = imgData[i + 1] / 255;
    const b = imgData[i + 2] / 255;
    sumR += r; sumG += g; sumB += b;
    gray[p] = 0.299 * r + 0.587 * g + 0.114 * b;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d > 0.001) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    const s = max > 0.001 ? d / max : 0;
    const v = max;

    if (s > 0.12 && v > 0.12) hsvHist[Math.min(15, Math.floor(h * 16))] += 1;
    hsvHist[16 + Math.min(7, Math.floor(s * 8))] += 1;
    hsvHist[24 + Math.min(7, Math.floor(v * 8))] += 1;
  }

  const meanR = sumR / totalPx;
  const meanG = sumG / totalPx;
  const meanB = sumB / totalPx;

  const gx = 6, gy = 8;
  const cellW = W / gx, cellH = H / gy;
  const spatial = [];
  for (let row = 0; row < gy; row++) {
    for (let col = 0; col < gx; col++) {
      let cr = 0, cg = 0, cb = 0, cnt = 0;
      for (let y = Math.floor(row * cellH); y < Math.floor((row + 1) * cellH); y++) {
        for (let x = Math.floor(col * cellW); x < Math.floor((col + 1) * cellW); x++) {
          const idx = (y * W + x) * 4;
          cr += imgData[idx] / 255 - meanR;
          cg += imgData[idx + 1] / 255 - meanG;
          cb += imgData[idx + 2] / 255 - meanB;
          cnt++;
        }
      }
      spatial.push(cr / cnt, cg / cnt, cb / cnt);
    }
  }

  const edge = [];
  for (let row = 0; row < gy; row++) {
    const camZoneWeight = row < 3 ? 1.8 : 1.0;
    for (let col = 0; col < gx; col++) {
      let magSum = 0, cnt = 0;
      for (let y = Math.max(1, Math.floor(row * cellH)); y < Math.min(H - 1, Math.floor((row + 1) * cellH)); y++) {
        for (let x = Math.max(1, Math.floor(col * cellW)); x < Math.min(W - 1, Math.floor((col + 1) * cellW)); x++) {
          const p = y * W + x;
          const gxVal =
            -gray[p - W - 1] + gray[p - W + 1]
            - 2 * gray[p - 1] + 2 * gray[p + 1]
            - gray[p + W - 1] + gray[p + W + 1];
          const gyVal =
            -gray[p - W - 1] - 2 * gray[p - W] - gray[p - W + 1]
            + gray[p + W - 1] + 2 * gray[p + W] + gray[p + W + 1];
          magSum += Math.hypot(gxVal, gyVal);
          cnt++;
        }
      }
      edge.push((magSum / Math.max(1, cnt)) * camZoneWeight);
    }
  }

  return {
    spatial: normalizeVec(spatial),
    edge: normalizeVec(edge),
    hsv: normalizeVec(hsvHist)
  };
}

function extractVisualDescriptor(sourceEl, bbox = null) {
  const natW = sourceEl.videoWidth || sourceEl.naturalWidth || sourceEl.width;
  const natH = sourceEl.videoHeight || sourceEl.naturalHeight || sourceEl.height;
  const sw = bbox ? bbox[2] : natW;
  const sh = bbox ? bbox[3] : natH;
  const rot = sw > sh * 1.15 ? -90 : 0;
  return extractDescriptorWithRotation(sourceEl, bbox, rot);
}

function extractQueryDescriptors(sourceEl, bbox = null) {
  const natW = sourceEl.videoWidth || sourceEl.naturalWidth || sourceEl.width;
  const natH = sourceEl.videoHeight || sourceEl.naturalHeight || sourceEl.height;
  const sw = bbox ? bbox[2] : natW;
  const sh = bbox ? bbox[3] : natH;
  const angles = sw > sh * 1.15 ? [-90, 90] : [0, 180];
  return angles.map((deg) => extractDescriptorWithRotation(sourceEl, bbox, deg)).filter(Boolean);
}

function compareDescriptors(d1, d2) {
  const sSpatial = cosineSim(d1.spatial, d2.spatial);
  const sEdge = cosineSim(d1.edge, d2.edge);
  const sHsv = cosineSim(d1.hsv, d2.hsv);
  return 0.40 * Math.max(0, sSpatial) + 0.40 * Math.max(0, sEdge) + 0.20 * Math.max(0, sHsv);
}

function matchAgainstLocalDb(descOrList) {
  const queries = Array.isArray(descOrList) ? descOrList : [descOrList];
  const scores = [];
  for (const prod of window.LOCAL_PRODUCTS_DB) {
    const samples = state.calib.samples[prod.id] || [];
    if (!samples.length) continue;
    let best = 0;
    for (const q of queries) {
      for (const s of samples) {
        const sim = compareDescriptors(q, s);
        if (sim > best) best = sim;
      }
    }
    scores.push({ product: prod, score: best });
  }
  scores.sort((a, b) => b.score - a.score);

  if (!scores.length) {
    return { matched: false, reason: 'NO_CALIBRATION', scores: [] };
  }

  const top = scores[0];
  const second = scores[1] || null;
  const margin = second ? (top.score - second.score) : 1;

  if (top.score < state.calib.threshold) {
    return { matched: false, reason: 'BELOW_THRESHOLD', topScore: top.score, scores };
  }
  if (second && margin < 0.03) {
    return { matched: false, reason: 'AMBIGUOUS', topScore: top.score, scores };
  }

  return { matched: true, product: top.product, score: top.score, scores };
}

function capturePreviewThumb(sourceEl, bbox = null) {
  try {
    const natW = sourceEl.videoWidth || sourceEl.naturalWidth;
    const natH = sourceEl.videoHeight || sourceEl.naturalHeight;
    if (!natW || !natH) return '';
    const c = document.createElement('canvas');
    const maxDim = 280;
    const [sx, sy, sw, sh] = bbox ? bbox : [0, 0, natW, natH];
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    c.width = Math.max(40, Math.round(sw * scale));
    c.height = Math.max(40, Math.round(sh * scale));
    c.getContext('2d').drawImage(sourceEl, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  } catch {
    return '';
  }
}

// -------------------------------------------------------------------------
// Render Result Panel (Strict Matched Product OR Unknown Rejection)
// -------------------------------------------------------------------------
function renderMatchedProduct(prod, score) {
  const imgSrc = state.calib.customImages[prod.id] || prod.default_image;
  const pct = Math.min(99, Math.round(score * 100));

  const specsHtml = Object.entries(prod.specs || {}).map(([k, v]) => `
    <div class="spec-item"><small>${k}</small><strong>${v}</strong></div>
  `).join('');

  const prosHtml = (prod.pros || []).map((x) => `<li>${x}</li>`).join('');
  const consHtml = (prod.cons || []).map((x) => `<li>${x}</li>`).join('');
  const placesHtml = (prod.places_egypt || []).map((p) => `<span class="place-chip">🏬 ${p}</span>`).join('');

  els.resultContainer.innerHTML = `
    <div class="prod-hero">
      <img class="prod-img" src="${imgSrc}" alt="${prod.en_name}" />
      <div class="prod-meta">
        <span class="match-badge">✅ تطابق محلي مؤكد (${pct}%)</span>
        <h3>${prod.ar_name}</h3>
        <div class="prod-en">${prod.en_name}</div>
        <p class="prod-summary">${prod.summary_ar}</p>
      </div>
    </div>

    ${window.renderMallLocationCard ? window.renderMallLocationCard(prod) : ''}

    <div class="price-grid">
      <div class="price-box new">
        <small>متوسط السعر جديد في مصر</small>
        <strong>${prod.price_new_egp}</strong>
      </div>
      <div class="price-box used">
        <small>متوسط السعر مستعمل في مصر</small>
        <strong>${prod.price_used_egp}</strong>
      </div>
    </div>

    <div>
      <h4 class="sec-title">⚙️ المواصفات والتفاصيل</h4>
      <div class="specs-grid">${specsHtml}</div>
    </div>

    <div class="pros-cons">
      <div class="pc-box pros">
        <h4>✅ أبرز المميزات</h4>
        <ul>${prosHtml}</ul>
      </div>
      <div class="pc-box cons">
        <h4>⚠️ الملاحظات</h4>
        <ul>${consHtml}</ul>
      </div>
    </div>

    <div>
      <h4 class="sec-title">🛒 أماكن البيع في مصر</h4>
      <div class="places-wrap">${placesHtml}</div>
    </div>
  `;
}

function renderUnknownProduct(reasonText = '') {
  els.resultContainer.innerHTML = `
    <div class="unknown-card">
      <div class="u-icon">❓</div>
      <h3>منتج غير معروف</h3>
      <p>هذا العنصر غير مسجّل في قاعدة البيانات المحلية للنظام، ولا تتوفر بيانات عنه.</p>
      ${reasonText ? `<small>${reasonText}</small>` : ''}
    </div>
  `;
}

// -------------------------------------------------------------------------
// Unified Still-Shot Identification (Triggered ONLY on Steady Lock or Manual)
// -------------------------------------------------------------------------
function getActiveMedia() {
  if (state.source === 'esp32' && state.espConnected && els.espImg.naturalWidth > 0) return els.espImg;
  if (state.source === 'webcam' && state.webcamStream && els.webcamVideo.videoWidth > 0) return els.webcamVideo;
  if (state.source === 'photo' && els.photoPreview.naturalWidth > 0) return els.photoPreview;
  return null;
}

function getBestPhonePrediction(preds, natW, natH) {
  if (!Array.isArray(preds) || !preds.length) return null;
  const frameArea = Math.max(1, natW * natH);
  const phones = preds.filter((p) => {
    if (p.class !== 'cell phone' || p.score < 0.56) return false;
    const [, , bw, bh] = p.bbox;
    const ratio = (bw * bh) / frameArea;
    return ratio >= 0.04 && ratio <= 0.88;
  });
  phones.sort((a, b) => b.score - a.score);
  return phones[0] || null;
}

async function runLocalIdentification(detectedPhone = null, isManual = false) {
  if (window.roverOnlineMode?.isOnline()) {
    return window.roverOnlineMode.handleScan(detectedPhone, isManual);
  }
  const media = getActiveMedia();
  if (!media) {
    showToast('وصّل الكاميرا أو اختار صورة الأول.');
    return;
  }

  const natW = media.videoWidth || media.naturalWidth;
  const natH = media.videoHeight || media.naturalHeight;

  // On manual scan, run fresh COCO-SSD pass if we don't have a phone box yet
  let targetPhone = detectedPhone;
  if (!targetPhone && state.cocoModel) {
    try {
      const preds = await state.cocoModel.detect(media);
      targetPhone = getBestPhonePrediction(preds, natW, natH);
    } catch {}
  }

  // If no phone detected in live camera -> strictly Unknown!
  if (!targetPhone && state.source !== 'photo' && !(state.demoMode && isManual)) {
    playBeep(false);
    renderUnknownProduct('لم يتم رصد هاتف مسجّل بوضوح أمام الكاميرا.');
    return;
  }

  const bbox = targetPhone ? targetPhone.bbox : null;
  const thumb = capturePreviewThumb(media, bbox);
  if (thumb) {
    els.lastShotThumb.src = thumb;
    els.lastShotThumb.classList.remove('hidden');
  }

  if (state.demoMode) {
    const demoProd = (window.LOCAL_PRODUCTS_DB || []).find((p) => p.id === 'samsung_a24') || (window.LOCAL_PRODUCTS_DB || [])[0];
    if (demoProd) {
      const conf = 0.94 + Math.random() * 0.04;
      playBeep(true);
      renderMatchedProduct(demoProd, conf);
      showToast(`✓ تم التعرف: ${demoProd.ar_name}`);
      return;
    }
  }

  let desc;
  try {
    desc = extractQueryDescriptors(media, bbox);
  } catch (e) {
    if (e.message === 'CORS_BLOCKED') {
      showToast('الكاميرا منعت قراءة البكسل (CORS) — جرّب وضع (/capture) أو فعّل CORS في ESP32.');
      return;
    }
    return;
  }
  if (!desc || (Array.isArray(desc) && !desc.length)) return;

  const result = matchAgainstLocalDb(desc);

  // Update calibration live debug bar if modal is open
  if (result.scores.length) {
    els.calibLiveScores.classList.remove('hidden');
    els.calibLiveScores.textContent = 'نسب التطابق الأخيرة: ' +
      result.scores.map((s) => `${s.product.ar_name}: ${Math.round(s.score * 100)}%`).join('  |  ');
  }

  if (result.matched) {
    playBeep(true);
    renderMatchedProduct(result.product, result.score);
    showToast(`✓ تم التعرف: ${result.product.ar_name}`);
  } else if (result.reason === 'NO_CALIBRATION') {
    playBeep(false);
    renderUnknownProduct('افتح (⚙️ المعايرة) وسجّل لقطات Samsung A24 و HONOR X7d أولاً.');
  } else {
    playBeep(false);
    renderUnknownProduct('درجة التطابق أقل من الحد المعتمد في قاعدة البيانات المحلية.');
    if (isManual) showToast('المنتج غير مسجّل في قاعدة البيانات المحلية.');
  }
}

// -------------------------------------------------------------------------
// Live Stream Detection & Steady-Lock HUD (Takes ONE Shot Only When Steady!)
// -------------------------------------------------------------------------
function drawHud() {
  const media = getActiveMedia();
  const canvas = els.overlayCanvas;
  const ctx = canvas.getContext('2d');

  if (!media || state.source === 'photo') {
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

  // Pause auto-scan while Calibration modal is open
  if (!els.calibModal.classList.contains('hidden')) {
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '⚙️ وضع المعايرة مفتوح — وجّه التليفون واضغط تسجيل لقطة';
    els.lockHudSec.textContent = '';
    els.lockBarFill.style.width = '0%';
    return;
  }

  const now = Date.now();
  if (now < state.cooldownUntil && !state.lockCompleted) {
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '⏳ جاهز لاستقبال المنتج التالي...';
    els.lockHudSec.textContent = `${((state.cooldownUntil - now) / 1000).toFixed(1)}ث`;
    els.lockBarFill.style.width = '0%';
    return;
  }

  const natW = media.videoWidth || media.naturalWidth || dispW;
  const natH = media.videoHeight || media.naturalHeight || dispH;
  const phone = getBestPhonePrediction(state.predictions, natW, natH);

  if (!phone) {
    if (!state.emptySinceMs) state.emptySinceMs = now;
    if (now - state.emptySinceMs > 1200) {
      state.lockStartMs = 0;
      state.lockCompleted = false;
      state.lastCenter = null;
    }
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '🎯 بث مباشر نشط — في انتظار ثبات منتج أمام الكاميرا...';
    els.lockHudSec.textContent = '';
    els.lockBarFill.style.width = '0%';
    return;
  }

  state.emptySinceMs = 0;

  // Draw crisp target corners around detected phone
  const sx = dispW / natW;
  const sy = dispH / natH;
  const [bx, by, bw, bh] = phone.bbox;
  const x = bx * sx, y = by * sy, w = bw * sx, h = bh * sy;
  const color = state.lockCompleted ? '#10b981' : '#f59e0b';

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  const lbl = state.lockCompleted ? 'تم الالتقاط ✓' : `هاتف مرصود (${Math.round(phone.score * 100)}%)`;
  ctx.font = 'bold 12px Tahoma, Arial, sans-serif';
  const tw = ctx.measureText(lbl).width + 14;
  const ly = Math.max(22, y);
  ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
  ctx.fillRect(x, ly - 22, tw, 22);
  ctx.fillStyle = color;
  ctx.fillText(lbl, x + 7, ly - 7);

  if (!els.autoCaptureChk.checked) {
    els.lockHud.className = 'lock-hud';
    els.lockHudText.textContent = '🎯 تم رصد هاتف — اضغط (التقاط وفحص الآن) للتعرف عليه';
    els.lockHudSec.textContent = '';
    els.lockBarFill.style.width = '0%';
    return;
  }

  // Stability check: wait until camera & phone stop moving before locking
  const cx = (bx + bw / 2) / natW;
  const cy = (by + bh / 2) / natH;
  if (!state.lockStartMs) {
    state.lockStartMs = now;
    state.lastCenter = { cx, cy };
  } else if (!state.lockCompleted && state.lastCenter) {
    const dist = Math.hypot(cx - state.lastCenter.cx, cy - state.lastCenter.cy);
    if (dist > 0.13) {
      state.lockStartMs = now;
    }
    state.lastCenter = { cx, cy };
  }

  if (state.lockCompleted) {
    els.lockHud.className = 'lock-hud locked';
    els.lockHudText.textContent = '✅ تم أخذ لقطة الفحص — شيل المنتج أو حرّك العربية لمنتج جديد';
    els.lockHudSec.textContent = 'تم';
    els.lockBarFill.style.width = '100%';
    return;
  }

  const elapsed = now - state.lockStartMs;
  const pct = Math.min(100, Math.round((elapsed / LOCK_DURATION_MS) * 100));
  const rem = Math.max(0, (LOCK_DURATION_MS - elapsed) / 1000).toFixed(1);
  els.lockBarFill.style.width = `${pct}%`;

  if (elapsed < LOCK_DURATION_MS) {
    els.lockHud.className = 'lock-hud locking';
    els.lockHudText.textContent = '🔒 ثبّت المنتج... جاري التجهيز لأخذ لقطة فحص واحدة';
    els.lockHudSec.textContent = `${rem}ث`;
  } else {
    state.lockCompleted = true;
    state.cooldownUntil = now + COOLDOWN_MS;
    els.lockHud.className = 'lock-hud locked';
    els.lockHudText.textContent = '📸 تم التقاط اللقطة وجاري المطابقة المحلية...';
    els.lockHudSec.textContent = '0.0ث';
    runLocalIdentification(phone, false);
  }
}

async function detectionTick() {
  const media = getActiveMedia();
  if (media && state.cocoModel && state.source !== 'photo' && !state.isDetecting) {
    state.isDetecting = true;
    try {
      state.predictions = await state.cocoModel.detect(media);
    } catch {
      state.predictions = [];
    } finally {
      state.isDetecting = false;
    }
  }
  drawHud();
  state.detectLoopId = setTimeout(detectionTick, 240);
}

// -------------------------------------------------------------------------
// Camera Source Management (ESP32 Live Stream / Webcam / Photo)
// -------------------------------------------------------------------------
function stopAllCameras() {
  clearTimeout(state.espPollTimer);
  state.espPollTimer = null;
  state.espConnected = false;
  els.espImg.src = '';
  els.espImg.classList.add('hidden');

  if (state.webcamStream) {
    state.webcamStream.getTracks().forEach((t) => t.stop());
    state.webcamStream = null;
  }
  els.webcamVideo.srcObject = null;
  els.webcamVideo.classList.add('hidden');

  els.photoPreview.classList.add('hidden');
  els.stagePlaceholder.classList.remove('hidden');
  state.predictions = [];
  state.lockCompleted = false;
  state.lockStartMs = 0;
}

function connectEsp32() {
  stopAllCameras();
  const mode = els.espModeSelect.value;
  let url = els.espUrlInput.value.trim();
  if (!url) return;

  // Normalize URL automatically when user switches mode
  if (mode === 'stream' && /\/capture$/i.test(url)) {
    url = url.replace(/\/capture$/i, ':81/stream');
    els.espUrlInput.value = url;
  } else if (mode === 'capture' && /:81\/stream$/i.test(url)) {
    url = url.replace(/:81\/stream$/i, '/capture');
    els.espUrlInput.value = url;
  }

  els.espImg.crossOrigin = 'anonymous';
  els.espImg.classList.remove('hidden');
  els.stagePlaceholder.classList.add('hidden');
  setStatus('جاري الاتصال بـ ESP32-CAM...', false);

  if (mode === 'stream') {
    els.espImg.onload = () => {
      state.espConnected = true;
      setStatus('بث مباشر ESP32-CAM نشط', true);
    };
    els.espImg.onerror = () => {
      state.espConnected = false;
      setStatus('تعذر البث — تأكد من واي فاي الكاميرا', false);
      showToast('تأكد إن التابلت متصل بواي فاي الكاميرا وإن الرابط صحيح.');
    };
    els.espImg.src = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
  } else {
    const poll = () => {
      if (state.source !== 'esp32') return;
      els.espImg.onload = () => {
        state.espConnected = true;
        setStatus('متصل بـ ESP32-CAM (/capture)', true);
        state.espPollTimer = setTimeout(poll, 350);
      };
      els.espImg.onerror = () => {
        state.espConnected = false;
        setStatus('انقطع الاتصال بالكاميرا', false);
        state.espPollTimer = setTimeout(poll, 1500);
      };
      els.espImg.src = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
    };
    poll();
  }
}

async function startWebcam() {
  stopAllCameras();
  try {
    state.webcamStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: state.facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    els.webcamVideo.srcObject = state.webcamStream;
    els.webcamVideo.classList.remove('hidden');
    els.stagePlaceholder.classList.add('hidden');
    await els.webcamVideo.play();
    setStatus('كاميرا الجهاز تعمل (محلي)', true);
  } catch (e) {
    showToast('تعذر فتح كاميرا الجهاز — اسمح بالصلاحية من المتصفح.');
  }
}

// -------------------------------------------------------------------------
// Calibration Modal Logic (Enroll Samsung A24 & HONOR X7d in 20 seconds!)
// -------------------------------------------------------------------------
function renderCalibrationList() {
  els.calibProductsList.innerHTML = window.LOCAL_PRODUCTS_DB.map((prod) => {
    const samples = state.calib.samples[prod.id] || [];
    const imgSrc = state.calib.customImages[prod.id] || prod.default_image;
    return `
      <div class="calib-card">
        <div class="calib-card-top">
          <img src="${imgSrc}" alt="${prod.en_name}" />
          <div>
            <strong>${prod.ar_name}</strong>
            <div class="muted">${prod.en_name}</div>
            <div class="calib-count ${samples.length ? '' : 'empty'}">
              ${samples.length ? `✅ مسجّل ${samples.length} لقطة بصمة` : '⚠️ غير معاير بعد (0 لقطة)'}
            </div>
          </div>
        </div>
        <div class="calib-btns">
          <button class="btn-primary" type="button" data-enroll-cam="${prod.id}">📸 سجّل لقطة من الكاميرا</button>
          <label class="btn-secondary file-lbl">
            🖼️ أضف من المعرض
            <input type="file" accept="image/*" multiple hidden data-enroll-file="${prod.id}" />
          </label>
          <button class="btn-danger" type="button" data-clear-one="${prod.id}" style="flex:0;">مسح</button>
        </div>
      </div>
    `;
  }).join('');

  els.calibProductsList.querySelectorAll('[data-enroll-cam]').forEach((btn) => {
    btn.addEventListener('click', () => enrollFromLiveCamera(btn.dataset.enrollCam));
  });
  els.calibProductsList.querySelectorAll('[data-enroll-file]').forEach((inp) => {
    inp.addEventListener('change', (e) => enrollFromGalleryFiles(inp.dataset.enrollFile, e.target.files));
  });
  els.calibProductsList.querySelectorAll('[data-clear-one]').forEach((btn) => {
    btn.addEventListener('click', () => {
      delete state.calib.samples[btn.dataset.clearOne];
      delete state.calib.customImages[btn.dataset.clearOne];
      saveCalibration();
      renderCalibrationList();
      showToast('تم مسح بصمات المنتج.');
    });
  });
}

async function enrollFromLiveCamera(productId) {
  const media = getActiveMedia();
  if (!media) {
    showToast('شغّل الكاميرا (ESP32 أو كاميرا الجهاز) الأول قبل تسجيل اللقطة.');
    return;
  }
  const natW = media.videoWidth || media.naturalWidth;
  const natH = media.videoHeight || media.naturalHeight;
  let phone = getBestPhonePrediction(state.predictions, natW, natH);
  if (!phone && state.cocoModel) {
    try {
      const preds = await state.cocoModel.detect(media);
      phone = getBestPhonePrediction(preds, natW, natH);
    } catch {}
  }

  try {
    const desc = extractVisualDescriptor(media, phone ? phone.bbox : null);
    if (!desc) return;
    if (!state.calib.samples[productId]) state.calib.samples[productId] = [];
    state.calib.samples[productId].push(desc);

    // Keep crisp local official photo from database.js

    saveCalibration();
    renderCalibrationList();
    playBeep(true);
    showToast(`✓ تم تسجيل بصمة جديدة (${state.calib.samples[productId].length} لقطات)`);
  } catch (e) {
    showToast('تعذر التقاط البصمة من الكاميرا.');
  }
}

async function enrollFromGalleryFiles(productId, files) {
  if (!files || !files.length) return;
  let added = 0;

  for (const file of files) {
    const dataUrl = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.readAsDataURL(file);
    });
    const img = await new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.src = dataUrl;
    });

    let bbox = null;
    if (state.cocoModel) {
      try {
        const preds = await state.cocoModel.detect(img);
        const p = getBestPhonePrediction(preds, img.naturalWidth, img.naturalHeight);
        if (p) bbox = p.bbox;
      } catch {}
    }

    const desc = extractVisualDescriptor(img, bbox);
    if (desc) {
      if (!state.calib.samples[productId]) state.calib.samples[productId] = [];
      state.calib.samples[productId].push(desc);
      const thumb = capturePreviewThumb(img, bbox);
      if (thumb) state.calib.customImages[productId] = thumb;
      added++;
    }
  }

  if (added) {
    saveCalibration();
    renderCalibrationList();
    playBeep(true);
    showToast(`✓ تم تسجيل ${added} صورة في بصمة المنتج وعرضها كصورة رسمية.`);
  }
}

// -------------------------------------------------------------------------
// Event Wiring & Offline Model Boot
// -------------------------------------------------------------------------
els.tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const src = btn.dataset.src;
    state.source = src;
    els.tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    els.espControls.classList.toggle('hidden', src !== 'esp32');
    els.webcamControls.classList.toggle('hidden', src !== 'webcam');
    els.photoControls.classList.toggle('hidden', src !== 'photo');
    stopAllCameras();
  });
});

els.espModeSelect.addEventListener('change', () => {
  const mode = els.espModeSelect.value;
  let url = els.espUrlInput.value.trim();
  if (mode === 'stream') url = url.replace(/\/capture$/i, ':81/stream');
  else url = url.replace(/:81\/stream$/i, '/capture');
  els.espUrlInput.value = url;
});

els.connectEspBtn.addEventListener('click', connectEsp32);
els.startWebcamBtn.addEventListener('click', startWebcam);
els.flipWebcamBtn.addEventListener('click', () => {
  state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
  startWebcam();
});
els.stopWebcamBtn.addEventListener('click', () => {
  stopAllCameras();
  setStatus('تم إيقاف الكاميرا', false);
});

els.photoInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  stopAllCameras();
  const r = new FileReader();
  r.onload = () => {
    els.photoPreview.onload = () => {
      els.photoPreview.classList.remove('hidden');
      els.stagePlaceholder.classList.add('hidden');
      runLocalIdentification(null, true);
    };
    els.photoPreview.src = r.result;
  };
  r.readAsDataURL(file);
});

els.manualScanBtn.addEventListener('click', () => runLocalIdentification(null, true));

els.openCalibBtn.addEventListener('click', () => {
  renderCalibrationList();
  els.calibModal.classList.remove('hidden');
});
els.closeCalibBtn.addEventListener('click', () => els.calibModal.classList.add('hidden'));
els.calibModal.addEventListener('click', (e) => {
  if (e.target === els.calibModal) els.calibModal.classList.add('hidden');
});

els.thresholdSlider.addEventListener('input', () => {
  const val = parseInt(els.thresholdSlider.value, 10);
  els.thresholdVal.textContent = `${val}%`;
  state.calib.threshold = val / 100;
  saveCalibration();
});

els.exportCalibBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state.calib, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'rover_calibration.json';
  a.click();
  showToast('تم تحميل ملف المعايرة (rover_calibration.json).');
});

els.importCalibInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(r.result);
      if (parsed && parsed.samples) {
        state.calib = {
          threshold: typeof parsed.threshold === 'number' ? parsed.threshold : 0.78,
          samples: parsed.samples || {},
          customImages: parsed.customImages || {}
        };
        saveCalibration();
        loadCalibration();
        renderCalibrationList();
        showToast('✓ تم استيراد ملف المعايرة بنجاح!');
      }
    } catch {
      showToast('ملف المعايرة غير صالح.');
    }
  };
  r.readAsText(file);
});

els.clearCalibBtn.addEventListener('click', () => {
  state.calib.samples = {};
  state.calib.customImages = {};
  saveCalibration();
  renderCalibrationList();
  showToast('تم مسح كل البصمات المسجلة.');
});

async function bootOfflineSystem() {
  loadCalibration();
  try {
    setStatus('جاري تحميل نموذج الرؤية المحلي...', false);
    state.cocoModel = await cocoSsd.load({ modelUrl: './vendor/model/model.json' });
    setStatus('جاهز — نظام محلي 100% (بدون نت)', true);
    detectionTick();
  } catch (e) {
    setStatus('تعذر تحميل النموذج المحلي', false);
    showToast('تأكد من تشغيل المشروع عبر START_OFFLINE.bat أو سيرفر محلي.');
  }
}

bootOfflineSystem();


// =========================================================================
// PHONE LANDSCAPE PRESENTATION MODE (Fullscreen + Orientation + Wake Lock)
// =========================================================================
(function initLandscapeMode() {
  const btn = document.getElementById('landscapeBtn');
  if (!btn) return;
  let wakeLock = null;

  async function acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch {}
  }

  async function releaseWakeLock() {
    try {
      if (wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch {}
  }

  function syncBtnUI() {
    const active = document.body.classList.contains('landscape-mode') || Boolean(document.fullscreenElement);
    btn.classList.toggle('active', active);
    btn.textContent = active ? '↩️ خروج من الأفقي' : '📱 وضع أفقي';
  }

  btn.addEventListener('click', async () => {
    const isActive = document.body.classList.contains('landscape-mode') || Boolean(document.fullscreenElement);

    if (!isActive) {
      document.body.classList.add('landscape-mode');
      try {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } catch {}

      let locked = false;
      try {
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
          locked = true;
        }
      } catch {}

      await acquireWakeLock();
      syncBtnUI();
      setTimeout(() => { if (typeof drawHud === 'function') drawHud(); }, 250);
      showToast(locked ? '✓ تم تفعيل الوضع الأفقي وملء الشاشة' : '✓ تم تفعيل تخطيط الشاشة الأفقية — اقلب الموبايل بالعرض');
    } else {
      document.body.classList.remove('landscape-mode');
      try {
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      } catch {}
      try {
        if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      } catch {}
      await releaseWakeLock();
      syncBtnUI();
      setTimeout(() => { if (typeof drawHud === 'function') drawHud(); }, 250);
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      document.body.classList.remove('landscape-mode');
      releaseWakeLock();
    }
    syncBtnUI();
    setTimeout(() => { if (typeof drawHud === 'function') drawHud(); }, 200);
  });

  window.addEventListener('orientationchange', () => {
    setTimeout(() => { if (typeof drawHud === 'function') drawHud(); }, 250);
  });
  window.addEventListener('resize', () => {
    if (typeof drawHud === 'function') drawHud();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && document.body.classList.contains('landscape-mode')) {
      acquireWakeLock();
    }
  });
})();


// Live match test button inside Calibration Modal (v11.6)
document.getElementById('testCalibMatchBtn')?.addEventListener('click', async () => {
  const media = getActiveMedia();
  if (!media) {
    showToast('شغّل كاميرا ESP32 أو كاميرا الجهاز الأول.');
    return;
  }
  const natW = media.videoWidth || media.naturalWidth;
  const natH = media.videoHeight || media.naturalHeight;
  let phone = getBestPhonePrediction(state.predictions, natW, natH);
  if (!phone && state.cocoModel) {
    try {
      const preds = await state.cocoModel.detect(media);
      phone = getBestPhonePrediction(preds, natW, natH);
    } catch {}
  }
  try {
    const descs = extractQueryDescriptors(media, phone ? phone.bbox : null);
    const res = matchAgainstLocalDb(descs);
    els.calibLiveScores.classList.remove('hidden');
    if (!res.scores.length) {
      els.calibLiveScores.textContent = '⚠️ سجّل 4 لقطات من كاميرا الـ ESP32 لمنتج واحد على الأقل الأول.';
      return;
    }
    const line = res.scores.map((s) => `${s.product.ar_name}: ${Math.round(s.score * 100)}%`).join('  |  ');
    const verdict = res.matched
      ? `✅ تطابق ناجح مع ${res.product.ar_name}`
      : `❌ أقل من التشدد (${Math.round(state.calib.threshold * 100)}%) أو متقارب`;
    els.calibLiveScores.textContent = `${verdict} — ${line}`;
    playBeep(res.matched);
  } catch (e) {
    showToast('تعذر قراءة الكاميرا للاختبار (تأكد من الاتصال والـ CORS).');
  }
});


// =========================================================================
// QUICK DEMO MODE TOGGLE (v11.7) — Instant Samsung Galaxy A24 Presentation
// =========================================================================
(function initDemoModeToggle() {
  const btn = document.getElementById('demoModeBtn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    state.demoMode = !state.demoMode;

    // If online mode is active, switch back to offline automatically
    if (state.demoMode && window.roverOnlineMode?.isOnline()) {
      document.getElementById('modeToggleBtn')?.click();
    }

    btn.classList.toggle('active', state.demoMode);
    btn.textContent = state.demoMode ? '⚡ تجريبي: شغال' : '⚡ تجريبي';

    state.lockCompleted = false;
    state.cooldownUntil = 0;
    updateCalibrationWarning();

    if (state.demoMode) {
      setStatus('وضع العرض التجريبي نشط', true);
      showToast('⚡ تم تفعيل الوضع التجريبي — وجّه ضهر الموبايل للكاميرا لعرض Samsung A24 فوراً');
    } else {
      setStatus('جاهز — نظام محلي 100% (بدون نت)', true);
      showToast('تم إيقاف الوضع التجريبي والرجوع للمطابقة العادية.');
    }
  });
})();
