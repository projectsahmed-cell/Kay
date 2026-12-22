/**
 * Fallback Local Database (Used automatically if Gemini API Key is not configured)
 */
const OBJECT_DATABASE = {
  "cell phone": {
    brand_and_model: "Smartphone / Mobile Device",
    ar_name: "هاتف ذكي (موبايل)",
    category: "Consumer Electronics",
    description_ar: "هاتف ذكي محمول يعمل بشاشة لمس ومعالج ARM ومستشعرات متكاملة. أضف مفتاح Gemini API من الإعدادات لتحديد الماركة والموديل والسعر الفعلي بدقة.",
    voice_summary_eg: "ده موبايل ذكي يا هندسة! متوسط أسعار الموبايلات في مصر بيبدأ من ستة آلاف ونص وبيوصل لحد سبعين ألف جنيه حسب الموديل، وتقدر تجيبه من أمازون مصر أو نون أو فروع بي تك.",
    prices_egp: { new_range: "6,500 – 75,000 EGP", used_range: "4,000 – 55,000 EGP", price_tier: "متعددة الفئات" },
    variants_and_types: ["الفئة الاقتصادية (Samsung A / Redmi / Realme)", "الفئة المتوسطة العليا", "الفئة الرائدة Flagship (iPhone / S Ultra)"],
    specs: { "Processor": "ARM SoC", "Connectivity": "5G / Wi-Fi 6 / NFC", "Battery": "4000–5500 mAh", "OS": "Android / iOS" },
    physical_places_egypt: ["فروع B.TECH بجميع المحافظات", "شارع عبد العزيز ومول السراج", "توكيلات Tradeline و Dream 2000"],
    search_query: "smartphone mobile phone"
  },
  "laptop": {
    brand_and_model: "Laptop Computer",
    ar_name: "حاسوب محمول (لاب توب)",
    category: "Computing Hardware",
    description_ar: "لاب توب مخصص للدراسة والبرمجة والأعمال الهندسية، مزود بشاشة مدمجة وبطارية داخلية.",
    voice_summary_eg: "ده لاب توب يا هندسة! الأسعار في مصر بتبدأ من حوالي تمنتاشر ألف جنيه وبتوصل لتسعين ألف حسب المعالج وكارت الشاشة، وتقدر تلاقيه في مول البستان أو سيجما كمبيوتر أو بي تك.",
    prices_egp: { new_range: "18,000 – 95,000 EGP", used_range: "10,000 – 45,000 EGP", price_tier: "هندسي / أعمال" },
    variants_and_types: ["لاب توب استيراد (Business — ThinkPad / Latitude)", "لاب توب جيمنج وهندسة (Victus / LOQ / TUF)", "ألترابوك خفيف (MacBook / Zenbook)"],
    specs: { "CPU": "Intel Core / AMD Ryzen", "RAM & Storage": "8–64GB | NVMe SSD", "Ports": "USB-C / HDMI / Wi-Fi", "Power": "45W–240W Adapter" },
    physical_places_egypt: ["مول البستان — وسط البلد القاهرة", "سوق العصر — مصر الجديدة", "فروع Sigma Computer و 2B"],
    search_query: "laptop computer"
  },
  "mouse": {
    brand_and_model: "Optical Computer Mouse",
    ar_name: "فأرة حاسوب (ماوس)",
    category: "Input Peripheral",
    description_ar: "ماوس بصري للتحكم الدقيق في مؤشر الحاسوب، متوفر بنسخ سلكية ولاسلكية وللألعاب.",
    voice_summary_eg: "ده ماوس كمبيوتر يا باشمهندس! سعره في السوق المصري بيبدأ من مية وخمسين جنيه للأنواع العادية وبيوصل لأربعة آلاف جنيه لماوسات الجيمنج الاحترافية، وموجود في مول البستان وسيجما وأمازون.",
    prices_egp: { new_range: "150 – 4,800 EGP", used_range: "100 – 2,500 EGP", price_tier: "ملحقات كمبيوتر" },
    variants_and_types: ["ماوس سلكي مكتبي عادي", "ماوس لاسلكي Bluetooth / 2.4GHz", "ماوس جيمنج عالي الدقة (Logitech / Razer / Redragon)"],
    specs: { "Sensor": "Optical / Laser", "DPI": "800 – 25,000 DPI", "Connection": "USB / Wireless", "Buttons": "3 – 8 Programmable" },
    physical_places_egypt: ["مول البستان — باب اللوق", "فروع Sigma و El Badr Group", "فروع 2B Egypt"],
    search_query: "wireless gaming mouse"
  },
  "keyboard": {
    brand_and_model: "Computer Keyboard",
    ar_name: "لوحة مفاتيح (كيبورد)",
    category: "Input Peripheral",
    description_ar: "لوحة مفاتيح لإدخال النصوص والأوامر البرمجية، تتوفر بمفاتيح ميكانيكية أو عادية.",
    voice_summary_eg: "دي لوحة مفاتيح كيبورد! سعرها في مصر من متين وخمسين جنيه للأنواع العادية ولحد ست آلاف جنيه للكيبوردات الميكانيكية للبرمجة والجيمنج.",
    prices_egp: { new_range: "250 – 6,500 EGP", used_range: "150 – 3,000 EGP", price_tier: "ملحقات كمبيوتر" },
    variants_and_types: ["كيبورد Membrane اقتصادي", "كيبورد ميكانيكي Mechanical (Red / Blue / Brown Switches)", "كيبورد لاسلكي مدمج 60% و TKL"],
    specs: { "Switches": "Mechanical / Membrane", "Interface": "USB / Wireless", "Layout": "Full / TKL / 60%", "Backlight": "Single / RGB" },
    physical_places_egypt: ["مول البستان — وسط البلد", "سوق العصر — روكسي", "فروع Sigma Computer و 2B"],
    search_query: "mechanical keyboard"
  },
  "tv": {
    brand_and_model: "Monitor / Display Screen",
    ar_name: "شاشة عرض إلكترونية",
    category: "Output Display",
    description_ar: "شاشة عرض رقمية بدقة عالية مناسبة للبرمجة والتصميم أو العرض التلفزيوني.",
    voice_summary_eg: "دي شاشة عرض إلكترونية! أسعار شاشات الكمبيوتر في مصر بتبدأ من أربعة آلاف ونص وبتزيد حسب المقاس ومعدل التحديث، وتقدر تجيبها من مول البستان أو بي تك أو أمازون مصر.",
    prices_egp: { new_range: "4,500 – 42,000 EGP", used_range: "2,200 – 18,000 EGP", price_tier: "شاشات عرض" },
    variants_and_types: ["شاشات مكتبية 24 بوصة IPS", "شاشات جيمنج 144Hz–240Hz", "شاشات 4K للتصميم والمونتاج"],
    specs: { "Panel": "IPS / VA / OLED", "Resolution": "1080p / 2K / 4K", "Refresh Rate": "60Hz – 240Hz", "Inputs": "HDMI / DisplayPort" },
    physical_places_egypt: ["مول البستان وسوق العصر", "فروع B.TECH و Carrefour", "فروع Sigma Computer"],
    search_query: "computer monitor ips"
  }
};

