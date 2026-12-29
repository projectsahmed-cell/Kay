// =========================================================================
// ROVER VISION v11.4 — ONLINE CLOUD AI MODULE (Dual-Side Front+Back Scan)
// Keeps Offline Local DB untouched by default; activates via 1-tap toggle.
// Connects directly to Cloudflare Worker v4.2 (Google Lens + TTS + Compare)
// =========================================================================

(function () {
  const PROXY_URL = 'https://rover-ai.projecsahmed.workers.dev';
  let onlineEnabled = false;
  let isScanningOnline = false;
  let frontDataUrl = '';
  let backDataUrl = '';
  let activeAudio = null;
  const compareCache = new Map();
  const lookalikeCache = new Map();

  // ---- Helpers ----
  function toastMsg(msg) {
    if (typeof showToast === 'function') showToast(msg);
  }
  function beep(ok = true) {
    if (typeof playBeep === 'function') playBeep(ok);
  }
  function updateStatusPill(text, ready = true) {
    if (typeof setStatus === 'function') setStatus(text, ready);
  }

  async function fetchTimed(url, opts = {}, ms = 22000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...opts, signal: ctrl.signal });
    } finally {
      clearTimeout(t);
    }
  }

  function safeParseJson(raw) {
    if (!raw) return null;
    const cleaned = String(raw).replace(/```json|```/gi, '').trim();
    const s = cleaned.indexOf('{');
    const e = cleaned.lastIndexOf('}');
    if (s === -1 || e <= s) return null;
    const slice = cleaned.slice(s, e + 1);
    try {
      return JSON.parse(slice);
    } catch {
      try {
        return JSON.parse(slice.replace(/[\r\n\t]+/g, ' ').replace(/,\s*([}\]])/g, '$1'));
      } catch {
        return null;
      }
    }
  }

  function captureMediaJpeg(sourceEl, maxDim = 900, quality = 0.86) {
    const natW = sourceEl.videoWidth || sourceEl.naturalWidth || 0;
    const natH = sourceEl.videoHeight || sourceEl.naturalHeight || 0;
    if (!natW || !natH) return '';
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const c = document.createElement('canvas');
    c.width = Math.max(64, Math.round(natW * scale));
    c.height = Math.max(64, Math.round(natH * scale));
    c.getContext('2d').drawImage(sourceEl, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  }

  function fileToJpegDataUrl(file, maxDim = 960, quality = 0.86) {
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => {
        const im = new Image();
        im.onload = () => resolve(captureMediaJpeg(im, maxDim, quality));
        im.onerror = () => resolve('');
        im.src = r.result;
      };
      r.onerror = () => resolve('');
      r.readAsDataURL(file);
    });
  }

  function stopAudio() {
    if (activeAudio) {
      try { activeAudio.pause(); } catch {}
      activeAudio = null;
    }
    try { window.speechSynthesis?.cancel(); } catch {}
  }

  function pcmBase64ToWavUrl(b64, sampleRate = 24000) {
    const bin = atob(b64);
    const pcmLen = bin.length;
    const buf = new ArrayBuffer(44 + pcmLen);
    const v = new DataView(buf);
    const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    v.setUint32(4, 36 + pcmLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    writeStr(36, 'data');
    v.setUint32(40, pcmLen, true);
    const bytes = new Uint8Array(buf, 44);
    for (let i = 0; i < pcmLen; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }

  async function speakEgyptianOnline(text, btnEl) {
    if (!text) return;
    stopAudio();
    const origLabel = btnEl ? btnEl.textContent : '';
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = '⏳ جاري تجهيز الصوت...';
    }
    try {
      const res = await fetchTimed(`${PROXY_URL}/?model=gemini-2.5-flash-preview-tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } }
          }
        })
      }, 18000);

      if (res.ok) {
        const json = await res.json();
        const part = (json?.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data || p.inline_data?.data);
        const inline = part?.inlineData || part?.inline_data;
        if (inline?.data) {
          const mime = inline.mimeType || inline.mime_type || 'audio/mpeg';
          const src = /pcm|l16/i.test(mime)
            ? pcmBase64ToWavUrl(inline.data, 24000)
            : `data:${mime};base64,${inline.data}`;
          activeAudio = new Audio(src);
          activeAudio.onended = () => {
            if (btnEl) { btnEl.disabled = false; btnEl.textContent = origLabel; }
          };
          await activeAudio.play();
          if (btnEl) { btnEl.disabled = false; btnEl.textContent = '🔊 يشتغل الآن...'; }
          return;
        }
      }
      throw new Error('TTS unavailable');
    } catch {
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = origLabel; }
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-EG';
        window.speechSynthesis.speak(u);
      } catch {
        toastMsg('تعذر تشغيل الصوت حالياً.');
      }
    }
  }

  // ---- Dual-Side Dock UI Sync ----
  function syncDualDockUI() {
    const fImg = document.getElementById('dualFrontImg');
    const bImg = document.getElementById('dualBackImg');
    const fTag = document.getElementById('dualFrontState');
    const bTag = document.getElementById('dualBackState');
    const runBtn = document.getElementById('dualRunScanBtn');
    const clearBtn = document.getElementById('dualClearBtn');

    if (fImg) {
      fImg.src = frontDataUrl || '';
      fImg.classList.toggle('hidden', !frontDataUrl);
    }
    if (bImg) {
      bImg.src = backDataUrl || '';
      bImg.classList.toggle('hidden', !backDataUrl);
    }
    if (fTag) {
      fTag.textContent = frontDataUrl ? '✅ الوش جاهز' : '1. الوش (الشاشة)';
      fTag.classList.toggle('done', Boolean(frontDataUrl));
    }
    if (bTag) {
      bTag.textContent = backDataUrl ? '✅ الضهر جاهز' : '2. الضهر (الكاميرات)';
      bTag.classList.toggle('done', Boolean(backDataUrl));
    }
    const count = (frontDataUrl ? 1 : 0) + (backDataUrl ? 1 : 0);
    if (runBtn) {
      runBtn.disabled = count === 0 || isScanningOnline;
      runBtn.textContent = count === 2
        ? '🚀 فحص شامل الآن (وش + ضهر)'
        : count === 1
          ? '🚀 فحص باللقطة الحالية (أو أضف الوجه التاني)'
          : '🚀 فحص شامل (وش + ضهر)';
    }
    if (clearBtn) clearBtn.classList.toggle('hidden', count === 0);
  }

  function captureDualSlotFromLive(side) {
    const media = typeof getActiveMedia === 'function' ? getActiveMedia() : null;
    if (!media) {
      toastMsg('شغّل كاميرا الجهاز أو ESP32 أولاً، أو استخدم زر 📷 لالتقاط صورة مباشرة.');
      return;
    }
    const shot = captureMediaJpeg(media, 900, 0.86);
    if (!shot) {
      toastMsg('تعذر أخذ اللقطة — تأكد إن الكاميرا شغالة.');
      return;
    }
    if (side === 'front') frontDataUrl = shot;
    else backDataUrl = shot;
    beep(true);
    syncDualDockUI();

    if (frontDataUrl && backDataUrl) {
      toastMsg('✓ تم التقاط الوش والضهر — جاري التعرف الشامل عبر الإنترنت...');
      runCloudScan([frontDataUrl, backDataUrl], true);
    } else if (side === 'front') {
      toastMsg('✓ تم التقاط الوش! اقلب الموبايل على الضهر واضغط التقط الضهر.');
    } else {
      toastMsg('✓ تم التقاط الضهر! تقدر تضغط فحص الآن أو تضيف الوش.');
    }
  }

  async function handleDualFile(side, file) {
    if (!file) return;
    const shot = await fileToJpegDataUrl(file, 960, 0.86);
    if (!shot) return;
    if (side === 'front') frontDataUrl = shot;
    else backDataUrl = shot;
    beep(true);
    syncDualDockUI();

    if (frontDataUrl && backDataUrl) {
      toastMsg('✓ صورتي الوش والضهر جاهزين — جاري التحليل الشامل...');
      runCloudScan([frontDataUrl, backDataUrl], true);
    } else {
      toastMsg(side === 'front' ? '✓ تم اختيار صورة الوش — اختار أو صوّر الضهر.' : '✓ تم اختيار صورة الضهر — اضغط فحص أو أضف الوش.');
    }
  }

  // ---- Core Cloud Vision Scan (Single or Front+Back Dual) ----
  function getComparableType(item) {
    if (!item || item.type === 'unknown' || item.type === 'human') return null;
    const blob = `${item.category || ''} ${item.ar_name || ''} ${item.en_name || ''}`.toLowerCase();
    if (/(laptop|macbook|thinkpad|ideapad|latitude|pavilion|victus|inspiron|zenbook|vivobook|rog|tuf|omen|لابتوب|لاب توب|ماك بوك)/i.test(blob)) return 'laptop';
    if (/(phone|iphone|galaxy|redmi|xiaomi|poco|oppo|realme|honor|vivo|infinix|tecno|pixel|oneplus|huawei|motorola|moto|ipad|tablet|موبايل|هاتف|ايفون|آيفون|جوال|تابلت)/i.test(blob)) return 'phone';
    return null;
  }

  function renderOnlineLoading(isDual) {
    const box = document.getElementById('resultContainer');
    if (!box) return;
    box.innerHTML = `
      <div class="online-loading">
        <div class="online-spinner"></div>
        <strong>${isDual ? 'جاري تحليل صورتي الوش والضهر عبر Google Lens + AI...' : 'جاري التعرف على المنتج وسحب الأسعار الحية في مصر...'}</strong>
        <small>الاتصال بسيرفر Rover Cloud (قد يستغرق 3 إلى 6 ثوانٍ)</small>
      </div>
    `;
  }

  function renderOnlineResult(item, fallbackShot) {
    const box = document.getElementById('resultContainer');
    if (!box) return;

    const imgSrc = item.official_image || fallbackShot || '';
    const badges = [];
    if (item.lens_verified) badges.push('<span class="match-badge">🟢 Google Lens Verified</span>');
    if (item.live_verified) badges.push('<span class="match-badge blue">💰 أسعار حية في مصر</span>');
    if (item.from_cloud_cache) badges.push('<span class="match-badge amber">⚡ كاش سحابي فوري</span>');
    if (!badges.length) badges.push('<span class="match-badge">🌐 تعرف ذكي أونلاين</span>');

    const specsHtml = Object.entries(item.specs || {}).map(([k, v]) => `
      <div class="spec-item"><small>${k}</small><strong>${v}</strong></div>
    `).join('');

    const prosHtml = (item.pros || []).map((x) => `<li>${x}</li>`).join('');
    const consHtml = (item.cons || []).map((x) => `<li>${x}</li>`).join('');
    const placesHtml = (item.places_egypt || []).map((p) => `<span class="place-chip">🏬 ${p}</span>`).join('');
    const cmpType = getComparableType(item);

    // Build Lookalike Models list (if any)
    const lookalikes = [];
    const seen = new Set([String(item.en_name || item.ar_name || '').toLowerCase()]);
    for (const m of (item.lookalike_models || [])) {
      const name = String(m?.name || m || '').trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      lookalikes.push({ name, note: m?.reason_ar || 'موديل مشابه في التصميم' });
    }
    if (lookalikes.length < 3 && Array.isArray(item.lens_matches)) {
      for (const lm of item.lens_matches) {
        const clean = String(lm.title || '').split(/[|\-–—:]/)[0].trim().slice(0, 44);
        if (!clean || seen.has(clean.toLowerCase())) continue;
        seen.add(clean.toLowerCase());
        lookalikes.push({ name: clean, note: lm.source ? `Google Lens (${lm.source})` : 'مطابقة بصرية' });
        if (lookalikes.length >= 4) break;
      }
    }

    box.innerHTML = `
      <div class="prod-hero">
        ${imgSrc ? `<img class="prod-img" src="${imgSrc}" alt="${item.en_name || item.ar_name}" style="background:#fff;" />` : ''}
        <div class="prod-meta">
          <div class="online-badges">${badges.join('')}</div>
          <h3>${item.ar_name || item.en_name || 'منتج'}</h3>
          <div class="prod-en">${item.en_name || ''}</div>
          <p class="prod-summary">${item.summary_ar || ''}</p>
        </div>
      </div>

      <div class="online-action-bar">
        ${item.voice_eg ? `<button id="onlineSpeakBtn" class="btn-secondary" type="button">🔊 اسمع بالمصري</button>` : ''}
        ${cmpType ? `<button id="onlineCompareBtn" class="btn-compare-online" type="button">⚖️ بدائل ومقارنة في نفس السعر</button>` : ''}
      </div>

      ${window.renderMallLocationCard ? window.renderMallLocationCard(item) : ''}

      <div class="price-grid">
        <div class="price-box new">
          <small>متوسط السعر جديد في مصر</small>
          <strong>${item.price_new_egp || 'غير محدد'}</strong>
        </div>
        <div class="price-box used">
          <small>متوسط السعر مستعمل في مصر</small>
          <strong>${item.price_used_egp || '—'}</strong>
        </div>
      </div>

      ${specsHtml ? `
      <div>
        <h4 class="sec-title">⚙️ المواصفات والتفاصيل</h4>
        <div class="specs-grid">${specsHtml}</div>
      </div>` : ''}

      ${(prosHtml || consHtml) ? `
      <div class="pros-cons">
        ${prosHtml ? `<div class="pc-box pros"><h4>✅ أبرز المميزات</h4><ul>${prosHtml}</ul></div>` : ''}
        ${consHtml ? `<div class="pc-box cons"><h4>⚠️ الملاحظات / العيوب</h4><ul>${consHtml}</ul></div>` : ''}
      </div>` : ''}

      ${placesHtml ? `
      <div>
        <h4 class="sec-title">🛒 أماكن البيع في مصر</h4>
        <div class="places-wrap">${placesHtml}</div>
      </div>` : ''}

      ${lookalikes.length ? `
      <div class="lookalike-box">
        <div class="lookalike-head">🔍 أشكال متطابقة وموديلات قريبة (اضغط لعرض سعره ومواصفاته)</div>
        <div id="onlineLookalikeChips" class="lookalike-chips"></div>
      </div>` : ''}
    `;

    const speakBtn = document.getElementById('onlineSpeakBtn');
    if (speakBtn && item.voice_eg) {
      speakBtn.addEventListener('click', () => speakEgyptianOnline(item.voice_eg, speakBtn));
    }

    const cmpBtn = document.getElementById('onlineCompareBtn');
    if (cmpBtn && cmpType) {
      cmpBtn.addEventListener('click', () => openOnlineComparison(item, cmpType));
    }

    const chipsWrap = document.getElementById('onlineLookalikeChips');
    if (chipsWrap && lookalikes.length) {
      lookalikes.forEach((lk) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lookalike-chip';
        b.innerHTML = `<strong>📱 ${lk.name}</strong><small>${lk.note}</small>`;
        b.addEventListener('click', () => openOnlineLookalike(lk.name));
        chipsWrap.appendChild(b);
      });
    }
  }

  async function runCloudScan(dataUrls, isDual = false) {
    if (isScanningOnline) return;
    if (!Array.isArray(dataUrls) || !dataUrls.length) {
      toastMsg('التقط أو ارفع صورة الأول.');
      return;
    }

    isScanningOnline = true;
    syncDualDockUI();
    stopAudio();
    renderOnlineLoading(isDual);

    const thumbEl = document.getElementById('lastShotThumb');
    if (thumbEl) {
      thumbEl.src = dataUrls[dataUrls.length - 1];
      thumbEl.classList.remove('hidden');
    }

    const promptText = isDual
      ? `أنت خبير أجهزة إلكترونية وهواتف ذكية في السوق المصري.
مرفق صورتان لنفس الهاتف (الصورة الأولى للوش/الشاشة والصورة الثانية للضهر/الكاميرات).
استخدم الصورتين مع نتائج Google Lens لتحديد الموديل الحقيقي بدقة 100% وأرجع JSON صحيح فقط بدون أي كلام خارجه بالصيغة دي:
{
  "items": [
    {
      "ar_name": "الاسم بالعربي",
      "en_name": "Exact Official English Model Name",
      "category": "هواتف ذكية",
      "type": "product",
      "price_new_egp": "نطاق السعر جديد في مصر بالجنيه",
      "price_used_egp": "نطاق السعر مستعمل في مصر بالجنيه",
      "summary_ar": "ملخص احترافي في جملتين عن الجهاز.",
      "voice_eg": "شرح مصري طبيعي وجذاب في جملتين عن الجهاز وسعره في مصر.",
      "specs": { "المعالج": "...", "الشاشة": "...", "الرام والتخزين": "...", "الكاميرا": "...", "البطارية والشحن": "..." },
      "pros": ["ميزة 1", "ميزة 2", "ميزة 3"],
      "cons": ["عيب 1", "عيب 2"],
      "places_egypt": ["أمازون مصر", "نون مصر", "بي تك", "دريم 2000"],
      "lookalike_models": [{"name": "Similar Model Name", "reason_ar": "تشابه التصميم"}]
    }
  ]
}`
      : `أنت خبير منتجات وهواتف ذكية في السوق المصري.
تعرف على المنتج/الجهاز في الصورة بدقة (مستعيناً بنتائج Google Lens إن وجدت) وأرجع JSON صحيح فقط بدون أي كلام خارجه:
{
  "items": [
    {
      "ar_name": "الاسم بالعربي",
      "en_name": "Exact Official English Name",
      "category": "التصنيف",
      "type": "product",
      "price_new_egp": "نطاق السعر جديد في مصر بالجنيه",
      "price_used_egp": "نطاق السعر مستعمل في مصر بالجنيه أو —",
      "summary_ar": "وصف عملي في جملتين.",
      "voice_eg": "شرح مصري طبيعي في جملتين عن المنتج وسعره في مصر.",
      "specs": { "مواصفة 1": "قيمة", "مواصفة 2": "قيمة" },
      "pros": ["ميزة 1", "ميزة 2"],
      "cons": ["عيب 1"],
      "places_egypt": ["أمازون مصر", "نون مصر", "بي تك"],
      "lookalike_models": [{"name": "Similar Model Name", "reason_ar": "سبب التشابه"}]
    }
  ]
}`;

    // Front first, Back LAST so Worker v4.2 runs Google Lens on the Back photo!
    const parts = [{ text: promptText }];
    for (const url of dataUrls) {
      const b64 = String(url).split(',')[1];
      if (b64) parts.push({ inline_data: { mime_type: 'image/jpeg', data: b64 } });
    }

    try {
      const res = await fetchTimed(`${PROXY_URL}/?engine=auto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0.2 }
        })
      }, 26000);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rawText = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      const parsed = safeParseJson(rawText);
      const item = parsed?.items?.[0];
      if (!item) throw new Error('EMPTY_RESULT');

      beep(true);
      renderOnlineResult(item, dataUrls[dataUrls.length - 1]);
      toastMsg(`✓ تم التعرف أونلاين: ${item.ar_name || item.en_name}`);
    } catch (e) {
      beep(false);
      const box = document.getElementById('resultContainer');
      if (box) {
        box.innerHTML = `
          <div class="unknown-card">
            <div class="u-icon">📡</div>
            <h3>تعذر الاتصال بوضع الأونلاين</h3>
            <p>تأكد إن الموبايل متصل بإنترنت شغال (4G أو Wi-Fi)، أو اضغط الزرار فوق للرجوع فوراً لوضع الأوفلاين المحلي.</p>
            <small>${e.message || ''}</small>
          </div>
        `;
      }
      toastMsg('تأكد من الإنترنت — أو ارجع للوضع الأوفلاين.');
    } finally {
      isScanningOnline = false;
      syncDualDockUI();
    }
  }

  // ---- Online Modal: Alternatives Comparison & Lookalike Lookup ----
  function openModalShell(title, subtitle) {
    const modal = document.getElementById('onlineInfoModal');
    const titleEl = document.getElementById('oModalTitle');
    const subEl = document.getElementById('oModalSub');
    const speakBtn = document.getElementById('oModalSpeakBtn');
    const bodyEl = document.getElementById('oModalBody');
    if (!modal || !bodyEl) return null;
    modal.classList.remove('hidden');
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle || '';
    if (speakBtn) speakBtn.classList.add('hidden');
    return { modal, bodyEl, speakBtn, subEl };
  }

  async function openOnlineComparison(item, devType) {
    const shell = openModalShell(
      `⚖️ بدائل ومقارنة: ${item.ar_name || item.en_name}`,
      `نفس الفئة السعرية في السوق المصري (${item.price_new_egp || 'السوق المصري'})`
    );
    if (!shell) return;

    const renderCmp = (data) => {
      if (shell.speakBtn && data.voice_summary_eg) {
        shell.speakBtn.classList.remove('hidden');
        shell.speakBtn.onclick = () => speakEgyptianOnline(data.voice_summary_eg, shell.speakBtn);
      }
      const alts = (data.alternatives || []).slice(0, 3);
      const rows = data.comparison_rows || [];
      const verdicts = data.when_to_buy || [];
      const mainName = item.en_name || item.ar_name;

      const altsHtml = alts.map((a) => `
        <div class="spec-item">
          <strong style="color:#fff;font-size:0.9rem;">${a.name || ''}</strong>
          <small style="color:#34d399;font-weight:700;margin:4px 0;">💰 ${a.price_egp || ''}</small>
          <small style="color:#cbd5e1;">✅ ${a.key_strength || ''}</small>
          <small style="color:#fca5a5;">⚠️ ${a.weakness || ''}</small>
        </div>
      `).join('');

      const cols = [mainName, ...alts.map((a) => a.name || 'بديل')];
      const tableHtml = rows.length ? `
        <div class="cmp-table-wrap">
          <table class="cmp-table">
            <thead><tr><th>المقارنة</th>${cols.map((c, i) => `<th class="${i === 0 ? 'is-main' : ''}">${c}</th>`).join('')}</tr></thead>
            <tbody>${rows.map((r) => {
              const vals = [r.scanned || '—', ...(r.alts || [])];
              while (vals.length < cols.length) vals.push('—');
              return `<tr><td>${r.aspect || ''}</td>${vals.slice(0, cols.length).map((v, i) => `<td class="${i === 0 ? 'is-main' : ''}">${v}</td>`).join('')}</tr>`;
            }).join('')}</tbody>
          </table>
        </div>` : '';

      const verdictsHtml = verdicts.map((v, i) => `
        <div class="pc-box ${i === 0 ? 'pros' : ''}">
          <h4>${i === 0 ? '🏆 ' : '🎯 '}أجيب ${v.device || ''} إمتى؟</h4>
          <p style="margin:0;font-size:0.8rem;color:#e2e8f0;line-height:1.55;">${v.reason || ''}</p>
        </div>
      `).join('');

      shell.bodyEl.innerHTML = `
        <div><h4 class="sec-title">🔥 أقوى 3 بدائل في مصر</h4><div class="specs-grid">${altsHtml}</div></div>
        ${tableHtml ? `<div><h4 class="sec-title">📊 جدول المقارنة المباشرة</h4>${tableHtml}</div>` : ''}
        <div><h4 class="sec-title">🧠 الخلاصة: أجيب ده إمتى وده إمتى؟</h4><div class="pros-cons">${verdictsHtml}</div></div>
      `;
    };

    const key = `${devType}::${(item.en_name || item.ar_name || '').toLowerCase()}`;
    if (compareCache.has(key)) {
      renderCmp(compareCache.get(key));
      return;
    }

    shell.bodyEl.innerHTML = `<div class="online-loading"><div class="online-spinner"></div><strong>جاري إعداد البدائل وجدول المقارنة في السوق المصري...</strong></div>`;

    const aspects = devType === 'laptop'
      ? '["السعر في مصر","المعالج","كارت الشاشة","الشاشة والرام","أفضل استخدام"]'
      : '["السعر في مصر","المعالج والأداء","الشاشة","الكاميرا","البطارية والشحن"]';

    const cmpPrompt = `أنت خبير مبيعات تقنية في السوق المصري.
الجهاز المفحوص: "${item.en_name || item.ar_name}" — متوسط السعر: ${item.price_new_egp || 'متوسط الفئة'}.
اقترح أقوى 3 بدائل حقيقية متوفرة في مصر في نفس الفئة السعرية وقارن بينهم في: ${aspects}.
أرجع JSON صحيح فقط:
{
  "price_tier_ar": "الفئة السعرية بالجنيه",
  "alternatives": [
    {"name":"بديل 1","price_egp":"السعر","key_strength":"أقوى ميزة","weakness":"نقطة ضعف"},
    {"name":"بديل 2","price_egp":"السعر","key_strength":"أقوى ميزة","weakness":"نقطة ضعف"},
    {"name":"بديل 3","price_egp":"السعر","key_strength":"أقوى ميزة","weakness":"نقطة ضعف"}
  ],
  "comparison_rows": [
    {"aspect":"وجه المقارنة","scanned":"قيمة الجهاز","alts":["قيمة 1","قيمة 2","قيمة 3"]}
  ],
  "when_to_buy": [
    {"device":"${item.en_name || item.ar_name}","reason":"هاته لو..."},
    {"device":"بديل 1","reason":"هاته لو..."},
    {"device":"بديل 2","reason":"هاته لو..."},
    {"device":"بديل 3","reason":"هاته لو..."}
  ],
  "voice_summary_eg": "ملخص صوتي مصري في جملتين عن قرار الشراء."
}`;

    try {
      const res = await fetchTimed(`${PROXY_URL}/?engine=auto&nocache=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: cmpPrompt }] }], generationConfig: { temperature: 0.25 } })
      }, 20000);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      const raw = (json?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      const data = safeParseJson(raw);
      if (!data?.alternatives?.length) throw new Error('No alternatives');
      compareCache.set(key, data);
      renderCmp(data);
    } catch {
      shell.bodyEl.innerHTML = `<div class="unknown-card"><p>تعذر تحميل المقارنة حالياً — تأكد من الإنترنت وحاول تاني.</p></div>`;
    }
  }

  async function openOnlineLookalike(modelName) {
    const shell = openModalShell(`🔍 تفاصيل الموديل: ${modelName}`, 'سحب حي للمواصفات الرسمية والأسعار في مصر');
    if (!shell) return;

    const renderLk = (d) => {
      if (shell.speakBtn && d.voice_eg) {
        shell.speakBtn.classList.remove('hidden');
        shell.speakBtn.onclick = () => speakEgyptianOnline(d.voice_eg, shell.speakBtn);
      }
      const specsHtml = Object.entries(d.specs || {}).map(([k, v]) => `<div class="spec-item"><small>${k}</small><strong>${v}</strong></div>`).join('');
      const placesHtml = (d.places_egypt || []).map((p) => `<span class="place-chip">🏬 ${p}</span>`).join('');
      shell.bodyEl.innerHTML = `
        <div class="prod-hero">
          ${d.official_image ? `<img class="prod-img" src="${d.official_image}" alt="${modelName}" style="background:#fff;" />` : ''}
          <div class="prod-meta">
            <h3>${d.ar_name || modelName}</h3>
            <div class="prod-en">${d.en_name || modelName}</div>
            <p class="prod-summary">${d.summary_ar || ''}</p>
          </div>
        </div>
        ${window.renderMallLocationCard ? window.renderMallLocationCard(d) : ''}
        <div class="price-grid">
          <div class="price-box new"><small>جديد في مصر</small><strong>${d.price_new_egp || '—'}</strong></div>
          <div class="price-box used"><small>مستعمل</small><strong>${d.price_used_egp || '—'}</strong></div>
        </div>
        ${specsHtml ? `<div class="specs-grid">${specsHtml}</div>` : ''}
        ${placesHtml ? `<div class="places-wrap">${placesHtml}</div>` : ''}
      `;
    };

    const key = modelName.toLowerCase().trim();
    if (lookalikeCache.has(key)) {
      renderLk(lookalikeCache.get(key));
      return;
    }

    shell.bodyEl.innerHTML = `<div class="online-loading"><div class="online-spinner"></div><strong>جاري سحب مواصفات وأسعار ${modelName}...</strong></div>`;
    try {
      const res = await fetchTimed(`${PROXY_URL}/?lookup=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_name: modelName })
      }, 18000);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      if (!json?.item) throw new Error('Empty');
      lookalikeCache.set(key, json.item);
      renderLk(json.item);
    } catch {
      shell.bodyEl.innerHTML = `<div class="unknown-card"><p>تعذر جلب تفاصيل ${modelName} حالياً.</p></div>`;
    }
  }

  // ---- Toggle Between Offline Local DB (Default) & Online Cloud AI ----
  function applyModeUI() {
    const modeBtn = document.getElementById('modeToggleBtn');
    const verBadge = document.querySelector('.ver-badge');
    const calibBtn = document.getElementById('openCalibBtn');
    const calibWarn = document.getElementById('calibWarnBanner');
    const dualDock = document.getElementById('onlineDualDock');
    const resultSub = document.querySelector('.result-panel .panel-head .muted');

    document.body.classList.toggle('online-mode', onlineEnabled);

    if (modeBtn) {
      modeBtn.classList.toggle('active-online', onlineEnabled);
      modeBtn.textContent = onlineEnabled ? '🔒 رجوع للأوفلاين' : '🌐 وضع الأونلاين';
    }
    if (verBadge) {
      verBadge.textContent = onlineEnabled ? 'ONLINE AI' : 'LOCAL DB';
      verBadge.classList.toggle('online', onlineEnabled);
    }
    if (calibBtn) calibBtn.classList.toggle('hidden', onlineEnabled);
    if (dualDock) dualDock.classList.toggle('hidden', !onlineEnabled);
    if (resultSub) {
      resultSub.textContent = onlineEnabled
        ? 'تعرف شامل عبر الإنترنت (Google Lens + أسعار مصر الحية + صوت مصري)'
        : 'المطابقة الحصرية من قاعدة البيانات المحلية (بدون تخمين)';
    }

    if (onlineEnabled) {
      if (calibWarn) calibWarn.classList.add('hidden');
      updateStatusPill('وضع الأونلاين نشط (جميع الموبايلات)', true);
      syncDualDockUI();
      toastMsg('🌐 تم التحويل لوضع الأونلاين — صوّر أي موبايل وش وضهر للتعرف عليه!');
    } else {
      stopAudio();
      if (typeof updateCalibrationWarning === 'function') updateCalibrationWarning();
      updateStatusPill('جاهز — نظام محلي 100% (بدون نت)', true);
      toastMsg('🔒 تم الرجوع لوضع الأوفلاين المحلي (بدون نت).');
    }
    setTimeout(() => { if (typeof drawHud === 'function') drawHud(); }, 120);
  }

  // ---- Public Hook Called by app.js When Online Mode is Active ----
  window.roverOnlineMode = {
    isOnline: () => onlineEnabled,
    handleScan: async (_detectedPhone, _isManual) => {
      // If user captured dual shots, scan them; otherwise scan current live frame / uploaded photo
      if (frontDataUrl && backDataUrl) {
        return runCloudScan([frontDataUrl, backDataUrl], true);
      }
      const media = typeof getActiveMedia === 'function' ? getActiveMedia() : null;
      if (!media) {
        toastMsg('افتح الكاميرا أو صوّر وش وضهر الموبايل الأول.');
        return;
      }
      const shot = captureMediaJpeg(media, 900, 0.86);
      if (!shot) {
        toastMsg('تعذر التقاط الصورة من الكاميرا.');
        return;
      }
      return runCloudScan([shot], false);
    }
  };

  // ---- Wire Controls on DOM Ready ----
  document.getElementById('modeToggleBtn')?.addEventListener('click', () => {
    onlineEnabled = !onlineEnabled;
    applyModeUI();
  });

  document.getElementById('dualCapFrontBtn')?.addEventListener('click', () => captureDualSlotFromLive('front'));
  document.getElementById('dualCapBackBtn')?.addEventListener('click', () => captureDualSlotFromLive('back'));
  document.getElementById('dualFileFront')?.addEventListener('change', (e) => {
    handleDualFile('front', e.target.files?.[0]);
    e.target.value = '';
  });
  document.getElementById('dualFileBack')?.addEventListener('change', (e) => {
    handleDualFile('back', e.target.files?.[0]);
    e.target.value = '';
  });
  document.getElementById('dualRunScanBtn')?.addEventListener('click', () => {
    const imgs = [];
    if (frontDataUrl) imgs.push(frontDataUrl);
    if (backDataUrl) imgs.push(backDataUrl);
    runCloudScan(imgs, imgs.length === 2);
  });
  document.getElementById('dualClearBtn')?.addEventListener('click', () => {
    frontDataUrl = '';
    backDataUrl = '';
    syncDualDockUI();
    toastMsg('تم مسح لقطتي الوش والضهر — جاهز لموبايل جديد.');
  });

  document.getElementById('oModalCloseBtn')?.addEventListener('click', () => {
    stopAudio();
    document.getElementById('onlineInfoModal')?.classList.add('hidden');
  });
  document.getElementById('onlineInfoModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'onlineInfoModal') {
      stopAudio();
      e.currentTarget.classList.add('hidden');
    }
  });
})();
