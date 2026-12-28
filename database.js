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
