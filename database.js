// =========================================================================
// ROVER VISION — 100% OFFLINE LOCAL DATABASE (v11.0 LOCAL-DEMO)
// Contains ONLY the verified demo devices with embedded offline artwork
// =========================================================================

function makeOfflinePhoneSvg({ title, sub, bg1, bg2, layout, accent }) {
  const cameras = layout === 'samsung_a24'
    ? `
      <circle cx="88" cy="74" r="17" fill="#090d16" stroke="#475569" stroke-width="2.5"/>
      <circle cx="88" cy="74" r="7" fill="#1e293b"/>
      <circle cx="88" cy="74" r="3" fill="#38bdf8" opacity="0.65"/>

      <circle cx="88" cy="116" r="17" fill="#090d16" stroke="#475569" stroke-width="2.5"/>
      <circle cx="88" cy="116" r="7" fill="#1e293b"/>
      <circle cx="88" cy="116" r="3" fill="#38bdf8" opacity="0.65"/>

      <circle cx="88" cy="158" r="17" fill="#090d16" stroke="#475569" stroke-width="2.5"/>
      <circle cx="88" cy="158" r="7" fill="#1e293b"/>
      <circle cx="88" cy="158" r="3" fill="#38bdf8" opacity="0.65"/>

      <circle cx="118" cy="95" r="5.5" fill="#fef3c7" stroke="#94a3b8" stroke-width="1"/>
    `
    : `
      <rect x="66" y="54" width="76" height="84" rx="18" fill="#0b1120" stroke="#475569" stroke-width="2.2"/>
      <circle cx="88" cy="78" r="14" fill="#020617" stroke="#64748b" stroke-width="2"/>
      <circle cx="88" cy="78" r="5" fill="#38bdf8" opacity="0.7"/>
      <circle cx="88" cy="114" r="14" fill="#020617" stroke="#64748b" stroke-width="2"/>
      <circle cx="88" cy="114" r="5" fill="#38bdf8" opacity="0.7"/>
      <circle cx="122" cy="78" r="7" fill="#fef3c7" stroke="#94a3b8" stroke-width="1.2"/>
      <circle cx="122" cy="114" r="10" fill="#020617" stroke="#475569" stroke-width="1.5"/>
    `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="320" viewBox="0 0 260 320">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
      <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
        <stop offset="50%" stop-color="#ffffff" stop-opacity="0.02"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.25"/>
      </linearGradient>
    </defs>
    <rect width="260" height="320" rx="22" fill="#0b1222"/>
    <rect x="52" y="26" width="156" height="268" rx="24" fill="url(#bg)" stroke="${accent}" stroke-width="2.5"/>
    <rect x="54" y="28" width="152" height="264" rx="22" fill="url(#gloss)"/>
    ${cameras}
    <text x="130" y="246" text-anchor="middle" fill="#cbd5e1" font-family="Arial,sans-serif" font-size="14" font-weight="700" letter-spacing="2">${title}</text>
    <text x="130" y="266" text-anchor="middle" fill="${accent}" font-family="Arial,sans-serif" font-size="11" font-weight="700">${sub}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

window.LOCAL_PRODUCTS_DB = [
  {
    id: 'samsung_a24',
    ar_name: 'سامسونج جلاكسي A24',
    en_name: 'Samsung Galaxy A24 4G',
    category: 'هواتف ذكية — سامسونج',
    price_new_egp: '7,400 – 9,300 ج.م',
    price_used_egp: '5,500 – 6,800 ج.م',
    summary_ar: 'هاتف عملي من سامسونج يتميز بشاشة Super AMOLED بمعدل تحديث 90Hz، ومعالج MediaTek Helio G99، وكاميرا خلفية ثلاثية 50 ميجابكسل تدعم التثبيت البصري OIS.',
    default_image: makeOfflinePhoneSvg({
      title: 'SAMSUNG',
      sub: 'Galaxy A24',
      bg1: '#1e293b',
      bg2: '#0f172a',
      layout: 'samsung_a24',
      accent: '#38bdf8'
    }),
    specs: {
      'المعالج': 'MediaTek Helio G99 (ثماني النواة — 6 نانو)',
      'الشاشة': '6.5 بوصة Super AMOLED بدقة FHD+ ومعدل 90Hz',
      'الرام والتخزين': '128 جيجابايت مع 6 أو 8 جيجابايت رام',
      'الكاميرا الخلفية': 'ثلاثية 50MP (بمثبت OIS) + 5MP واسعة + 2MP ماكرو',
      'الكاميرا الأمامية': '13 ميجابكسل (شاشة بنوتش Infinity-U)',
      'البطارية والشحن': '5000 مللي أمبير — شحن سريع 25 واط',
      'مزايا إضافية': 'يدعم NFC + منفذ سماعات 3.5 ملم + كارت ميموري'
    },
    pros: [
      'شاشة Super AMOLED عالية السطوع وألوان ممتازة تحت الشمس',
      'كاميرا أساسية 50 ميجابكسل تدعم المثبت البصري OIS',
      'أداء مستقر للمهام اليومية والألعاب بفضل معالج Helio G99',
      'يدعم تشغيل شريحتي اتصال وكارت ميموري في نفس الوقت'
    ],
    cons: [
      'لا يدعم سماعات ستيريو ولا تصوير فيديو بدقة 4K',
      'الشاحن والجراب غير مرفقين داخل العلبة'
    ],
    places_egypt: [
      'أمازون مصر',
      'نون مصر',
      'بي تك (B.TECH)',
      'دريم 2000',
      'راية شوب',
      'فروع سامسونج الرسمية'
    ]
  },
  {
    id: 'honor_x7d',
    ar_name: 'هونر X7d',
    en_name: 'HONOR X7d',
    category: 'هواتف ذكية — هونر',
    price_new_egp: '11,000 – 15,000 ج.م',
    price_used_egp: '8,500 – 10,500 ج.م',
    summary_ar: 'هاتف حديث من هونر يتميز ببطارية عملاقة سعة 6500 مللي أمبير مع شحن سريع 35 واط، وشاشة كبيرة 120Hz ومقاومة للغبار ورذاذ الماء بمعيار IP65.',
    default_image: makeOfflinePhoneSvg({
      title: 'HONOR',
      sub: 'X7d',
      bg1: '#1f2937',
      bg2: '#111827',
      layout: 'honor_x7d',
      accent: '#34d399'
    }),
    specs: {
      'المعالج': 'Qualcomm Snapdragon 685 / 6s Gen 3 (6 نانو)',
      'الشاشة': '6.77 بوصة TFT LCD بمعدل تحديث 120Hz',
      'الرام والتخزين': '256 جيجابايت مع 8 جيجابايت رام (ومتوفر 6/128)',
      'الكاميرا الخلفية': 'أساسية 108MP (نسخة 4G) / 50MP (نسخة 5G) + 2MP عزل',
      'الكاميرا الأمامية': '8 ميجابكسل',
      'البطارية والشحن': '6500 مللي أمبير — شحن سريع 35 واط SuperCharge',
      'النظام والحماية': 'Android 15 بواجهة MagicOS 9.0 — مقاومة IP65'
    },
    pros: [
      'بطارية ضخمة 6500 مللي أمبير تدوم حتى يومين استخدام',
      'مقاومة للغبار ورذاذ الماء بمعيار IP65 ومتانة عالية',
      'شاشة كبيرة وسلسة بمعدل تحديث 120Hz',
      'شحن سريع 35 واط مع أحدث نظام Android 15'
    ],
    cons: [
      'الشاشة من نوع TFT LCD بدقة HD+ وليست AMOLED',
      'لا يدعم كاميرا زاوية واسعة أو منفذ سماعات 3.5 ملم'
    ],
    places_egypt: [
      'بي تك (B.TECH)',
      'أمازون مصر',
      'جوميا مصر',
      'دريم 2000',
      'XPRS مصر',
      'توكيل هونر المعتمد'
    ]
  }
];


// Added Motorola Moto G56 5G to 100% Offline Local Database
(function addMotoG56() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="320" viewBox="0 0 260 320">
    <defs>
      <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6b9396"/>
        <stop offset="100%" stop-color="#3f5e63"/>
      </linearGradient>
    </defs>
    <rect width="260" height="320" rx="22" fill="#0b1222"/>
    <rect x="52" y="26" width="156" height="268" rx="24" fill="url(#mbg)" stroke="#38bdf8" stroke-width="2.5"/>
    <rect x="64" y="42" width="74" height="74" rx="16" fill="#4f7478" stroke="#94b8bc" stroke-width="1.8"/>
    <circle cx="84" cy="62" r="12" fill="#090d16" stroke="#cbd5e1" stroke-width="2"/>
    <circle cx="84" cy="62" r="4.5" fill="#38bdf8" opacity="0.7"/>
    <circle cx="118" cy="62" r="10" fill="#fef3c7" stroke="#cbd5e1" stroke-width="1.8"/>
    <circle cx="84" cy="96" r="12" fill="#090d16" stroke="#cbd5e1" stroke-width="2"/>
    <circle cx="84" cy="96" r="4.5" fill="#38bdf8" opacity="0.7"/>
    <circle cx="118" cy="96" r="12" fill="#090d16" stroke="#cbd5e1" stroke-width="2"/>
    <circle cx="118" cy="96" r="4" fill="#38bdf8" opacity="0.6"/>
    <circle cx="130" cy="172" r="16" fill="rgba(255,255,255,0.16)"/>
    <text x="130" y="178" text-anchor="middle" fill="#e2e8f0" font-family="Arial,sans-serif" font-size="18" font-weight="900">M</text>
    <text x="130" y="248" text-anchor="middle" fill="#f8fafc" font-family="Arial,sans-serif" font-size="13" font-weight="800" letter-spacing="1.5">MOTOROLA</text>
    <text x="130" y="268" text-anchor="middle" fill="#7dd3fc" font-family="Arial,sans-serif" font-size="11" font-weight="700">Moto G56 5G</text>
  </svg>`;

  window.LOCAL_PRODUCTS_DB.push({
    id: 'moto_g56',
    ar_name: 'موتورولا موتو G56',
    en_name: 'Motorola Moto G56 5G',
    category: 'هواتف ذكية — موتورولا',
    price_new_egp: '11,500 – 13,500 ج.م',
    price_used_egp: '8,500 – 10,000 ج.م',
    summary_ar: 'هاتف حديث من موتورولا يجمع بين متانة عسكرية ومقاومة عالية للماء والغبار IP68/IP69، مع شاشة 120Hz وكاميرا 50 ميجابكسل بمستشعر سوني وبطارية 5200 مللي أمبير.',
    default_image: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    specs: {
      'المعالج': 'MediaTek Dimensity 7060 (ثماني النواة — داعم للـ 5G)',
      'الشاشة': '6.72 بوصة FHD+ بمعدل تحديث 120Hz وزجاج حماية Gorilla Glass 7i',
      'الرام والتخزين': '256 جيجابايت مع 8 أو 12 جيجابايت رام (ثنائي الشريحة)',
      'الكاميرا الخلفية': 'ثنائية 50MP (مستشعر Sony LYT-600) + 8MP زاوية واسعة',
      'الكاميرا الأمامية': '32 ميجابكسل بدقة عالية للسيلفي',
      'البطارية والشحن': '5200 مللي أمبير — شحن سريع 30 واط TurboPower',
      'المتانة والحماية': 'مقاومة ماء وغبار IP68 / IP69 + معيار متانة عسكري MIL-STD-810H'
    },
    pros: [
      'مقاومة ممتازة للماء والغبار (IP68/IP69) وتحمّل صدمات بمعيار عسكري',
      'تصميم ضهر أنيق بألوان Pantone وخامة مريحة ومقاومة للبصمات',
      'كاميرا رئيسية 50MP بمستشعر سوني وسيلفي قوي 32MP',
      'ذاكرة كبيرة 256 جيجا مع دعم 5G وسماعات ستيريو ومنفذ 3.5 ملم'
    ],
    cons: [
      'الشاشة IPS LCD وليست AMOLED',
      'توفر الإكسسوارات وقطع الغيار في مصر أقل من سامسونج وشاومي'
    ],
    places_egypt: [
      'أمازون مصر',
      'نون مصر',
      'كارفور (أونلاين)',
      'دريم 2000',
      'بي تك (B.TECH)'
    ]
  });
})();

// === LOCAL_OFFICIAL_PHOTOS_V11_2 ===
(function applyLocalOfficialPhotos() {
  const map = {
  "samsung_a24": "./images/samsung_a24.webp",
  "honor_x7d": "./images/honor_x7d.webp",
  "moto_g56": "./images/moto_g56.webp"
};
  for (const prod of window.LOCAL_PRODUCTS_DB || []) {
    if (map[prod.id]) {
      prod.fallback_svg = prod.default_image;
      prod.default_image = map[prod.id];
    }
  }
})();

// === MALL_LOCATION_ENGINE_V11_5 ===
(function initMallLocationEngine() {
  const OFFLINE_MALL_MAP = {
    samsung_a24: {
      store: 'Samsung Experience Store',
      floor_ar: 'الدور الثاني',
      floor_en: 'Floor 2',
      unit: 'محل B-204 • جناح الإلكترونيات'
    },
    honor_x7d: {
      store: 'Honor Smart Hub',
      floor_ar: 'الدور الأول',
      floor_en: 'Floor 1',
      unit: 'محل A-118 • البوابة الشرقية'
    },
    moto_g56: {
      store: 'TechZone Mobile',
      floor_ar: 'الدور الثاني',
      floor_en: 'Floor 2',
      unit: 'محل C-215 • ساحة الموبايلات'
    }
  };

  for (const prod of window.LOCAL_PRODUCTS_DB || []) {
    if (OFFLINE_MALL_MAP[prod.id]) {
      prod.mall_location = OFFLINE_MALL_MAP[prod.id];
    }
  }

  const FALLBACK_MALL_STORES = [
    { store: 'NovaTech Mall Store',    floor_ar: 'الدور الثاني', floor_en: 'Floor 2',      unit: 'محل B-220 • ساحة التكنولوجيا' },
    { store: 'FutureGate Electronics', floor_ar: 'الدور الأول',  floor_en: 'Floor 1',      unit: 'محل A-114 • الممر الرئيسي' },
    { store: 'CityTech Hub',           floor_ar: 'الدور الثالث', floor_en: 'Floor 3',      unit: 'محل T-312 • جناح الأجهزة' },
    { store: 'Prime Gadgets Store',    floor_ar: 'الدور الثاني', floor_en: 'Floor 2',      unit: 'محل C-209 • البوابة الغربية' },
    { store: 'Metro Electro Mall',     floor_ar: 'الدور الأرضي', floor_en: 'Ground Floor', unit: 'محل G-024 • الساحة الوسطى' }
  ];

  function hashStr(s) {
    let h = 0;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  window.getMallStoreLocation = function getMallStoreLocation(item) {
    if (!item) return FALLBACK_MALL_STORES[0];
    if (item.mall_location && item.mall_location.store) return item.mall_location;
    if (item.id && OFFLINE_MALL_MAP[item.id]) return OFFLINE_MALL_MAP[item.id];

    const blob = `${item.en_name || ''} ${item.ar_name || ''} ${item.category || ''}`.toLowerCase();
    if (/(iphone|apple|ipad|macbook|airpods|ايفون|آيفون|ابل)/i.test(blob)) {
      return { store: 'iCore Apple Store', floor_ar: 'الدور الأول', floor_en: 'Floor 1', unit: 'محل A-102 • الجناح الرئيسي' };
    }
    if (/(samsung|galaxy|سامسونج|جلاكسي)/i.test(blob)) {
      return OFFLINE_MALL_MAP.samsung_a24;
    }
    if (/(honor|هونر)/i.test(blob)) {
      return OFFLINE_MALL_MAP.honor_x7d;
    }
    if (/(motorola|moto|موتورولا)/i.test(blob)) {
      return OFFLINE_MALL_MAP.moto_g56;
    }
    if (/(xiaomi|redmi|poco|شاومي|ريدمي|بوكو)/i.test(blob)) {
      return { store: 'Mi Smart Store', floor_ar: 'الدور الثاني', floor_en: 'Floor 2', unit: 'محل B-211 • جناح الموبايلات' };
    }
    if (/(oppo|realme|vivo|oneplus|infinix|tecno|اوبو|ريلمي|فيفو|انفنكس)/i.test(blob)) {
      return { store: 'Mobile Avenue Store', floor_ar: 'الدور الثاني', floor_en: 'Floor 2', unit: 'محل C-208 • ساحة الموبايلات' };
    }
    if (/(laptop|thinkpad|ideapad|pavilion|victus|zenbook|vivobook|dell|hp|lenovo|asus|acer|msi|لابتوب|لاب توب)/i.test(blob)) {
      return { store: 'Apex Computers & Laptops', floor_ar: 'الدور الثالث', floor_en: 'Floor 3', unit: 'محل T-305 • ركن اللابتوبات' };
    }
    if (/(watch|buds|headphone|mouse|keyboard|speaker|ساعة|سماعة|ماوس|كيبورد)/i.test(blob)) {
      return { store: 'SmartGear Accessories', floor_ar: 'الدور الأرضي', floor_en: 'Ground Floor', unit: 'محل G-019 • الممر الأوسط' };
    }

    return FALLBACK_MALL_STORES[hashStr(item.en_name || item.ar_name || 'rover') % FALLBACK_MALL_STORES.length];
  };

  window.renderMallLocationCard = function renderMallLocationCard(item) {
    const loc = window.getMallStoreLocation(item);
    return `
      <div class="mall-loc-card">
        <div class="mall-loc-pin">📍</div>
        <div class="mall-loc-info">
          <small>هتلاقيه داخل المول في:</small>
          <div class="mall-loc-line">
            <strong class="mall-store-en" dir="ltr">${loc.store}</strong>
            <span class="mall-floor-pill">🏢 ${loc.floor_ar} (${loc.floor_en})</span>
          </div>
          <span class="mall-unit-sub">${loc.unit}</span>
        </div>
      </div>
    `;
  };
})();
