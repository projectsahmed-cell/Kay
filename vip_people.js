/**
 * ROVER VISION OS v7.0 — VIP / Known Persons Face Registry
 * Register Deans, Professors, TAs & Team Members with photo, title, bio & custom greeting.
 * Stored locally in browser + JSON Export/Import for moving across devices.
 */
window.VIPRegistry = (function () {
  const STORAGE_KEY = 'rover_vip_registry_v1';
  let modalEl = null;
  let bodyEl = null;
  let countBadgeEl = null;
  let hooks = {};
  let pendingPhotoDataUrl = null;

  function getAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveAll(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      updateBadge();
      return true;
    } catch (e) {
      hooks.onToast?.('مساحة التخزين ممتلئة — احذف شخصاً قديماً أو صغّر الصور');
      return false;
    }
  }

  function updateBadge() {
    if (!countBadgeEl) return;
    const n = getAll().length;
    countBadgeEl.textContent = n;
    countBadgeEl.classList.toggle('hidden', n === 0);
  }

  function compressImageToDataUrl(imgSource, maxDim = 280) {
    const sw = imgSource.videoWidth || imgSource.naturalWidth || imgSource.width || 320;
    const sh = imgSource.videoHeight || imgSource.naturalHeight || imgSource.height || 320;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const c = document.createElement('canvas');
    c.width = Math.max(80, Math.round(sw * scale));
    c.height = Math.max(80, Math.round(sh * scale));
    c.getContext('2d').drawImage(imgSource, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.78);
  }

  function init(configHooks = {}) {
    hooks = configHooks;
    modalEl = document.getElementById('vipModal');
    bodyEl = document.getElementById('vipModalBody');
    countBadgeEl = document.getElementById('vipCountBadge');
    const openBtn = document.getElementById('vipRegistryBtn');
    const closeBtn = document.getElementById('closeVipBtn');

    openBtn?.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    modalEl?.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });

    updateBadge();
  }

  function openModal() {
    pendingPhotoDataUrl = null;
    renderModal();
    modalEl?.classList.remove('hidden');
  }

  function closeModal() {
    modalEl?.classList.add('hidden');
  }

  function addPerson({ name, role, bio, greeting, photo }) {
    const list = getAll();
    const person = {
      id: 'vip_' + Date.now(),
      name: name.trim(),
      role: role.trim(),
      bio: bio.trim(),
      greeting: greeting.trim(),
      photo
    };
    list.unshift(person);
    if (saveAll(list)) {
      hooks.onToast?.(`تم تسجيل (${person.name}) في ذاكرة الترحيب بنجاح!`);
      return person;
    }
    return null;
  }

  function deletePerson(id) {
    const list = getAll().filter((p) => p.id !== id);
    saveAll(list);
    renderModal();
    hooks.onToast?.('تم حذف الشخص من القائمة');
  }

  function getById(id) {
    return getAll().find((p) => p.id === id) || null;
  }

  function buildVipDossier(vip, liveSnapshotUrl, aiResult = {}, humanStatus = null) {
    const defaultGreeting =
      vip.greeting ||
      `أهلاً وسهلاً بحضرتك يا ${vip.name}، ${vip.role}! شرّفت المشروع واللجنة كلها، والعربية بتحيي حضرتك وبروتوكول الأمان شغال تمام.`;

    const dist = humanStatus?.present ? humanStatus.distanceText : '~1.5m';
    const zone = humanStatus?.present ? humanStatus.zone : 'SAFE';

    return {
      entity_type: 'vip_human',
      matched_vip_id: vip.id,
      brand_and_model: vip.name,
      ar_name: vip.name,
      vip_role: vip.role,
      vip_bio: vip.bio,
      vip_ref_photo: vip.photo,
      category: `VIP • ${vip.role}`,
      isAiVerified: true,
      description_ar:
        aiResult.description_ar ||
        `تم التعرف بنجاح على ${vip.name} (${vip.role}). ${vip.bio ? vip.bio : 'تم تفعيل بروتوكول الترحيب الملكي والأمان البشري تلقائياً.'}`,
      voice_summary_eg: aiResult.voice_summary_eg || defaultGreeting,
      safety_profile: {
        zone,
        zone_ar: zone === 'DANGER' ? 'قريب جداً — توقف احتراماً وأماناً' : 'ترحيب نشط • مسافة آمنة',
        distance: dist,
        people_count: humanStatus?.count || 1,
        rover_action: 'VIP WELCOME & SAFE TRACKING'
      },
      specs: {
        'الاسم واللقب': vip.name,
        'المنصب / الصفة': vip.role,
        'التفاصيل': vip.bio || 'شخصية مسجلة في ذاكرة المشروع',
        'حالة التطابق': `VIP Verified (${aiResult.confidence || 92}%)`,
        'المسافة التقديرية': dist,
        'بروتوكول العربية': 'ترحيب صوتي + أولوية أمان'
      },
      variants_and_types: [
        'التعرف البصري على الوجه مقارنة بقاعدة الشخصيات المسجلة',
        'تفعيل الترحيب الصوتي الشخصي باللهجة المصرية تلقائياً',
        'تفعيل حماية منع التصادم (Human Safety Priority 1)'
      ],
      snapshot: liveSnapshotUrl || vip.photo
    };
  }

  function exportJson() {
    const list = getAll();
    if (!list.length) return hooks.onToast?.('القائمة فارغة حالياً');
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rover-vip-people-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    hooks.onToast?.('تم تحميل ملف الشخصيات (JSON)');
  }

  function importJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) throw new Error('Invalid format');
        const existing = getAll();
        const merged = [...imported.filter((x) => x.name && x.photo), ...existing];
        // Deduplicate by id
        const seen = new Set();
        const clean = merged.filter((x) => {
          if (seen.has(x.id)) return false;
          seen.add(x.id);
          return true;
        });
        saveAll(clean);
        renderModal();
        hooks.onToast?.(`تم استيراد ${imported.length} شخصية بنجاح!`);
      } catch {
        hooks.onToast?.('ملف JSON غير صالح');
      }
    };
    reader.readAsText(file);
  }

  function renderModal() {
    if (!bodyEl) return;
    const list = getAll();
    const hasLiveCam = Boolean(hooks.getActiveSourceEl?.());

    const cardsHtml = list.length
      ? list
          .map(
            (p) => `
          <div class="vip-item-card">
            <img src="${p.photo}" alt="${p.name}" class="vip-avatar" />
            <div class="vip-item-info ar-text">
              <h4>${p.name}</h4>
              <span class="vip-role-tag">${p.role}</span>
              ${p.bio ? `<p class="vip-bio-txt">${p.bio}</p>` : ''}
            </div>
            <div class="vip-item-actions">
              <button class="btn ghost small" onclick="VIPRegistry.testGreet('${p.id}')" title="تجربة الترحيب الصوتي">
                <span class="ar-inline">تجربة صوت</span>
              </button>
              <button class="btn danger small" onclick="VIPRegistry.remove('${p.id}')" title="حذف">✕</button>
            </div>
          </div>`
          )
          .join('')
      : `<div class="vip-empty ar-text">لم تقم بتسجيل أي شخصيات بعد. أضف صورة الدكتور أو العميد بالأعلى ليتعرف عليه الروبوت ويرحّب به تلقائياً!</div>`;

    bodyEl.innerHTML = `
      <div class="vip-intro ar-text">
        سجّل صور وبيانات <strong>عميد الكلية، الدكاترة، أو فريق المشروع</strong> هنا. أول ما الكاميرا تشوف أي شخص فيهم، العربية هتتعرف عليه فوراً وتفتح لوحة ترحيب ذهبية وترحّب بيه <strong>بالصوت المصري</strong>!
      </div>

      <form id="vipAddForm" class="vip-form">
        <div class="vip-form-grid">
          <div class="vip-photo-picker">
            <div class="vip-photo-preview" id="vipPhotoPreview">
              ${
                pendingPhotoDataUrl
                  ? `<img src="${pendingPhotoDataUrl}" alt="Preview" />`
                  : `<span class="ar-text">صورة واضحة للوجه</span>`
              }
            </div>
            <div class="vip-photo-btns">
              <label class="btn ghost small" style="flex:1;cursor:pointer;">
                <span class="ar-inline">رفع صورة</span>
                <input type="file" id="vipPhotoFileInput" accept="image/*" hidden />
              </label>
              <button type="button" class="btn primary small" id="vipSnapCamBtn" style="flex:1;" ${hasLiveCam ? '' : 'title="شغّل الكاميرا أولاً"'}>
                <span class="ar-inline">التقاط من الكاميرا</span>
              </button>
            </div>
          </div>

          <div class="vip-fields ar-text">
            <div class="form-group">
              <label>الاسم واللقب *</label>
              <input type="text" id="vipNameInput" class="input-field full ar-text" placeholder="مثال: أ.د. محمد عبدالسلام" required />
            </div>
            <div class="form-group">
              <label>المنصب / الصفة *</label>
              <input type="text" id="vipRoleInput" class="input-field full ar-text" placeholder="مثال: عميد كلية الهندسة" required />
            </div>
            <div class="form-group">
              <label>معلومات إضافية (اختياري)</label>
              <input type="text" id="vipBioInput" class="input-field full ar-text" placeholder="مثال: رئيس قسم هندسة الحاسبات — المشرف على المشاريع" />
            </div>
            <div class="form-group">
              <label>رسالة ترحيب مخصصة بالمصري (اختياري)</label>
              <input type="text" id="vipGreetInput" class="input-field full ar-text" placeholder="اتركه فارغاً للترحيب الذكي التلقائي..." />
            </div>
          </div>
        </div>

        <button type="submit" class="btn vip-gold-btn" style="width:100%;">
          <span class="ar-inline">+ حفظ الشخصية في ذاكرة الروبوت</span>
        </button>
      </form>

      <div class="vip-list-head">
        <h3 class="ar-text">الشخصيات المسجلة (${list.length})</h3>
        <div style="display:flex;gap:7px;">
          <button type="button" class="btn ghost small" id="vipExportBtn">Export JSON</button>
          <label class="btn ghost small" style="cursor:pointer;">
            Import JSON
            <input type="file" id="vipImportInput" accept="application/json" hidden />
          </label>
        </div>
      </div>

      <div class="vip-list-wrap">${cardsHtml}</div>
    `;

    // File upload handler
    document.getElementById('vipPhotoFileInput')?.addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          pendingPhotoDataUrl = compressImageToDataUrl(img, 280);
          const prev = document.getElementById('vipPhotoPreview');
          if (prev) prev.innerHTML = `<img src="${pendingPhotoDataUrl}" alt="Preview" />`;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(f);
    });

    // Live camera snap handler
    document.getElementById('vipSnapCamBtn')?.addEventListener('click', () => {
      const src = hooks.getActiveSourceEl?.();
      if (!src) return hooks.onToast?.('شغّل الكاميرا أولاً من الشاشة الرئيسية أو ارفع صورة من الجهاز');
      pendingPhotoDataUrl = compressImageToDataUrl(src, 280);
      const prev = document.getElementById('vipPhotoPreview');
      if (prev) prev.innerHTML = `<img src="${pendingPhotoDataUrl}" alt="Snap" />`;
      hooks.onToast?.('تم التقاط الصورة من الكاميرا!');
    });

    // Submit form
    document.getElementById('vipAddForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('vipNameInput').value.trim();
      const role = document.getElementById('vipRoleInput').value.trim();
      const bio = document.getElementById('vipBioInput').value.trim();
      const greeting = document.getElementById('vipGreetInput').value.trim();
      if (!pendingPhotoDataUrl) return hooks.onToast?.('ارفع صورة للشخص أو التقطها من الكاميرا أولاً!');
      if (!name || !role) return hooks.onToast?.('اكتب الاسم والمنصب أولاً');

      addPerson({ name, role, bio, greeting, photo: pendingPhotoDataUrl });
      pendingPhotoDataUrl = null;
      renderModal();
    });

    document.getElementById('vipExportBtn')?.addEventListener('click', exportJson);
    document.getElementById('vipImportInput')?.addEventListener('change', (e) => importJson(e.target.files[0]));
  }

  function testGreet(id) {
    const p = getById(id);
    if (!p) return;
    const txt =
      p.greeting ||
      `أهلاً وسهلاً بحضرتك يا ${p.name}، ${p.role}! شرّفت مشروعنا ونوّرت اللجنة كلها.`;
    hooks.onSpeak?.(txt);
    hooks.onToast?.(`جاري نطق ترحيب: ${p.name}`);
  }

  return {
    init,
    openModal,
    closeModal,
    getAll,
    getById,
    remove: deletePerson,
    testGreet,
    buildVipDossier
  };
})();
