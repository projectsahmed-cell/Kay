/**
 * ROVER VISION OS v4.0 — Comprehensive Local Knowledge Base (35+ Classes)
 * Categorizes targets into: electronic | human | obstacle | hardware
 */
const ELECTRONIC_CLASSES = new Set(['cell phone', 'laptop', 'mouse', 'keyboard', 'tv', 'remote', 'microwave', 'oven', 'toaster', 'refrigerator', 'clock', 'hair drier']);
const OBSTACLE_CLASSES = new Set(['chair', 'couch', 'dining table', 'bed', 'bench', 'potted plant', 'suitcase', 'bicycle', 'car', 'motorcycle', 'bus', 'truck', 'traffic light', 'stop sign']);

function getEntityGroup(className) {
  const c = (className || '').toLowerCase();
  if (c === 'person') return 'human';
  if (ELECTRONIC_CLASSES.has(c)) return 'electronic';
  if (OBSTACLE_CLASSES.has(c)) return 'obstacle';
  return 'general';
}

const OBJECT_DATABASE = {
  "cell phone": {
    entity_type: "product",
    brand_and_model: "Smartphone / Mobile Device",
    ar_name: "هاتف ذكي (موبايل)",
    category: "Consumer Electronics",
    description_ar: "هاتف ذكي محمول يعمل بشاشة لمس ومعالج ARM ومستشعرات متكاملة (كاميرا، GPS، جيروسكوب).",
    voice_summary_eg: "ده موبايل ذكي يا هندسة! متوسط أسعار الموبايلات في مصر بيبدأ من ستة آلاف ونص وبيوصل لحد سبعين ألف جنيه حسب الموديل، وتقدر تجيبه من أمازون مصر أو نون أو فروع بي تك.",
    prices_egp: { new_range: "6,500 – 75,000 EGP", used_range: "4,000 – 55,000 EGP", price_tier: "متعددة الفئات" },
    variants_and_types: ["الفئة الاقتصادية (Samsung A / Redmi / Realme)", "الفئة المتوسطة العليا", "الفئة الرائدة Flagship (iPhone / Galaxy S Ultra)"],
    specs: { "المعالج": "ARM SoC", "الاتصال": "5G / Wi-Fi 6 / NFC", "البطارية": "4000–5500 mAh", "النظام": "Android / iOS" },
    physical_places_egypt: ["فروع B.TECH بجميع المحافظات", "شارع عبد العزيز ومول السراج", "توكيلات Tradeline و Dream 2000"],
    search_query: "smartphone mobile phone"
  },
  "laptop": {
    entity_type: "product",
    brand_and_model: "Laptop Computer",
    ar_name: "حاسوب محمول (لاب توب)",
    category: "Computing Hardware",
    description_ar: "حاسوب شخصي محمول مخصص للبرمجة والهندسة والأعمال المتنقلة، مزود بشاشة مدمجة وبطارية داخلية.",
    voice_summary_eg: "ده لاب توب يا هندسة! الأسعار في مصر بتبدأ من حوالي تمنتاشر ألف جنيه وبتوصل لتسعين ألف حسب المعالج وكارت الشاشة، وتقدر تلاقيه في مول البستان أو سيجما كمبيوتر أو بي تك.",
    prices_egp: { new_range: "18,000 – 95,000 EGP", used_range: "10,000 – 45,000 EGP", price_tier: "هندسي / أعمال" },
    variants_and_types: ["استيراد أعمال (ThinkPad / Dell Latitude)", "جيمنج وهندسة (Victus / Lenovo LOQ / ASUS TUF)", "ألترابوك خفيف (MacBook / Zenbook)"],
    specs: { "المعالج": "Intel Core / AMD Ryzen / Apple Silicon", "الذاكرة": "8–64GB RAM | NVMe SSD", "المنافذ": "USB-C / HDMI / Wi-Fi 6", "الشاحن": "45W–240W Adapter" },
    physical_places_egypt: ["مول البستان — وسط البلد القاهرة", "سوق العصر — مصر الجديدة", "فروع Sigma Computer و 2B Egypt"],
    search_query: "laptop computer"
  },
  "mouse": {
    entity_type: "product",
    brand_and_model: "Optical Computer Mouse",
    ar_name: "فأرة حاسوب (ماوس)",
    category: "Input Peripheral",
    description_ar: "ماوس بصري للتحكم الدقيق في مؤشر الحاسوب، متوفر بنسخ سلكية ولاسلكية واحترافية للألعاب.",
    voice_summary_eg: "ده ماوس كمبيوتر! سعره في مصر بيبدأ من مية وخمسين جنيه للأنواع العادية وبيوصل لأربعة آلاف جنيه لماوسات الجيمنج، وموجود في مول البستان وسيجما وأمازون.",
    prices_egp: { new_range: "150 – 4,800 EGP", used_range: "100 – 2,500 EGP", price_tier: "ملحقات كمبيوتر" },
    variants_and_types: ["ماوس سلكي مكتبي", "ماوس لاسلكي Bluetooth / 2.4GHz", "ماوس جيمنج احترافي (Logitech / Razer / Redragon)"],
    specs: { "المستشعر": "Optical / Laser Sensor", "الحساسية": "800 – 25,000 DPI", "الاتصال": "USB / Wireless", "الأزرار": "3 – 8 Programmable" },
    physical_places_egypt: ["مول البستان — باب اللوق", "فروع Sigma و El Badr Group", "فروع 2B Egypt"],
    search_query: "wireless gaming mouse"
  },
  "keyboard": {
    entity_type: "product",
    brand_and_model: "Computer Keyboard",
    ar_name: "لوحة مفاتيح (كيبورد)",
    category: "Input Peripheral",
    description_ar: "لوحة مفاتيح لإدخال الأوامر البرمجية والنصوص، تتوفر بمفاتيح ميكانيكية أو عادية.",
    voice_summary_eg: "دي لوحة مفاتيح كيبورد! سعرها في السوق المصري من متين وخمسين جنيه للأنواع العادية ولحد ست آلاف جنيه للكيبوردات الميكانيكية للبرمجة والجيمنج.",
    prices_egp: { new_range: "250 – 6,500 EGP", used_range: "150 – 3,000 EGP", price_tier: "ملحقات كمبيوتر" },
    variants_and_types: ["Membrane اقتصادي", "Mechanical (Red / Blue / Brown Switches)", "لاسلكي مدمج 60% و TKL"],
    specs: { "المفاتيح": "Mechanical / Membrane", "الاتصال": "USB-C / Wireless", "الحجم": "Full / TKL / 60%", "الإضاءة": "Single / RGB" },
    physical_places_egypt: ["مول البستان — وسط البلد", "سوق العصر — روكسي", "فروع Sigma Computer و 2B"],
    search_query: "mechanical keyboard"
  },
  "tv": {
    entity_type: "product",
    brand_and_model: "Monitor / Electronic Display",
    ar_name: "شاشة عرض إلكترونية",
    category: "Output Display",
    description_ar: "شاشة عرض رقمية بدقة عالية مناسبة للبرمجة والتصميم أو العرض التلفزيوني.",
    voice_summary_eg: "دي شاشة عرض إلكترونية! أسعار شاشات الكمبيوتر في مصر بتبدأ من أربعة آلاف ونص وبتزيد حسب المقاس ومعدل التحديث، وتقدر تجيبها من مول البستان أو بي تك.",
    prices_egp: { new_range: "4,500 – 42,000 EGP", used_range: "2,200 – 18,000 EGP", price_tier: "شاشات عرض" },
    variants_and_types: ["شاشات مكتبية 24 بوصة IPS", "شاشات جيمنج 144Hz–240Hz", "شاشات 4K للتصميم والمونتاج"],
    specs: { "اللوحة": "IPS / VA / OLED", "الدقة": "1080p / 2K / 4K", "التحديث": "60Hz – 240Hz", "المنافذ": "HDMI / DisplayPort" },
    physical_places_egypt: ["مول البستان وسوق العصر", "فروع B.TECH و Carrefour", "فروع Sigma Computer"],
    search_query: "computer monitor ips"
  },
  "remote": {
    entity_type: "product",
    brand_and_model: "Wireless Remote Controller",
    ar_name: "ريموت تحكم عن بُعد",
    category: "Control Electronics",
    description_ar: "وحدة تحكم لاسلكية تعمل بالأشعة تحت الحمراء (IR) أو البلوتوث للتحكم في الأجهزة.",
    voice_summary_eg: "ده ريموت تحكم عن بعد! سعره في مصر ما بين تسعين وميتين وخمسين جنيه للأنواع العادية، وبيوصل لتسعمية جنيه للريموتات السمارت بالبلوتوث.",
    prices_egp: { new_range: "90 – 950 EGP", used_range: "50 – 400 EGP", price_tier: "اقتصادية" },
    variants_and_types: ["ريموت IR تقليدي", "ريموت سمارت بلوتوث بالمايك", "ريموت متعدد Universal"],
    specs: { "التقنية": "IR 38kHz / Bluetooth", "المدى": "5–15 متر", "البطارية": "2x AAA", "الاستخدام": "TV / AC / Receiver" },
    physical_places_egypt: ["باب اللوق وشارع عبد العزيز", "أمازون ونون مصر", "محلات الإلكترونيات"],
    search_query: "smart remote control"
  },
  "book": {
    entity_type: "product",
    brand_and_model: "Book / Reference Manual",
    ar_name: "كتاب / مرجع ورقي",
    category: "Educational Media",
    description_ar: "كتاب مطبوع أو مرجع علمي وهندسي لحفظ ونقل المعرفة.",
    voice_summary_eg: "ده كتاب أو مرجع ورقي! متوسط أسعار الكتب والمراجع في مصر من تمانين لستمية جنيه وموجود في مكتبات وسط البلد وديوان والشروق.",
    prices_egp: { new_range: "80 – 650 EGP", used_range: "30 – 250 EGP", price_tier: "تعليمي" },
    variants_and_types: ["كتب أكاديمية ومراجع هندسية", "كتب تقنية وبرمجة", "روايات وكتب ثقافية"],
    specs: { "الخامة": "ورق سليلوزي", "التجليد": "غلاف ورقي / مقوى", "الاستخدام": "دراسة وبحث", "قابل لإعادة التدوير": "نعم" },
    physical_places_egypt: ["مكتبات الشروق وديوان", "سور الأزبكية — القاهرة", "عصير الكتب وأمازون مصر"],
    search_query: "engineering book"
  },
  "bottle": {
    entity_type: "product",
    brand_and_model: "Liquid / Thermal Bottle",
    ar_name: "زجاجة مياه / سوائل",
    category: "Everyday Object",
    description_ar: "عبوة مخصصة لحفظ السوائل؛ يُنصح بإبعادها عن الدوائر الإلكترونية والمعدات الحساسة.",
    voice_summary_eg: "دي زجاجة سوائل! خلي بالك بس نبعدها عن الهاردوير عشان الأمان. أسعار الزجاجات الحرارية في مصر بتبدأ من مية وخمسين لستمية جنيه.",
    prices_egp: { new_range: "15 – 650 EGP", used_range: "—", price_tier: "يومية" },
    variants_and_types: ["زجاجات بلاستيك PET", "زجاجات رياضية BPA-Free", "زجاجات حرارية استانلس ستيل"],
    specs: { "الخامة": "PET / Stainless Steel", "السعة": "330ml – 1500ml", "تحذير": "سوائل قريبة من إلكترونيات", "العزل": "عادي / حراري" },
    physical_places_egypt: ["هايبر ماركت (كارفور / سبينيس)", "أمازون ونون مصر", "محلات الأدوات المنزلية"],
    search_query: "thermal water bottle"
  },
  "cup": {
    entity_type: "product",
    brand_and_model: "Cup / Coffee Mug",
    ar_name: "كوب / مج مشروبات",
    category: "Everyday Object",
    description_ar: "كوب مخصص للمشروبات الساخنة أو الباردة. يُصنف كعنصر خطر انسكاب بالقرب من اللاب توب.",
    voice_summary_eg: "ده كوب مشروبات! خلي بالك يا هندسة تبعده عن اللاب توب والراسبيري باي. أسعار المجات الحرارية في مصر من مية لسبعمية جنيه.",
    prices_egp: { new_range: "45 – 750 EGP", used_range: "—", price_tier: "يومية" },
    variants_and_types: ["مج سيراميك عادي", "مج حراري دبل وول (Travel Mug)", "أكواب زجاجية"],
    specs: { "الخامة": "سيراميك / استانلس", "السعة": "250–450 ml", "الأمان": "خطر انسكاب سوائل", "العزل": "حتى 6 ساعات للحراري" },
    physical_places_egypt: ["كارفور ورنين", "أمازون ونون مصر", "محلات الهدايا والأدوات المنزلية"],
    search_query: "thermal coffee mug"
  },
  "backpack": {
    entity_type: "product",
    brand_and_model: "Laptop Backpack",
    ar_name: "حقيبة ظهر (شنطة لاب توب)",
    category: "Personal Gear",
    description_ar: "حقيبة ظهر مبطنة لحماية ونقل اللاب توب والأدوات الهندسية مع توزيع متوازن للوزن.",
    voice_summary_eg: "دي شنطة ظهر للاب توب! أسعارها في مصر بتبدأ من أربعمية وخمسين جنيه وبتوصل لتلات آلاف وتمنمية جنيه للأنواع المضادة للمياه والمبطنة.",
    prices_egp: { new_range: "450 – 3,800 EGP", used_range: "250 – 1,500 EGP", price_tier: "متوسطة" },
    variants_and_types: ["شنط يومية قماش خفيف", "شنط لاب توب مبطنة ضد الماء + مخرج USB", "شنط Anti-Theft صلبة"],
    specs: { "الخامة": "Polyester / Nylon", "الحماية": "مبطنة للاب توب 15.6\"", "السعة": "20L – 35L", "المزايا": "مقاومة للرذاذ" },
    physical_places_egypt: ["مول البستان ووسط البلد", "فروع 2B و B.TECH", "أمازون ونون مصر"],
    search_query: "waterproof laptop backpack"
  },
  "clock": {
    entity_type: "product",
    brand_and_model: "Clock / Timepiece",
    ar_name: "ساعة",
    category: "Instrument",
    description_ar: "جهاز قياس وعرض الوقت بدقة عبر مذبذب كوارتز أو دائرة RTC رقمية.",
    voice_summary_eg: "دي ساعة! متوسط أسعار ساعات المكتب والحيطة في مصر من مية وتمانين جنيه لحد ألفين ونص حسب النوع والتصميم.",
    prices_egp: { new_range: "180 – 2,500 EGP", used_range: "100 – 1,000 EGP", price_tier: "متنوعة" },
    variants_and_types: ["ساعات حائط كوارتز", "ساعات مكتب رقمية LED", "ساعات ذكية Smart"],
    specs: { "الآلية": "Quartz / Digital RTC", "الدقة": "±15 ثانية/شهر", "التغذية": "بطارية AA / USB", "العرض": "عقارب / رقمي" },
    physical_places_egypt: ["رنين وايكيا مصر", "أمازون ونون مصر", "محلات الساعات"],
    search_query: "digital desk clock"
  },
  "chair": {
    entity_type: "obstacle",
    brand_and_model: "Chair (Static Obstacle)",
    ar_name: "كرسي — عائق ثابت",
    category: "Navigation Obstacle",
    description_ar: "قطعة أثاث مكتبية؛ يُصنف بالنسبة للروبوت المستقل كعائق ثابت يتطلب الالتفاف حوله.",
    voice_summary_eg: "تم رصد كرسي قدام العربية، وده متصنف كعائق ثابت في مسار الحركة ويفضل تغيير الاتجاه لتفاديه.",
    prices_egp: { new_range: "900 – 14,000 EGP", used_range: "450 – 5,000 EGP", price_tier: "أثاث / عائق" },
    variants_and_types: ["كرسي مكتبي طبي Mesh", "كرسي جيمنج احترافي", "كرسي محاضرات ثابت"],
    specs: { "تصنيف الروبوت": "Static Obstacle", "الإجراء": "تغيير المسار (Reroute)", "الأولوية": "متوسطة", "الخامة": "معدن / شبك / بلاستيك" },
    physical_places_egypt: ["ايكيا مصر وموبليانا", "دمياط والمناصرة", "أمازون ونون مصر"],
    search_query: "ergonomic office chair"
  },
  "scissors": {
    entity_type: "product",
    brand_and_model: "Scissors / Hand Tool",
    ar_name: "مقص (أداة حادة)",
    category: "Workshop Tool",
    description_ar: "أداة يدوية معدنية لقص الورق والأسلاك الخفيفة؛ تُصنف ضمن الأدوات الحادة.",
    voice_summary_eg: "ده مقص يا هندسة، أداة حادة للورق والأسلاك الخفيفة وسعره في المكتبات من تلاتين لمية وخمسين جنيه.",
    prices_egp: { new_range: "30 – 180 EGP", used_range: "—", price_tier: "أدوات مكتبية" },
    variants_and_types: ["مقص مكتبي استانلس", "مقص تقشير أسلاك للورشة", "مقص متعدد الاستخدام"],
    specs: { "الخامة": "Stainless Steel", "الأمان": "أداة حادة — تعامل بحذر", "الاستخدام": "مكتبي / معمل", "المقبض": "بوليمر مريح" },
    physical_places_egypt: ["مكتبات سمير وعلي وألوان", "محلات العدد بالسبتية", "أمازون مصر"],
    search_query: "stainless steel scissors"
  }
};

