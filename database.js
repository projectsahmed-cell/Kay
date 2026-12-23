/**
 * ROVER VISION OS v5.0 — Expanded Egypt Market & Hardware Knowledge Base
 * Rich details: New/Used EGP Prices, Pros & Cons, Alternatives, Buying Tips & Stores
 */
const ELECTRONIC_CLASSES = new Set([
  'cell phone', 'laptop', 'mouse', 'keyboard', 'tv', 'remote',
  'microwave', 'oven', 'toaster', 'refrigerator', 'clock', 'hair drier'
]);
const OBSTACLE_CLASSES = new Set([
  'chair', 'couch', 'dining table', 'bed', 'bench', 'potted plant',
  'suitcase', 'bicycle', 'car', 'motorcycle', 'bus', 'truck', 'traffic light', 'stop sign'
]);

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
    description_ar: "هاتف ذكي محمول يجمع بين المعالجة المتقدمة وشاشة اللمس ومستشعرات التصوير والاتصال اللاسلكي (5G / Wi-Fi / NFC).",
    voice_summary_eg: "ده موبايل ذكي يا هندسة! الأسعار في مصر بتبدأ من حوالي سبعة آلاف جنيه للفئة الاقتصادية ولحد سبعين ألف للفلاجشيب، وتقدر تشتريه بضمان محلي من بي تك أو أمازون مصر أو نون.",
    prices_egp: { new_range: "7,000 – 78,000 EGP", used_range: "4,500 – 56,000 EGP", price_tier: "متعددة الفئات" },
    variants_and_types: ["اقتصادي (Redmi / Samsung A15–A25 / Realme)", "فئة متوسطة عليا (Samsung A55 / Poco X / Reno)", "فئة رائدة Flagship (iPhone Pro / Galaxy S Ultra)"],
    specs: { "المعالج": "ARM SoC (Snapdragon / Apple / Dimensity)", "الشاشة": "6.1\" – 6.9\" AMOLED / LCD (90–120Hz)", "الذاكرة": "64GB – 1TB | 4–16GB RAM", "البطارية": "4000 – 5500 mAh شحن سريع", "الاتصال": "4G/5G • Wi-Fi 6 • Bluetooth • NFC", "النظام": "Android / iOS" },
    pros: ["جهاز متكامل للاتصال والتصوير والإنتاجية في الجيب", "توافر قطع الغيار والإكسسوارات في كل محافظات مصر"],
    cons: ["ارتفاع أسعار الفئة الرائدة وتفاوت الضمان بين المحلي والدولي", "تراجع عمر البطارية بعد سنتين من الاستخدام الكثيف"],
    alternatives: ["Samsung Galaxy A55 (فئة متوسطة متوازنة)", "Xiaomi Redmi Note 13 Pro", "iPhone 13 / 15 (للتصوير والأداء المستقر)"],
    buying_tip_eg: "تأكد قبل الشراء في مصر من وجود ختم الضمان المحلي وتفعيل الجهاز على الشبكات المصرية (تطبيق تليفوني) لتجنب أي رسوم جمركية.",
    physical_places_egypt: ["فروع B.TECH و Dream 2000 بجميع المحافظات", "توكيلات Tradeline و Switch Plus (لأبل)", "شارع عبد العزيز ومول السراج بالقاهرة"],
    search_query: "smartphone mobile phone"
  },
  "laptop": {
    entity_type: "product",
    brand_and_model: "Laptop Computer",
    ar_name: "حاسوب محمول (لاب توب)",
    category: "Computing Hardware",
    description_ar: "حاسوب محمول متكامل للبرمجة والتصميم والهندسة، يضم معالجاً متعدد الأنوية وقرص NVMe SSD سريعاً وبطارية مدمجة.",
    voice_summary_eg: "ده لاب توب يا هندسة! الأسعار في مصر بتبدأ من عشرين ألف جنيه للأنواع العملية وبتوصل لمية ألف لأجهزة الجيمنج والوركستيشن، وأشهر أماكن الشراء مول البستان وسيجما كمبيوتر وبي تك.",
    prices_egp: { new_range: "20,000 – 110,000 EGP", used_range: "11,000 – 48,000 EGP", price_tier: "هندسي / أعمال" },
    variants_and_types: ["استيراد أعمال (ThinkPad / Dell Latitude / EliteBook)", "جيمنج وهندسة (HP Victus / Lenovo LOQ / ASUS TUF)", "ألترابوك خفيف (MacBook Air / Zenbook)"],
    specs: { "المعالج": "Intel Core i5/i7/Ultra / AMD Ryzen / Apple M", "الذاكرة": "8–64GB DDR4/DDR5 RAM", "التخزين": "256GB – 2TB NVMe SSD", "الشاشة": "13.3\" – 16\" IPS / OLED", "المنافذ": "USB-C / Thunderbolt / HDMI / Wi-Fi 6", "التغذية": "شاحن 45W – 240W" },
    pros: ["أداء عالٍ للبرمجة والمحاكاة الهندسية وسهولة التنقل", "إمكانية ترقية الرام والـ SSD في معظم موديلات ويندوز"],
    cons: ["الحرارة العالية أثناء الضغط في أجهزة الجيمنج دون قاعدة تبريد", "بطارية أقل مقارنة بالألترابوك في الأجهزة ذات كارت الشاشة المنفصل"],
    alternatives: ["Lenovo LOQ 15 (أفضل قيمة للبرمجة والهندسة)", "HP Victus 15 RTX", "Lenovo ThinkPad T14 استيراد (ميزانية اقتصادية)"],
    buying_tip_eg: "لو بتشتري لاب للبرمجة والهندسة في مصر، ركّز على رام لا تقل عن 16GB وقرص SSD NVMe وشاشة IPS مريحة للعين، وراجع الضمان الوكيل في مول البستان.",
    physical_places_egypt: ["مول البستان — وسط البلد القاهرة (أكبر تجمع)", "سوق العصر — مصر الجديدة", "فروع Sigma Computer و 2B و B.TECH"],
    search_query: "laptop computer rtx core i7"
  },
  "mouse": {
    entity_type: "product",
    brand_and_model: "Optical / Wireless Computer Mouse",
    ar_name: "فأرة حاسوب (ماوس)",
    category: "Input Peripheral",
    description_ar: "أداة تأشير إلكترونية عالية الدقة تعتمد على مستشعر بصري أو ليزري لترجمة حركة اليد إلى مؤشر الشاشة.",
    voice_summary_eg: "ده ماوس كمبيوتر يا هندسة! سعره في السوق المصري من مية وخمسين جنيه للعادي وبيوصل لأربعة آلاف جنيه للأنواع الاحترافية اللاسلكية، وموجود في مول البستان وسيجما وأمازون.",
    prices_egp: { new_range: "150 – 5,200 EGP", used_range: "100 – 2,600 EGP", price_tier: "ملحقات كمبيوتر" },
    variants_and_types: ["ماوس سلكي مكتبي اقتصادي", "ماوس لاسلكي صامت (Logitech M331 / Pebble)", "ماوس جيمنج وإنتاجية (Logitech G102 / MX Master / Redragon)"],
    specs: { "المستشعر": "Optical LED / HERO / PixArt", "الحساسية": "800 – 25,600 DPI", "الاتصال": "USB-A / 2.4GHz Dongle / Bluetooth", "الأزرار": "3 – 8 أزرار قابلة للبرمجة", "معدل الاستجابة": "125Hz – 1000Hz", "البطارية": "سلكي أو شحن Type-C / AA" },
    pros: ["دقة وسرعة حركة أعلى بكثير من تاتش اللاب توب", "تنوع هائل يناسب كل الميزانيات"],
    cons: ["الأنواع الرخيصة جداً تتعرض لمشكلة Double-Click بسرعة", "الماوسات اللاسلكية الرخيصة تستهلك بطاريات بشكل متكرر"],
    alternatives: ["Logitech G102 Lightsync (اقتصادي ممتاز)", "Redragon M711 Cobra", "Logitech MX Master 3S (احترافي للبرمجة)"],
    buying_tip_eg: "تجنب الماوسات المقلدة في السوق المصري؛ اشترِ من وكيل معتمد مثل سيجما أو البدر جروب وتأكد من وجود السيريال الأصلي.",
    physical_places_egypt: ["مول البستان — باب اللوق", "فروع Sigma Computer و El Badr Group", "فروع 2B Egypt وأمازون مصر"],
    search_query: "logitech wireless gaming mouse"
  },
  "keyboard": {
    entity_type: "product",
    brand_and_model: "Computer Keyboard",
    ar_name: "لوحة مفاتيح (كيبورد)",
    category: "Input Peripheral",
    description_ar: "وحدة إدخال أساسية للكتابة والبرمجة، تعتمد على مصفوفة مفاتيح (ميكانيكية أو غشائية) وميكروكنترولر USB/لاسلكي.",
    voice_summary_eg: "دي لوحة مفاتيح كيبورد! سعرها في مصر بيبدأ من متين وخمسين جنيه للأنواع العادية وبيوصل لستة آلاف جنيه للكيبوردات الميكانيكية للبرمجة والجيمنج.",
    prices_egp: { new_range: "250 – 6,800 EGP", used_range: "150 – 3,200 EGP", price_tier: "ملحقات كمبيوتر" },
    variants_and_types: ["كيبورد Membrane اقتصادي", "كيبورد ميكانيكي Mechanical (Red هادئ / Blue صوت عالي / Brown متوازن)", "كيبورد لاسلكي مدمج 60% / 75% / TKL"],
    specs: { "نوع السويتش": "Mechanical / Membrane / Scissor", "الاتصال": "USB-C / 2.4GHz / Bluetooth", "المقاس": "Full-Size / TKL / 60%", "الإضاءة": "بدون / Single LED / Full RGB", "Anti-Ghosting": "N-Key Rollover في الميكانيكي", "عمر الزر": "10–50 مليون ضغطة" },
    pros: ["راحة فائقة وسرعة كتابة كود أعلى خصوصاً في الميكانيكي", "عمر افتراضي طويل وإمكانية تغيير السويتشات (Hot-Swappable)"],
    cons: ["السويتش الأزرق (Blue) صوته مرتفع وقد يزعج الآخرين", "الحجم الكامل يأخذ مساحة كبيرة على المكتب"],
    alternatives: ["Redragon K552 Kumara (أشهر ميكانيكي اقتصادي)", "Aula F75 Wireless", "Logitech K380 (لاسلكي هادئ للتنقل)"],
    buying_tip_eg: "لو هتشتري كيبورد للبرمجة والمذاكرة بالليل، اختار Red أو Brown Switches لأن صوتهم هادي ومريح مقارنة بالـ Blue.",
    physical_places_egypt: ["مول البستان — وسط البلد", "سوق العصر — روكسي", "فروع Sigma و El Badr Group و 2B"],
    search_query: "mechanical keyboard rgb"
  },
  "tv": {
    entity_type: "product",
    brand_and_model: "Monitor / Electronic Display",
    ar_name: "شاشة عرض إلكترونية (مونيتور)",
    category: "Output Display",
    description_ar: "شاشة عرض رقمية عالية الدقة للعمل البرمجي والتصميم أو العرض التلفزيوني، تدعم منافذ HDMI و DisplayPort.",
    voice_summary_eg: "دي شاشة عرض إلكترونية! أسعار شاشات الكمبيوتر الـ IPS في مصر بتبدأ من حوالي خمسة آلاف جنيه وبتوصل لأربعين ألف للشاشات الاحترافية الـ 4K والجيمنج.",
    prices_egp: { new_range: "4,800 – 45,000 EGP", used_range: "2,400 – 19,000 EGP", price_tier: "شاشات عرض" },
    variants_and_types: ["شاشات 24 بوصة IPS للبرمجة (75–100Hz)", "شاشات جيمنج 144Hz–240Hz", "شاشات 2K / 4K بألوان دقيقة للتصميم"],
    specs: { "نوع اللوحة": "IPS / VA / OLED", "الدقة": "1080p FHD / 2K QHD / 4K UHD", "معدل التحديث": "60Hz – 240Hz", "زمن الاستجابة": "0.5ms – 5ms", "المنافذ": "HDMI / DisplayPort / USB-C", "حماية العين": "Flicker-Free & Low Blue Light" },
    pros: ["تضاعف إنتاجية البرمجة بتقسيم النوافذ وراحة العين", "دقة ألوان وزوايا رؤية ممتازة في شاشات IPS"],
    cons: ["أسعار الشاشات الجديدة ارتفعت مؤخراً", "تحتاج فحص Dead Pixels قبل الاستلام"],
    alternatives: ["Samsung Odyssey G3 / G4", "AOC 24G2SP IPS 165Hz", "Dell P2422H استيراد (ممتازة للبرمجة)"],
    buying_tip_eg: "افحص الشاشة في المحل على خلفية بيضاء وسوداء وحمراء للتأكد من عدم وجود بيكسلات ميتة (Dead Pixels) أو تسريب إضاءة شديد.",
    physical_places_egypt: ["مول البستان وسوق العصر", "فروع Sigma Computer و Maximum Hardware", "فروع B.TECH و Carrefour"],
    search_query: "ips computer monitor 24 inch"
  },
  "remote": {
    entity_type: "product",
    brand_and_model: "Wireless Remote Controller",
    ar_name: "ريموت تحكم عن بُعد",
    category: "Control Electronics",
    description_ar: "وحدة تحكم لاسلكية ترسل إشارات مشفرة عبر الأشعة تحت الحمراء (IR) أو البلوتوث لتشغيل الشاشات وأجهزة التكييف.",
    voice_summary_eg: "ده ريموت تحكم عن بُعد! سعره في مصر ما بين تسعين وميتين وخمسين جنيه للعادي وبيوصل لحد تسعمية جنيه للريموت السمارت بالمايك.",
    prices_egp: { new_range: "90 – 950 EGP", used_range: "50 – 400 EGP", price_tier: "اقتصادية" },
    variants_and_types: ["ريموت IR تقليدي", "ريموت سمارت بلوتوث بالأوامر الصوتية", "ريموت ماجيك (LG Magic Remote)"],
    specs: { "التقنية": "IR 38kHz / Bluetooth", "المدى": "5 – 15 متر", "التغذية": "2x AAA Batteries", "الاستخدام": "TV / AC / Receiver" },
    pros: ["رخيص وسهل الاستبدال ومتوفر في كل مكان", "الأنواع السمارت تدعم البحث الصوتي"],
    cons: ["الريموتات التجارية تفقد استجابتها بسرعة مقارنة بالأصلي", "تتأثر بسقوطها المتكرر أو تسرب البطاريات"],
    alternatives: ["الريموت الأصلي من التوكيل", "ريموت متعدد Universal", "تطبيق الهاتف عبر IR Blaster"],
    buying_tip_eg: "استخدم بطاريات Alkaline أصلية دائماً عشان ما تملّحش وتبوظ البوردة الداخلية للريموت.",
    physical_places_egypt: ["باب اللوق وشارع عبد العزيز", "أمازون ونون مصر", "محلات الإلكترونيات والستالايت"],
    search_query: "smart tv remote control"
  },
  "clock": {
    entity_type: "product",
    brand_and_model: "Clock / Smart Watch",
    ar_name: "ساعة (حائط / مكتب / ذكية)",
    category: "Timepiece & Wearables",
    description_ar: "جهاز لقياس الوقت بدقة عبر مذبذب كوارتز أو نظام رقمي ذكي، وتوفر الساعات الذكية قياس النبض والإشعارات.",
    voice_summary_eg: "دي ساعة! أسعار ساعات المكتب والحيطة في مصر من ميتين لألفين جنيه، ولو ساعة ذكية بتبدأ من ألف وخمسمية لحد عشرين ألف جنيه حسب الماركة.",
    prices_egp: { new_range: "200 – 18,000 EGP", used_range: "120 – 10,000 EGP", price_tier: "متنوعة" },
    variants_and_types: ["ساعات حائط ومكتب رقمية LED", "ساعات كلاسيك كوارتز", "ساعات ذكية (Huawei / Xiaomi / Apple Watch)"],
    specs: { "الآلية": "Quartz / RTC / Smart SoC", "الشاشة": "Analog / LED / AMOLED", "التغذية": "بطارية AA / شحن مغناطيسي", "الدقة": "عالية جداً" },
    pros: ["تنظيم الوقت ومتابعة الإشعارات والصحة في النسخ الذكية"],
    cons: ["انتشار الساعات الذكية الهاي كوبي في السوق ببطاريات ضعيفة"],
    alternatives: ["Xiaomi Redmi Watch 4", "Huawei Watch Fit 3", "ساعات كاسيو الأصلية"],
    buying_tip_eg: "ابتعد عن الساعات الذكية المقلدة المجهولة واختار ماركة أصلية اقتصادية زي شاومي أو هواوي لبطارية ومستشعرات حقيقية.",
    physical_places_egypt: ["فروع B.TECH و 2B و Mi Store", "ايكيا مصر ورنين (لساعات المكتب)", "أمازون ونون مصر"],
    search_query: "smart watch digital clock"
  },
  "book": {
    entity_type: "product",
    brand_and_model: "Book / Academic Reference",
    ar_name: "كتاب / مرجع علمي",
    category: "Educational Media",
    description_ar: "كتاب مطبوع أو مرجع هندسي وعلمي لتوثيق ونقل المعرفة والمناهج الدراسية.",
    voice_summary_eg: "ده كتاب أو مرجع ورقي! متوسط أسعار الكتب في مصر من تمانين لستمية جنيه وموجود في مكتبات الشروق وديوان وسور الأزبكية.",
    prices_egp: { new_range: "80 – 750 EGP", used_range: "30 – 250 EGP", price_tier: "تعليمي" },
    variants_and_types: ["مراجع هندسية وبرمجية", "كتب جامعية ومذكرات", "كتب ثقافية وروايات"],
    specs: { "الخامة": "ورق مطبوع", "الغلاف": "Paperback / Hardcover", "الاستخدام": "دراسة وبحث علمي", "صديق للبيئة": "قابل لإعادة التدوير" },
    pros: ["تركيز أعلى أثناء المذاكرة بدون إجهاد الشاشات", "مرجع دائم يمكن التدوين عليه"],
    cons: ["ثقيل الحمل مقارنة بالـ PDF", "ارتفاع أسعار الطبعات الأصلية المستوردة"],
    alternatives: ["النسخة الرقمية E-Book / PDF", "الطبعات المستعملة في سور الأزبكية"],
    buying_tip_eg: "للمراجع الهندسية الغالية، هتلاقي نسخ ممتازة بربع السعر في سور الأزبكية أو مكتبات محيط الجامعات.",
    physical_places_egypt: ["مكتبات الشروق وديوان", "سور الأزبكية — العتبة", "عصير الكتب وأمازون مصر"],
    search_query: "engineering programming book"
  },
  "backpack": {
    entity_type: "product",
    brand_and_model: "Laptop Backpack",
    ar_name: "حقيبة ظهر (شنطة لاب توب)",
    category: "Personal Gear",
    description_ar: "حقيبة ظهر مبطنة ومقسمة لحماية ونقل اللاب توب والكتب والأدوات الهندسية بتوزيع وزن مريح للظهر.",
    voice_summary_eg: "دي شنطة ظهر للاب توب! أسعارها في مصر من أربعمية وخمسين جنيه وبتوصل لتلات آلاف وتمنمية جنيه للأنواع المبطنة والمضادة للمياه.",
    prices_egp: { new_range: "450 – 3,800 EGP", used_range: "250 – 1,500 EGP", price_tier: "متوسطة" },
    variants_and_types: ["شنط قماش يومية خفيفة", "شنط لاب توب مبطنة ضد الرذاذ + USB", "شنط Anti-Theft صلبة"],
    specs: { "الخامة": "Polyester / Waterproof Nylon", "المقاس": "تستوعب لاب حتى 15.6\" – 17\"", "السعة": "20L – 35L", "الحماية": "بطانة فوم للظهر واللاب" },
    pros: ["حماية اللاب توب من الصدمات والمطر", "توزيع الوزن على الكتفين"],
    cons: ["السوست الضعيفة في الأنواع الرخيصة تبوظ بسرعة"],
    alternatives: ["Lenovo B210 (اقتصادية وعملية جداً)", "Tigernu Anti-Theft", "HP Prelude Pro"],
    buying_tip_eg: "تأكد إن قاعدة الشنطة فيها تبطين سميك من تحت عشان اللاب ميتخبطش لما تحط الشنطة على الأرض.",
    physical_places_egypt: ["مول البستان ووسط البلد", "فروع 2B و B.TECH", "أمازون ونون مصر"],
    search_query: "waterproof laptop backpack 15.6"
  },
  "bottle": {
    entity_type: "product",
    brand_and_model: "Water / Thermal Bottle",
    ar_name: "زجاجة مياه / سوائل",
    category: "Everyday Object",
    description_ar: "عبوة مخصصة لحفظ السوائل؛ يُنصح بإبعادها عن اللاب توب والراسبيري باي والـ ESP32 لتجنب التلف.",
    voice_summary_eg: "دي زجاجة سوائل! خلي بالك بس نبعدها عن الهاردوير عشان الأمان. أسعار الزجاجات الحرارية الاستانلس في مصر من ميتين لسبعمية جنيه.",
    prices_egp: { new_range: "15 – 750 EGP", used_range: "—", price_tier: "يومية" },
    variants_and_types: ["زجاجات بلاستيك صحية Tritan BPA-Free", "زجاجات حرارية استانلس 304", "زجاجات مياه معبأة عادية"],
    specs: { "الخامة": "PET / Tritan / Stainless 304", "السعة": "330ml – 1500ml", "تحذير": "أبعدها عن الدوائر الإلكترونية", "العزل": "حتى 12 ساعة للحراري" },
    pros: ["الحرارية تحفظ برودة وسخونة المياه لساعات طويلة"],
    cons: ["خطر الانسكاب بجانب الأجهزة الكهربائية"],
    alternatives: ["زجاجة حرارية Tank / Mintra", "زجاجات Tritan الرياضية"],
    buying_tip_eg: "اختار دائماً زجاجات مكتوب عليها BPA-Free أو ستانلس ستيل غذائي 304 لسلامتك الصحية.",
    physical_places_egypt: ["كارفور وسبينيس وهايبر وان", "فروع Mintra وأمازون ونون مصر"],
    search_query: "stainless thermal water bottle"
  },
  "cup": {
    entity_type: "product",
    brand_and_model: "Cup / Thermal Travel Mug",
    ar_name: "كوب / مج مشروبات",
    category: "Everyday Object",
    description_ar: "كوب للمشروبات الساخنة أو الباردة؛ يُصنف كعنصر عالي الخطورة للانسكاب بجانب أجهزة الكمبيوتر.",
    voice_summary_eg: "ده كوب مشروبات! خلي بالك يا هندسة تبعده عن الكيبورد والهاردوير. أسعار المجات الحرارية في مصر من مية وخمسين لسبعمية جنيه.",
    prices_egp: { new_range: "45 – 800 EGP", used_range: "—", price_tier: "يومية" },
    variants_and_types: ["مج سيراميك مكتبي", "مج حراري محكم الغلق (Travel Mug)", "أكواب زجاجية مزدوجة الجدار"],
    specs: { "الخامة": "سيراميك / ستانلس مزدوج", "السعة": "250 – 450 ml", "الأمان": "خطر انسكاب سوائل", "العزل": "4 – 8 ساعات للحراري" },
    pros: ["المج الحراري بغطاء محكم يمنع الانسكاب على المكتب"],
    cons: ["المجات المفتوحة أكبر سبب لتلف لوحات المفاتيح"],
    alternatives: ["مج حراري محكم الغلق للمكتب الهندسي"],
    buying_tip_eg: "لو بتشرب قهوة أو شاي جنب اللاب توب، هات مج حراري بغطاء محكم (Leak-Proof) تحمي بيه جهازك.",
    physical_places_egypt: ["كارفور ورنين وايكيا", "أمازون ونون مصر"],
    search_query: "leak proof thermal coffee mug"
  },
  "chair": {
    entity_type: "obstacle",
    brand_and_model: "Chair (Static Obstacle)",
    ar_name: "كرسي — عائق ثابت",
    category: "Navigation Obstacle",
    description_ar: "قطعة أثاث مكتبية؛ يُصنف بالنسبة للروبوت المستقل كعائق ثابت يتطلب الالتفاف حوله.",
    voice_summary_eg: "تم رصد كرسي قدام العربية، وده متصنف كعائق ثابت في مسار الحركة ويفضل تغيير الاتجاه لتفاديه.",
    prices_egp: { new_range: "1,100 – 15,000 EGP", used_range: "500 – 5,500 EGP", price_tier: "أثاث / عائق" },
    variants_and_types: ["كرسي مكتبي طبي شبك (Mesh)", "كرسي جيمنج قابل للإمالة", "كرسي قاعات ثابت"],
    specs: { "تصنيف الروبوت": "Static Obstacle", "الإجراء": "تغيير المسار (Reroute)", "الأولوية": "متوسطة", "الخامة": "معدن / شبك / فوم" },
    pros: ["الكرسي الطبي المريح يحمي الظهر أثناء ساعات البرمجة الطويلة"],
    cons: ["يمثل عائقاً ثابتاً أمام حركة الروبوت داخل المعمل"],
    alternatives: ["كراسي مكتب طبية بمسند قطنية (Lumbar Support)"],
    buying_tip_eg: "للمذاكرة والبرمجة الطويلة، الكرسي الشبك الطبي أفضل وأبرد في صيف مصر من كراسي الجلد.",
    physical_places_egypt: ["ايكيا مصر وموبليانا", "معارض الأثاث المكتبي والمناصرة", "أمازون مصر"],
    search_query: "ergonomic mesh office chair"
  },
  "arduino": {
    entity_type: "hardware_component",
    brand_and_model: "Arduino / Microcontroller Board",
    ar_name: "بوردة أردوينو / ميكروكنترولر",
    category: "Embedded Hardware",
    description_ar: "بوردة تطوير إلكترونية مفتوحة المصدر للتحكم في الحساسات والمواتير ومشاريع الروبوتات والأنظمة المدمجة.",
    voice_summary_eg: "دي بوردة ميكروكنترولر أردوينو يا هندسة! سعرها في مصر ما بين متين وخمسين لستمية جنيه حسب النوع، وموجودة في رام إلكترونيكس وفيوتشر إلكترونيكس بباب اللوق.",
    prices_egp: { new_range: "250 – 750 EGP", used_range: "150 – 400 EGP", price_tier: "قطع هندسية" },
    variants_and_types: ["Arduino Uno R3 (ATmega328P)", "Arduino Nano (حجم صغير)", "Arduino Mega 2560 (أطراف أكثر)"],
    specs: { "جهد التشغيل": "5V (مدخل 7–12V)", "المعالج": "ATmega328P / 2560", "البرمجة": "C/C++ via Arduino IDE", "الأطراف": "14 Digital + 6 Analog" },
    pros: ["سهل البرمجة جداً ومكتباته ضخمة للمبتدئين والمشاريع"],
    cons: ["لا يحتوي على Wi-Fi أو Bluetooth مدمج (عكس ESP32)"],
    alternatives: ["ESP32 DevKit / ESP32-S3 (أقوى وبه Wi-Fi)", "Raspberry Pi Pico"],
    buying_tip_eg: "للمشاريع اللي محتاجة واي فاي أو ربط بموقع ويب، الـ ESP32 أفضل وأرخص من شراء أردوينو مع موديول واي فاي منفصل.",
    physical_places_egypt: ["RAM Electronics — وسط البلد", "Future Electronics — باب اللوق", "Maker Electronics أونلاين"],
    search_query: "arduino uno esp32"
  },
  "esp32": {
    entity_type: "hardware_component",
    brand_and_model: "ESP32 / ESP32-S3 Wi-Fi Board",
    ar_name: "بوردة ESP32 / ESP32-S3 الذكية",
    category: "IoT & Robotics Hardware",
    description_ar: "ميكروكنترولر ثنائي النواة مزود بواي فاي وبلوتوث مدمجين، مثالي للروبوتات الذكية وإنترنت الأشياء (IoT).",
    voice_summary_eg: "دي بوردة إي إس بي 32 يا هندسة، قلب مشاريع الروبوتات والإنترنت! سعرها في مصر ما بين متين وخمسين وخمسمية وخمسين جنيه في رام وفيوتشر إلكترونيكس.",
    prices_egp: { new_range: "260 – 650 EGP", used_range: "180 – 350 EGP", price_tier: "قطع هندسية" },
    variants_and_types: ["ESP32 DevKit V1 (30/38 Pin)", "ESP32-S3 (دعم AI و USB أصلي)", "ESP32-CAM (بكاميرا مدمجة OV2640)"],
    specs: { "جهد المنطق": "3.3V (تغذية USB 5V)", "المعالج": "Dual-Core 240MHz", "الاتصال": "Wi-Fi + Bluetooth BLE", "البرمجة": "Arduino IDE / ESP-IDF / MicroPython" },
    pros: ["سرعة عالية وواي فاي مدمج وسعر اقتصادي جداً"],
    cons: ["أطرافه تعمل بـ 3.3 فولت فقط ولا تتحمل 5 فولت مباشرة"],
    alternatives: ["ESP8266 NodeMCU (أرخص للمشاريع البسيطة)", "Raspberry Pi Zero 2 W"],
    buying_tip_eg: "احرص على توصيل تغذية مستقرة لمواتير العربية منفصلة عن الـ ESP32 عشان البوردة متعملش Restart مع سحب الأمبير.",
    physical_places_egypt: ["RAM Electronics — وسط البلد", "Future Electronics — القاهرة", "Maker Electronics و Lampatronics"],
    search_query: "esp32 s3 cam"
  },
  "headphones": {
    entity_type: "product",
    brand_and_model: "Headphones / Wireless Earbuds",
    ar_name: "سماعة رأس / سماعة لاسلكية (إيربودز)",
    category: "Audio Electronics",
    description_ar: "جهاز صوتي شخصي سلكي أو بلوتوث للاستماع والمكالمات، تدعم الفئات المتقدمة عزل الضوضاء النشط (ANC).",
    voice_summary_eg: "دي سماعة صوتية! أسعار السماعات البلوتوث في مصر بتبدأ من خمسمية جنيه وبتوصل لحد اتناشر ألف جنيه للأنواع الاحترافية بعزل الضوضاء.",
    prices_egp: { new_range: "450 – 14,000 EGP", used_range: "250 – 7,500 EGP", price_tier: "صوتيات" },
    variants_and_types: ["سماعات TWS لاسلكية (Soundcore / Oraimo / AirPods)", "سماعات رأس Over-Ear بعزل ضوضاء", "سماعات جيمنج بمايك احترافي"],
    specs: { "الاتصال": "Bluetooth 5.3 / AUX 3.5mm / USB", "عزل الضوضاء": "ENC للمكالمات / ANC نشط", "البطارية": "6 – 40 ساعة مع العلبة", "الشحن": "USB-C Fast Charge" },
    pros: ["عزل ممتاز للتركيز أثناء المذاكرة والبرمجة", "حرية الحركة في النسخ اللاسلكية"],
    cons: ["انتشار السماعات المقلدة بكثرة في السوق"],
    alternatives: ["Anker Soundcore R50i / Liberty 4 NC", "Oraimo FreePods", "HyperX Cloud II (جيمنج)"],
    buying_tip_eg: "لو ميزانيتك اقتصادية، اشتري سماعة أصلية من Anker Soundcore أو Oraimo أفضل 100 مرة من أي AirPods مقلدة.",
    physical_places_egypt: ["فروع B.TECH و 2B و Tradeline", "أمازون ونون مصر"],
    search_query: "anker soundcore wireless earbuds headphones"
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
    description_ar: `تم رصد العنصر (${title}) بواسطة الرؤية الحاسوبية. للحصول على الموديل الدقيق والمميزات والعيوب والأسعار الفعلية في مصر، تأكد من تفعيل مفتاح Gemini API.`,
    voice_summary_eg: `تم رصد ${title} قدام العربية يا هندسة! فعّل مفتاح الذكاء الاصطناعي عشان أديك الموديل بالظبط والمميزات والعيوب وسعره في السوق المصري.`,
    prices_egp: { new_range: "فعّل AI للسعر الدقيق", used_range: "—", price_tier: "عام" },
    variants_and_types: ["فعّل Gemini AI لعرض جميع الأنواع والفئات"],
    specs: { "التصنيف": title, "المحرك": "COCO-SSD Local", "النوع": group.toUpperCase(), "الحالة": "تم الرصد" },
    pros: ["تم التعرف عليه لحظياً بدون استهلاك إنترنت"],
    cons: ["يتطلب Gemini Vision لتحديد الماركة والموديل التجاري الدقيق"],
    alternatives: ["اضغط فحص فوري مع تفعيل Gemini API لمقارنة البدائل"],
    buying_tip_eg: "تأكد من تفعيل مفتاح Gemini المجاني من أيقونة النجمة بالأعلى للحصول على تحليل احترافي لأي منتج في العالم.",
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

// === v6.0 Everyday Items, Tablets & Honest Unknown Profiles ===
OBJECT_DATABASE["tablet"] = {
  entity_type: "product",
  brand_and_model: "Tablet Computer (iPad / Android Tab)",
  ar_name: "جهاز لوحي (تابلت)",
  category: "Tablet Computer",
  description_ar: "جهاز لوحي بشاشة لمس كبيرة (7 إلى 13 بوصة) بدون لوحة مفاتيح ثابتة، مثالي للمذاكرة وقراءة الـ PDF والرسم الهندسي وتدوين الملاحظات.",
  voice_summary_eg: "ده تابلت يا هندسة، مش موبايل ولا لاب توب! ممتاز للمذاكرة والـ PDF، وأسعاره في مصر بتبدأ من خمسة آلاف جنيه للاقتصادي ولحد خمسين ألف للآيباد برو.",
  prices_egp: { new_range: "5,500 – 55,000 EGP", used_range: "3,500 – 32,000 EGP", price_tier: "أجهزة لوحية" },
  variants_and_types: ["تابلت اقتصادي للدراسة (Lenovo Tab / Galaxy Tab A9)", "تابلت بالقلم للمذاكرة (Galaxy Tab S9 FE / Xiaomi Pad 6)", "فئة احترافية (Apple iPad Air / iPad Pro)"],
  specs: { "الشاشة": "8.7\" – 13\" IPS / AMOLED", "دعم القلم": "Stylus / S-Pen / Apple Pencil", "البطارية": "7000 – 10,000+ mAh", "النظام": "Android / iPadOS" },
  pros: ["شاشة مريحة جداً لقراءة الكتب والمحاضرات والـ PDF", "بطارية تدوم طوال اليوم الدراسي وخفيف الوزن"],
  cons: ["لا يغني بالكامل عن اللاب توب في البرمجة الثقيلة وبرامج الهندسة"],
  alternatives: ["Samsung Galaxy Tab S9 FE (معه القلم في العلبة)", "Xiaomi Pad 6", "Apple iPad 10th Gen"],
  buying_tip_eg: "لو هتجيبه للمذاكرة والجامعة، اختار موديل بيدعم Palm Rejection وقلم مخصص زي Galaxy Tab S9 FE أو iPad.",
  physical_places_egypt: ["فروع B.TECH و 2B", "توكيلات Tradeline و Switch Plus", "أمازون ونون مصر"],
  search_query: "tablet ipad samsung galaxy tab"
};

OBJECT_DATABASE["glasses"] = {
  entity_type: "everyday_item",
  brand_and_model: "Eyeglasses / Sunglasses",
  ar_name: "نظارة (طبية / شمسية)",
  category: "Eyewear & Accessories",
  description_ar: "نظارة لحماية العين من أشعة الشمس أو تصحيح النظر أو الحماية من الضوء الأزرق المنبعث من شاشات البرمجة.",
  voice_summary_eg: "يا سلام على الشياكة! دي نضارة جميلة يا هندسة، ولو بتقعد كتير قدام الكود أنصحك بعدسات Blue Cut لحماية عينك.",
  prices_egp: { new_range: "350 – 8,500 EGP", used_range: "—", price_tier: "إكسسوارات وبصريات" },
  variants_and_types: ["نظارة طبية بعدسات Blue Cut للشاشات", "نظارة شمسية UV400 Polarized", "نظارة فريم طبي مع كليب شمس مغناطيسي"],
  specs: { "الحماية": "UV400 / Anti-Reflection / Blue Cut", "الخامة": "Acetate / TR90 / Metal", "الاستخدام": "تصحيح نظر أو حماية من الشمس", "الوزن": "خفيف للاستخدام اليومي" },
  pros: ["حماية العين من إجهاد الشاشات والأشعة فوق البنفسجية"],
  cons: ["العدسات الرخيصة غير المفلترة تضر العين في الشمس"],
  alternatives: ["عدسات Blue Cut للبرمجة", "نظارات Polarized للقيادة"],
  buying_tip_eg: "أهم حاجة في النضارة الشمسية إنها تكون UV400 حقيقية مش مجرد زجاج غامق، ودايماً نظفها بمنديل مايكروفايبر.",
  physical_places_egypt: ["محلات البصريات (مغربي / بركة / الجولدن)", "وسط البلد وشارع شريف", "أمازون ونون مصر"],
  search_query: "blue light blocking sunglasses eyeglasses"
};

OBJECT_DATABASE["keys"] = {
  entity_type: "everyday_item",
  brand_and_model: "Metal Keys / Keychain",
  ar_name: "مفاتيح (شقة / سيارة)",
  category: "Personal Essentials",
  description_ar: "مجموعة مفاتيح معدنية لفتح الأقفال والأبواب أو تشغيل السيارة، غالباً ما تُحفظ في ميدالية مفاتيح.",
  voice_summary_eg: "هاها! دي مفاتيح شقة تقريباً يا هندسة، خلي بالك عليها كويس أوعى تنساها جوه الشقة وتقف على السلم بالليل!",
  prices_egp: { new_range: "20 – 150 EGP (للنسخة)", used_range: "—", price_tier: "متعلقات شخصية" },
  variants_and_types: ["مفاتيح شقة عادية أو كمبيوتر", "مفاتيح سيارة بريموت وشفرة Immobilizer", "أقفال ذكية بالبصمة (Smart Lock)"],
  specs: { "الخامة": "نحاس مطلي / فولاذ", "الاستخدام": "تأمين وفتح الأبواب", "الأمان": "يُفضل عمل نسخة احتياطية", "ملاحظة": "لا تنشر صورة قريبة لأسنان المفتاح أونلاين" },
  pros: ["أداة أمان يومية لا غنى عنها"],
  cons: ["سهلة النسيان أو الضياع بدون ميدالية واضحة أو AirTag"],
  alternatives: ["أقفال ذكية بالبصمة والرقم السري", "تتبع المفاتيح بـ AirTag / SmartTag"],
  buying_tip_eg: "خلي دايماً نسخة احتياطية مع حد قريب منك، وممكن تركب عليها Smart Tag لو بتنسى مكانها كتير.",
  physical_places_egypt: ["محلات نسخ المفاتيح والأقفال", "أمازون مصر (ميداليات وأجهزة تتبع)"],
  search_query: "keychain smart key finder tracker"
};

// === ROVER_AUTO_DB_EXPORT ===
window.__ROVER_DB_EXPORTS__ = window.__ROVER_DB_EXPORTS__ || {};
try { if (typeof ELECTRONIC_CLASSES !== 'undefined' && typeof ELECTRONIC_CLASSES !== 'function') window.__ROVER_DB_EXPORTS__['ELECTRONIC_CLASSES'] = ELECTRONIC_CLASSES; } catch(e) {}
try { if (typeof OBSTACLE_CLASSES !== 'undefined' && typeof OBSTACLE_CLASSES !== 'function') window.__ROVER_DB_EXPORTS__['OBSTACLE_CLASSES'] = OBSTACLE_CLASSES; } catch(e) {}
try { if (typeof OBJECT_DATABASE !== 'undefined' && typeof OBJECT_DATABASE !== 'function') window.__ROVER_DB_EXPORTS__['OBJECT_DATABASE'] = OBJECT_DATABASE; } catch(e) {}