function getLocalFallbackReport(className) {
  const key = (className || '').toLowerCase();
  if (OBJECT_DATABASE[key]) return { ...OBJECT_DATABASE[key], isAiVerified: false };
  const title = key ? key.replace(/\b\w/g, (l) => l.toUpperCase()) : 'Detected Object';
  return {
    brand_and_model: title,
    ar_name: `عنصر مرصود (${title})`,
    category: "General Object",
    description_ar: `تم رصد العنصر (${title}) بنجاح. لتحديد الاسم التجاري والموديل والسعر الفعلي في مصر بدقة، فعّل مفتاح Gemini API من أيقونة النجمة بالأعلى.`,
    voice_summary_eg: `تم رصد ${title} قدام العربية يا هندسة. فعّل مفتاح الذكاء الاصطناعي عشان أقولك الموديل بالظبط وسعره في السوق المصري.`,
    prices_egp: { new_range: "يتطلب تفعيل Gemini AI", used_range: "—", price_tier: "عام" },
    variants_and_types: ["فعّل AI Engine لعرض الأنواع والفئات"],
    specs: { "Detected Class": title, "Engine": "COCO-SSD Local", "Mode": "Offline Fallback", "Status": "Locked" },
    physical_places_egypt: ["أمازون مصر (أونلاين)", "نون مصر (أونلاين)", "المتاجر المتخصصة"],
    search_query: key || "electronics",
    isAiVerified: false
  };
}

function buildEgyptStoreLinks(query) {
  const q = encodeURIComponent(query || 'electronics');
  return [
    { name: "Amazon Egypt", url: `https://www.amazon.eg/s?k=${q}` },
    { name: "Noon Egypt", url: `https://www.noon.com/egypt-en/search/?q=${q}` },
    { name: "B.TECH", url: `https://btech.com/en/catalogsearch/result/?q=${q}` },
    { name: "2B Egypt", url: `https://2b.com.eg/en/catalogsearch/result/?q=${q}` },
    { name: "Sigma PC", url: `https://www.sigma-computer.com/search?search=${q}` }
  ];
}