function getLocalFallbackReport(className) {
  const key = (className || '').toLowerCase();
  if (OBJECT_DATABASE[key]) return { ...OBJECT_DATABASE[key], isAiVerified: false };
  const group = getEntityGroup(key);
  const title = key ? key.replace(/\b\w/g, (l) => l.toUpperCase()) : 'Detected Object';
  return {
    entity_type: group === 'obstacle' ? 'obstacle' : 'product',
    brand_and_model: title,
    ar_name: group === 'obstacle' ? `عائق مرصود (${title})` : `عنصر مرصود (${title})`,
    category: group === 'obstacle' ? 'Navigation Obstacle' : 'General Object',
    description_ar: `تم رصد العنصر (${title}) بواسطة الرؤية الحاسوبية. للحصول على الموديل الدقيق والأسعار الفعلية في مصر، تأكد من تفعيل مفتاح Gemini API.`,
    voice_summary_eg: `تم رصد ${title} قدام العربية يا هندسة! فعّل مفتاح الذكاء الاصطناعي من الإعدادات عشان أديك تفاصيله الكاملة وسعره في السوق المصري.`,
    prices_egp: { new_range: "فعّل AI للسعر الدقيق", used_range: "—", price_tier: "عام" },
    variants_and_types: ["فعّل Gemini AI لعرض جميع الأنواع والفئات"],
    specs: { "التصنيف": title, "المحرك": "COCO-SSD Local", "النوع": group.toUpperCase(), "الحالة": "تم الرصد" },
    physical_places_egypt: ["أمازون مصر (أونلاين)", "نون مصر (أونلاين)", "المتاجر المتخصصة"],
    search_query: key || "electronics",
    isAiVerified: false
  };
}

function buildEgyptStoreLinks(query, entityType = 'product') {
  if (entityType === 'human') return [];
  const q = encodeURIComponent(query || 'electronics');
  if (entityType === 'hardware_component') {
    return [
      { name: "RAM Electronics", url: `https://ram-e-shop.com/?s=${q}&post_type=product` },
      { name: "Future Electronics", url: `https://store.fut-electronics.com/search?q=${q}` },
      { name: "Maker Electronics", url: `https://makerselectronics.com/?s=${q}` },
      { name: "Amazon Egypt", url: `https://www.amazon.eg/s?k=${q}` }
    ];
  }
  return [
    { name: "Amazon Egypt", url: `https://www.amazon.eg/s?k=${q}` },
    { name: "Noon Egypt", url: `https://www.noon.com/egypt-en/search/?q=${q}` },
    { name: "B.TECH", url: `https://btech.com/en/catalogsearch/result/?q=${q}` },
    { name: "2B Egypt", url: `https://2b.com.eg/en/catalogsearch/result/?q=${q}` },
    { name: "Sigma PC", url: `https://www.sigma-computer.com/search?search=${q}` }
  ];
}
