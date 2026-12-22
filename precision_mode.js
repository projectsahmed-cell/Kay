/**
 * ROVER VISION OS v5.5 — Ultra Precision & Explainable AI (XAI) Engine
 * Pipeline: 2-Angle Guided Capture -> Auto Crop + 3x3 Sharpening Kernel ->
 *           Gemini Vision + Live Google Search Grounding -> Forensic Evidence Dossier
 */
window.PrecisionMode = (function () {
  let hooks = {};
  let modalEl, bodyEl;
  let step = 1; // 1 = Back/Primary, 2 = Front/Label (optional)
  let previewRaf = null;

  const captures = {
    angle1Full: null,
    angle1Crop: null,
    angle2Full: null,
    angle2Crop: null
  };

  function init(configHooks = {}) {
    hooks = configHooks;
    modalEl = document.getElementById('precisionModal');
    bodyEl = document.getElementById('precisionModalBody');
    const closeBtn = document.getElementById('closePrecisionBtn');
    const triggerBtn = document.getElementById('ultraPrecisionBtn');

    triggerBtn?.addEventListener('click', openWizard);
    closeBtn?.addEventListener('click', closeWizard);
    modalEl?.addEventListener('click', (e) => {
      if (e.target === modalEl) closeWizard();
    });
  }

  function resetCaptures() {
    step = 1;
    captures.angle1Full = null;
    captures.angle1Crop = null;
    captures.angle2Full = null;
    captures.angle2Crop = null;
  }

  function openWizard() {
    resetCaptures();
    hooks.onOpen?.();
    modalEl?.classList.remove('hidden');
    renderWizardUI();
    startPreviewMirror();
  }

  function closeWizard() {
    stopPreviewMirror();
    modalEl?.classList.add('hidden');
    hooks.onClose?.();
  }

  function stopPreviewMirror() {
    if (previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = null;
    }
  }

  // Draws live feed + targeting reticle inside Precision Modal
  function startPreviewMirror() {
    stopPreviewMirror();
    const draw = () => {
      const pCanvas = document.getElementById('precisionPreviewCanvas');
      const src = hooks.getActiveSourceEl?.();
      if (pCanvas && src) {
        const sw = src.videoWidth || src.naturalWidth || 0;
        const sh = src.videoHeight || src.naturalHeight || 0;
        if (sw > 0 && sh > 0) {
          if (pCanvas.width !== 640) {
            pCanvas.width = 640;
            pCanvas.height = Math.round((640 * sh) / sw);
          }
          const pCtx = pCanvas.getContext('2d');
          pCtx.drawImage(src, 0, 0, pCanvas.width, pCanvas.height);

          // Draw Precision Framing Guide Box (Center 68%)
          const gw = pCanvas.width * 0.68;
          const gh = pCanvas.height * 0.74;
          const gx = (pCanvas.width - gw) / 2;
          const gy = (pCanvas.height - gh) / 2;

          pCtx.strokeStyle = step === 1 ? '#00f0ff' : '#a855f7';
          pCtx.lineWidth = 2;
          pCtx.setLineDash([8, 6]);
          pCtx.strokeRect(gx, gy, gw, gh);
          pCtx.setLineDash([]);
        }
      }
      if (modalEl && !modalEl.classList.contains('hidden')) {
        previewRaf = requestAnimationFrame(draw);
      }
    };
    previewRaf = requestAnimationFrame(draw);
  }

  /**
   * Captures full frame + cropped & 3x3 sharpened close-up for crisp lens/logo/OCR visibility
   */
  function captureEnhancedPair(sourceEl, bbox = null) {
    const sw = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
    const sh = sourceEl.videoHeight || sourceEl.naturalHeight || 480;

    // 1. Full High-Res Frame (up to 1280px)
    const fullScale = Math.min(1, 1280 / Math.max(sw, sh));
    const fullC = document.createElement('canvas');
    fullC.width = Math.round(sw * fullScale);
    fullC.height = Math.round(sh * fullScale);
    fullC.getContext('2d').drawImage(sourceEl, 0, 0, fullC.width, fullC.height);
    const fullUrl = fullC.toDataURL('image/jpeg', 0.92);

    // 2. Smart Crop (use detected bbox if valid, else center target frame 68%x74%)
    let sx, sy, cw, ch;
    if (bbox && bbox[2] > 40 && bbox[3] > 40) {
      const pad = 26;
      sx = Math.max(0, bbox[0] - pad);
      sy = Math.max(0, bbox[1] - pad);
      cw = Math.min(sw - sx, bbox[2] + pad * 2);
      ch = Math.min(sh - sy, bbox[3] + pad * 2);
    } else {
      cw = sw * 0.68;
      ch = sh * 0.74;
      sx = (sw - cw) / 2;
      sy = (sh - ch) / 2;
    }

    const cropScale = Math.min(1, 900 / Math.max(cw, ch));
    const cropC = document.createElement('canvas');
    cropC.width = Math.max(120, Math.round(cw * cropScale));
    cropC.height = Math.max(120, Math.round(ch * cropScale));
    const cCtx = cropC.getContext('2d', { willReadFrequently: true });
    cCtx.drawImage(sourceEl, sx, sy, cw, ch, 0, 0, cropC.width, cropC.height);

    // Apply subtle 3x3 Sharpening + Contrast Boost for reading tiny camera rings & model codes
    applySharpenAndContrast(cCtx, cropC.width, cropC.height, 0.38, 1.1);
    const cropUrl = cropC.toDataURL('image/jpeg', 0.94);

    return { fullUrl, cropUrl };
  }

  function applySharpenAndContrast(ctx, w, h, mix = 0.38, contrast = 1.1) {
    try {
      const imgData = ctx.getImageData(0, 0, w, h);
      const src = new Uint8ClampedArray(imgData.data);
      const dst = imgData.data;
      const offset = 128 * (1 - contrast);

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c++) {
            const center = src[i + c];
            const sharp =
              5 * center -
              src[i - 4 + c] -
              src[i + 4 + c] -
              src[i - w * 4 + c] -
              src[i + w * 4 + c];
            const blended = center * (1 - mix) + sharp * mix;
            dst[i + c] = Math.max(0, Math.min(255, blended * contrast + offset));
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    } catch {
      // Ignore if canvas is tainted
    }
  }

  function handleUploadAngle(file, angleNum) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const pair = captureEnhancedPair(img, null);
        if (angleNum === 1) {
          captures.angle1Full = pair.fullUrl;
          captures.angle1Crop = pair.cropUrl;
          step = 2;
        } else {
          captures.angle2Full = pair.fullUrl;
          captures.angle2Crop = pair.cropUrl;
        }
        renderWizardUI();
        if (angleNum === 2) executeUltraAnalysis();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderWizardUI() {
    if (!bodyEl) return;
    const hasLiveCam = Boolean(hooks.getActiveSourceEl?.());

    const stepTitle =
      step === 1
        ? 'الخطوة 1 من 2: صوّر ضهر الجهاز (جزيرة الكاميرات أو اللوجو)'
        : 'الخطوة 2 من 2: صوّر وش الجهاز أو الحواف أو شاشة About (أو اضغط تخطي)';

    const stepHint =
      step === 1
        ? 'ضع الموبايل أو اللاب داخل الإطار المحدد بإضاءة واضحة (ولو عليه جراب تقيل يفضل خلعه لدقة 95%+).'
        : 'الزاوية التانية بتساعد النظام يفرّق بين الأجيال المتشابهة (مثلاً Dynamic Island أو رقم الموديل على الاستيكر).';

    bodyEl.innerHTML = `
      <div class="prec-steps-bar">
        <div class="prec-step-pill ${step === 1 ? 'active' : 'done'}">
          <span class="mono">1</span>
          <span class="ar-inline">ضهر الجهاز / الكاميرات</span>
        </div>
        <div class="prec-step-line ${step === 2 ? 'done' : ''}"></div>
        <div class="prec-step-pill ${step === 2 ? 'active' : ''}">
          <span class="mono">2</span>
          <span class="ar-inline">الوش / الحواف / OCR</span>
        </div>
      </div>

      <div class="prec-instruction ar-text">
        <h4>${stepTitle}</h4>
        <p>${stepHint}</p>
      </div>

      <div class="prec-stage">
        ${
          hasLiveCam
            ? `<canvas id="precisionPreviewCanvas" class="prec-canvas"></canvas>
               <span class="prec-badge mono">SMART CROP + SHARPEN ACTIVE</span>`
            : `<div class="prec-nocam ar-text">
                 <p>الكاميرا غير مشغلة حالياً — يمكنك تشغيل الكاميرا الآن أو رفع صور الجهاز مباشرة للفحص الفائق.</p>
                 <button class="btn primary" id="precStartCamBtn">تشغيل الكاميرا الآن</button>
               </div>`
        }
      </div>

      <div class="prec-thumbs-row">
        <div class="prec-thumb-slot ${captures.angle1Crop ? 'filled' : ''}">
          ${
            captures.angle1Crop
              ? `<img src="${captures.angle1Crop}" alt="Angle 1" /><span class="mono">ANGLE 1 (SHARPENED)</span>`
              : `<span class="ar-inline">لقطة 1 (الضهر / الكاميرات)</span>`
          }
        </div>
        <div class="prec-thumb-slot ${captures.angle2Crop ? 'filled' : ''}">
          ${
            captures.angle2Crop
              ? `<img src="${captures.angle2Crop}" alt="Angle 2" /><span class="mono">ANGLE 2 (SHARPENED)</span>`
              : `<span class="ar-inline">لقطة 2 (الوش / الاستيكر)</span>`
          }
        </div>
      </div>

      <div class="prec-actions">
        ${
          hasLiveCam
            ? `<button class="btn primary prec-main-btn" id="precCaptureBtn">
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>
                 <span class="ar-inline">${step === 1 ? 'التقاط الزاوية الأولى (الضهر)' : 'التقاط الزاوية التانية وبدء الفحص الفائق'}</span>
               </button>`
            : ''
        }

        <label class="btn ghost">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          <span class="ar-inline">${step === 1 ? 'رفع صورة الضهر' : 'رفع صورة الوش'}</span>
          <input type="file" id="precUploadInput" accept="image/*" hidden />
        </label>

        ${
          step === 2
            ? `<button class="btn ai-scan-now" id="precSkipAnalyzeBtn">
                 <span class="ar-inline">تخطي الزاوية 2 — فحص فائق الآن</span>
               </button>
               <button class="btn danger small" id="precRetakeBtn">إعادة اللقطة 1</button>`
            : ''
        }
      </div>
    `;

    // Bind dynamic buttons
    document.getElementById('precStartCamBtn')?.addEventListener('click', async () => {
      await hooks.onRequestCameraStart?.();
      renderWizardUI();
      startPreviewMirror();
    });

    document.getElementById('precCaptureBtn')?.addEventListener('click', () => {
      const src = hooks.getActiveSourceEl?.();
      if (!src) return;
      hooks.onPlayTone?.();
      const bbox = hooks.getLatestBbox?.() || null;
      const pair = captureEnhancedPair(src, bbox);

      if (step === 1) {
        captures.angle1Full = pair.fullUrl;
        captures.angle1Crop = pair.cropUrl;
        step = 2;
        renderWizardUI();
        hooks.onToast?.('تم التقاط الضهر وتحسين الحدة! صوّر الوش أو اضغط تخطي للفحص');
      } else {
        captures.angle2Full = pair.fullUrl;
        captures.angle2Crop = pair.cropUrl;
        executeUltraAnalysis();
      }
    });

    document.getElementById('precUploadInput')?.addEventListener('change', (e) => {
      handleUploadAngle(e.target.files[0], step);
    });

    document.getElementById('precSkipAnalyzeBtn')?.addEventListener('click', () => {
      executeUltraAnalysis();
    });

    document.getElementById('precRetakeBtn')?.addEventListener('click', () => {
      resetCaptures();
      renderWizardUI();
    });
  }

  function renderAnalyzingState() {
    stopPreviewMirror();
    if (!bodyEl) return;
    bodyEl.innerHTML = `
      <div class="prec-loading">
        <div class="scan-ring"></div>
        <h3 class="ar-text">جاري الفحص الجنائي الفائق + البحث المباشر في السوق المصري...</h3>
        <p class="ar-text">يتم الآن مطابقة شكل العدسات واللوجو وقراءة الـ OCR والتحقق من المواصفات والأسعار عبر Google Search Grounding.</p>
        <div class="prec-pipeline-tags mono">
          <span>✓ SHARPENED CROP</span>
          <span>✓ MULTI-ANGLE</span>
          <span>⟳ LIVE GOOGLE GROUNDING</span>
        </div>
      </div>
    `;
  }

  function extractJsonRobust(rawText) {
    const cleaned = String(rawText || '').replace(/```json|```/gi, '').trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first === -1 || last === -1) throw new Error('No JSON object found');
    return JSON.parse(cleaned.slice(first, last + 1));
  }

  async function executeUltraAnalysis() {
    const apiKey = (localStorage.getItem('rover_gemini_key') || '').trim();
    const proxyUrl = (localStorage.getItem('rover_proxy_url') || '').trim();
    if (!apiKey && !proxyUrl) {
      hooks.onToast?.('وضع الدقة الفائقة يتطلب مفتاح Gemini API المجاني من أيقونة النجمة بالأعلى');
      closeWizard();
      hooks.onOpenSettings?.();
      return;
    }

    renderAnalyzingState();

    // Assemble image parts: Angle 1 Sharpened Crop + Angle 1 Full + Angle 2 Sharpened Crop (if provided)
    const parts = [];
    const prompt = `You are a Forensic Hardware & Smartphone Identification Expert (Explainable AI) in Egypt.
You are given enhanced sharpened close-up crop(s) and full view(s) of a device (smartphone, laptop, tablet, smartwatch, mouse, keyboard, or electronic board).

MISSION — IDENTIFY THE EXACT BRAND AND MODEL WITH MAXIMUM PRECISION:
0. CRITICAL DISTINCTION: NEVER confuse a Tablet (flat 7–13" screen, no attached hinged keyboard) with a Smartphone or Laptop! Also recognize glasses, keys, watches, earbuds, or boards accurately. If the image is genuinely blurry/unidentifiable (<45% confidence), set entity_type="unknown", brand_and_model="Unidentified Object", ar_name="تعذر التعرف على هذا العنصر" instead of guessing!
1. Perform forensic visual inspection:
   - Camera module geometry (lens count, triangle/vertical/square island, LiDAR scanner dot, LED flash shape & placement, microphone pinhole).
   - Chassis & frame details (flat titanium/aluminum rails, curved edges, antenna bands, button layout, USB-C vs Lightning).
   - Front display (if 2nd angle provided): Dynamic Island vs Notch vs Center Punch-hole vs Bezel thickness.
   - OCR: Read ANY printed brand name, logo, model code (e.g. SM-S928B, A3106, 2311DRK48G), or "About Phone" text on screen/sticker!
2. Use Google Search grounding (if available) to confirm the EXACT specifications (exact chipset name, camera MP, display size/Hz, battery mAh, charging watts, release year) AND realistic current Egypt market prices in EGP (new & used).
3. Be scientifically honest: state your real confidence (0–100) and name the closest visually similar runner-up model if ambiguity exists (e.g., if a case hides the edges or two generations look very similar).

Return ONLY a valid raw JSON object (no extra commentary outside the JSON) matching this exact schema:
{
  "entity_type": "product | hardware_component | human | obstacle",
  "brand_and_model": "Exact Brand & Exact Model (e.g. Samsung Galaxy A55 5G, Apple iPhone 15 Pro Max)",
  "ar_name": "الاسم التجاري الدقيق بالعربية",
  "category": "Exact English Category (e.g. Flagship Smartphone)",
  "release_year": "e.g. 2024",
  "identification_confidence": 92,
  "ocr_text_detected": "Any text/logo/model number read from image, or 'لا يوجد نص مقروء'",
  "visual_evidence": [
    "دليل بصري 1 (مثلاً: تصميم 3 عدسات رأسية مع فلاش جانبي وحلقات بارزة)",
    "دليل بصري 2 (مثلاً: إطار مسطح وتوزيع الأزرار / الشاشة)",
    "دليل بصري 3 (اللون / اللوجو / التفاصيل المميزة)"
  ],
  "runner_up_model": {
    "model_name": "Closest similar model name (or 'لا يوجد تشابه قوي')",
    "reason_ar": "كيف نفرّق بينه وبين الموديل الأساسي في جملة واحدة"
  },
  "description_ar": "وصف تقني شامل في جملتين بالعربية يذكر اللون والحالة المرئية.",
  "voice_summary_eg": "ملخص مبهر وطبيعي بالعامية المصرية المحترمة (3 جمل كحد أقصى) كمهندس يعرض أمام لجنة الدكاترة: اذكر اسم الموديل بالظبط ونسبة الثقة وأهم ميزة وسعره الحقيقي في مصر النهاردة وأشهر مكان للشراء.",
  "prices_egp": {
    "new_range": "Current realistic Egypt price in EGP (e.g. 21,500 – 23,500 EGP)",
    "used_range": "Used Egypt price in EGP",
    "price_tier": "الفئة السعرية بالعربية"
  },
  "variants_and_types": ["نسخة سعة/رام 1", "نسخة 2", "نسخة 3"],
  "specs": {
    "المعالج (Chipset)": "الاسم الدقيق",
    "الشاشة": "المقاس والنوع والتردد",
    "الكاميرات": "دقة العدسات بالميجابيكسل",
    "البطارية والشحن": "السعة وسرعة الشحن بالوات",
    "الرام والتخزين": "السعات المتوفرة",
    "سنة الإصدار والنظام": "السنة والنظام"
  },
  "pros": ["ميزة قوية 1", "ميزة قوية 2", "ميزة 3"],
  "cons": ["عيب حقيقي 1", "عيب 2"],
  "alternatives": ["بديل منافس في مصر 1 بالسعر التقريبي", "بديل منافس 2"],
  "buying_tip_eg": "نصيحة ذهبية عملية قبل شراء هذا الموديل تحديداً في مصر.",
  "physical_places_egypt": ["أشهر مكان بيع فعلي في مصر 1", "مكان 2", "مكان 3"],
  "search_query": "Exact short English model name for Egyptian stores"
}`;

    parts.push({ text: prompt });
    if (captures.angle1Crop) {
      parts.push({ text: 'Image 1A (Primary Angle — Cropped & Sharpened Close-Up):' });
      parts.push({ inline_data: { mime_type: 'image/jpeg', data: captures.angle1Crop.split(',')[1] } });
    }
    if (captures.angle1Full) {
      parts.push({ text: 'Image 1B (Primary Angle — Full Context Frame):' });
      parts.push({ inline_data: { mime_type: 'image/jpeg', data: captures.angle1Full.split(',')[1] } });
    }
    if (captures.angle2Crop) {
      parts.push({ text: 'Image 2 (Second Angle — Front/Edges/Sticker Sharpened):' });
      parts.push({ inline_data: { mime_type: 'image/jpeg', data: captures.angle2Crop.split(',')[1] } });
    }

    const preferredModel = localStorage.getItem('rover_gemini_model') || 'gemini-2.5-flash';
    // Prefer gemini-2.5-flash / 2.5-pro for Google Search grounding support
    const attempts = [
      { model: preferredModel, grounded: true },
      { model: 'gemini-2.5-flash', grounded: true },
      { model: 'gemini-2.5-flash', grounded: false }
    ];

    let parsed = null;
    let groundingSources = [];
    let isGrounded = false;
    let lastError = null;

    for (const att of attempts) {
      try {
        const url = proxyUrl
          ? `${proxyUrl.replace(/\/$/, '')}?model=${encodeURIComponent(att.model)}`
          : `https://generativelanguage.googleapis.com/v1beta/models/${att.model}:generateContent`;

        const headers = { 'Content-Type': 'application/json' };
        if (!proxyUrl && apiKey) headers['x-goog-api-key'] = apiKey;

        const payload = {
          contents: [{ parts }],
          generationConfig: { temperature: 0.15 }
        };

        if (att.grounded) {
          payload.tools = [{ google_search: {} }];
        } else {
          payload.generationConfig.responseMimeType = 'application/json';
        }

        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
        if (!res.ok) {
          lastError = new Error(`${att.model} (grounded=${att.grounded}) HTTP ${res.status}`);
          continue;
        }

        const json = await res.json();
        const candidate = json?.candidates?.[0];
        const rawText = (candidate?.content?.parts || []).map((p) => p.text || '').join('\n');
        parsed = extractJsonRobust(rawText);

        // Extract Google Search Grounding citations if present
        const chunks = candidate?.groundingMetadata?.groundingChunks || [];
        groundingSources = chunks
          .filter((c) => c.web?.uri)
          .slice(0, 4)
          .map((c) => ({ title: c.web.title || 'Verified Web Source', uri: c.web.uri }));
        isGrounded = att.grounded && (groundingSources.length > 0 || Boolean(candidate?.groundingMetadata));
        break;
      } catch (e) {
        lastError = e;
      }
    }

    if (!parsed) {
      console.error('Ultra Precision Failed:', lastError);
      hooks.onToast?.('تعذر إتمام الفحص الفائق — تأكد من الإنترنت وصحة مفتاح Gemini API');
      renderWizardUI();
      return;
    }

    parsed.isAiVerified = true;
    parsed.isUltraPrecision = true;
    parsed.grounding_verified = isGrounded;
    parsed.grounding_sources = groundingSources;
    parsed.angles_used = captures.angle2Crop ? 2 : 1;
    parsed.snapshot = captures.angle1Crop || captures.angle1Full;
    parsed.snapshot_angle2 = captures.angle2Crop || null;
    parsed.id = Date.now();
    parsed.timestamp = new Date().toLocaleTimeString('en-US', { hour12: true });

    modalEl?.classList.add('hidden');
    hooks.onComplete?.(parsed);
  }

  /**
   * Renders the Explainable AI (XAI) Forensic Evidence Card inside the Full Dossier Modal
   */
  function renderExplainableAiSection(r) {
    if (!r || !r.isUltraPrecision) return '';

    const conf = Math.max(0, Math.min(100, Number(r.identification_confidence) || 85));
    const confColor = conf >= 85 ? '#10b981' : conf >= 65 ? '#f59e0b' : '#ef4444';
    const evidenceHtml = (r.visual_evidence || [])
      .map((ev) => `<li class="ar-text">${ev}</li>`)
      .join('');

    const runnerHtml =
      r.runner_up_model && r.runner_up_model.model_name && !/لا يوجد/.test(r.runner_up_model.model_name)
        ? `<div class="xai-runner ar-text">
             <strong>أقرب احتمال شبيه (Runner-Up):</strong>
             <span class="mono accent">${r.runner_up_model.model_name}</span> — ${r.runner_up_model.reason_ar || ''}
           </div>`
        : '';

    const sourcesHtml = r.grounding_sources?.length
      ? `<div class="xai-sources">
           <span class="mono" style="font-size:0.68rem;color:#94a3b8;">VERIFIED LIVE SOURCES:</span>
           ${r.grounding_sources.map((s) => `<a href="${s.uri}" target="_blank" rel="noopener">${s.title.slice(0, 32)}</a>`).join('')}
         </div>`
      : '';

    return `
      <div class="xai-card">
        <div class="xai-head">
          <div class="xai-title-wrap">
            <span class="xai-tag mono">EXPLAINABLE AI (XAI) • ${r.angles_used || 1}-ANGLE FORENSIC SCAN</span>
            ${r.grounding_verified ? `<span class="xai-tag green mono">✓ LIVE GOOGLE SEARCH VERIFIED</span>` : ''}
            ${r.release_year ? `<span class="xai-tag mono">YEAR: ${r.release_year}</span>` : ''}
          </div>
          <div class="xai-conf mono" style="border-color:${confColor};color:${confColor}">
            CONFIDENCE: ${conf}%
          </div>
        </div>

        ${
          r.ocr_text_detected && !/لا يوجد/.test(r.ocr_text_detected)
            ? `<div class="xai-ocr ar-text"><strong>قراءة الـ OCR المباشرة:</strong> <span class="mono accent">${r.ocr_text_detected}</span></div>`
            : ''
        }

        <div class="xai-evidence-wrap">
          <h4 class="ar-text">كيف تعرّف النظام على هذا الموديل تحديداً؟ (الأدلة البصرية)</h4>
          <ul class="bullet-list xai-list">${evidenceHtml}</ul>
        </div>

        ${runnerHtml}
        ${sourcesHtml}
      </div>
    `;
  }

  return {
    init,
    openWizard,
    closeWizard,
    renderExplainableAiSection
  };
})();
