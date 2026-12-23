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

// === ROVER_EXTENDED_CATALOG ===
const ROVER_CATALOG = [
  // ==================== 1. موبايلات — سامسونج (Samsung) ====================
  {
    id: 'samsung_a15', cocoClass: 'cell phone', group: '📱 موبايلات سامسونج (Samsung)',
    ar_name: 'سامسونج جالاكسي A15', en_name: 'Samsung Galaxy A15', category: 'موبايلات سامسونج',
    keywords: ['samsung', 'galaxy', 'a15', 'a16', 'a05', 'a06', 'سامسونج', 'جالاكسي'],
    price_new_egp: '7,200 - 8,800 ج.م', price_used_egp: '5,200 - 6,500 ج.م',
    description_ar: 'هاتف اقتصادي شهير جداً في مصر بشاشة Super AMOLED 90Hz وبطارية قوية 5000 مللي أمبير.',
    voice_eg: 'ده موبايل سامسونج جالاكسي A15، من أكتر الموبايلات مبيعاً في مصر، شاشته أموليد ممتازة وسعره اقتصادي جداً.',
    specs: { 'الشاشة': '6.5 بوصة Super AMOLED 90Hz', 'المعالج': 'Helio G99', 'الكاميرا': '50MP ثلاثية', 'البطارية': '5000mAh شحن 25W' },
    pros: ['شاشة AMOLED ممتازة في فئته', 'أداء مستقر مع معالج Helio G99', 'تحديثات سامسونج الطويلة'],
    cons: ['الشاحن لا يأتي في العلبة', 'حواف الشاشة كبيرة نسبياً'],
    places_egypt: ['توكيل سامسونج مصر', 'بي تك (B.TECH)', 'أمازون مصر ونون', 'شارع عبد العزيز'],
    tip_eg: 'تأكد من الضمان المحلي المصري عند الشراء وتجربة الشاشة قبل الاستلام.'
  },
  {
    id: 'samsung_a55', cocoClass: 'cell phone', group: '📱 موبايلات سامسونج (Samsung)',
    ar_name: 'سامسونج جالاكسي A55 5G', en_name: 'Samsung Galaxy A55 5G', category: 'موبايلات سامسونج',
    keywords: ['samsung', 'galaxy', 'a55', 'a54', 'a35', 'سامسونج'],
    price_new_egp: '19,500 - 22,500 ج.م', price_used_egp: '15,000 - 17,500 ج.م',
    description_ar: 'هاتف فئة متوسطة عليا بخامات زجاج ومعدن ومقاومة ماء IP67 وكاميرا ثابتة بصرياً.',
    voice_eg: 'ده سامسونج جالاكسي A55، فئة متوسطة ممتازة بخامات فخمة ومقاوم للمياه والغبار وشاشته 120 هيرتز.',
    specs: { 'الشاشة': '6.6 بوصة Super AMOLED 120Hz', 'المعالج': 'Exynos 1480', 'الكاميرا': '50MP OIS', 'الحماية': 'مقاوم للماء IP67' },
    pros: ['خامات تصنيع فخمة من الألومنيوم والزجاج', 'مقاوم للماء IP67', 'تصوير فيديو مستقر جداً'],
    cons: ['سرعة الشحن 25W أبطأ من المنافسين الصينيين'],
    places_egypt: ['توكيل سامسونج', 'دريم 2000', 'بي تك', 'أمازون مصر'],
    tip_eg: 'خيار ممتاز لو بتدور على اعتمادية وخامات عالية تعيش سنين.'
  },
  {
    id: 'samsung_s24_ultra', cocoClass: 'cell phone', group: '📱 موبايلات سامسونج (Samsung)',
    ar_name: 'سامسونج جالاكسي S24 / S25 Ultra', en_name: 'Samsung Galaxy S24 Ultra', category: 'موبايلات سامسونج',
    keywords: ['samsung', 's24', 's25', 's23', 'ultra', 'سامسونج', 'الترا'],
    price_new_egp: '48,000 - 62,000 ج.م', price_used_egp: '36,000 - 44,000 ج.م',
    description_ar: 'الهاتف الرائد من سامسونج بقلم S-Pen مدمج وإطار تيتانيوم وكاميرا زووم 200 ميجابكسل.',
    voice_eg: 'ده وحش سامسونج الفلاجشيب الجالاكسي ألترا، جاي بقلم إس بن وكاميرا 200 ميجابكسل وأقوى شاشة في السوق.',
    specs: { 'الشاشة': '6.8 بوصة Dynamic AMOLED 2X', 'المعالج': 'Snapdragon 8 Gen 3', 'الكاميرا': '200MP + زووم 100x', 'المميزات': 'قلم S-Pen + تيتانيوم' },
    pros: ['أقوى كاميرا زووم وشاشة ضد الانعكاس', 'قلم S-Pen مدمج', 'أداء خارق للذكاء الاصطناعي'],
    cons: ['حجم ووزن تقيل نسبياً', 'سعر مرتفع'],
    places_egypt: ['فروع سامسونج الرسمية', 'تريدلاين / بي تك', 'أمازون مصر'],
    tip_eg: 'تأكد إنه نسخة الشرق الأوسط (ضمان محلي) عشان الضريبة الجمركية في مصر.'
  },

  // ==================== 2. موبايلات — أبل (Apple iPhone) ====================
  {
    id: 'iphone_13', cocoClass: 'cell phone', group: '🍎 موبايلات أبل (Apple iPhone)',
    ar_name: 'أبل آيفون 13 / 14', en_name: 'Apple iPhone 13', category: 'موبايلات أبل (آيفون)',
    keywords: ['apple', 'iphone', '13', '14', '12', '11', 'ابل', 'ايفون', 'آيفون'],
    price_new_egp: '26,000 - 31,000 ج.م', price_used_egp: '19,000 - 23,500 ج.م',
    description_ar: 'من أشهر هواتف أبل في مصر بتصوير فيديو سينمائي ومعالج A15 Bionic سريع ومستقر.',
    voice_eg: 'ده موبايل أبل آيفون، معروف بتصوير الفيديو الاحترافي وثبات النظام وبيحتفظ بسعره جداً في السوق المصري.',
    specs: { 'الشاشة': '6.1 بوصة Super Retina XDR', 'المعالج': 'Apple A15 Bionic', 'الكاميرا': '12MP مزدوجة 4K', 'النظام': 'iOS' },
    pros: ['أفضل تصوير فيديو في فئته', 'يحافظ على سعره عند إعادة البيع', 'سلاسة عالية'],
    cons: ['تردد الشاشة 60Hz فقط', 'لا يأتي بشاحن'],
    places_egypt: ['Tradeline', 'Switch Plus', 'بي تك', 'أمازون مصر'],
    tip_eg: 'لو هتشتريه مستعمل افحص نسبة البطارية وتأكد إنه مش مفتوح صيانة ومعفيه من الجمارك.'
  },
  {
    id: 'iphone_15_16_pro', cocoClass: 'cell phone', group: '🍎 موبايلات أبل (Apple iPhone)',
    ar_name: 'أبل آيفون 15 / 16 Pro Max', en_name: 'Apple iPhone 15 Pro Max', category: 'موبايلات أبل (آيفون)',
    keywords: ['apple', 'iphone', '15', '16', '17', 'pro', 'max', 'ايفون', 'برو ماكس'],
    price_new_egp: '55,000 - 75,000 ج.م', price_used_egp: '44,000 - 54,000 ج.م',
    description_ar: 'أعلى فئة من هواتف أبل بإطار تيتانيوم ومنفذ Type-C وكاميرات احترافية ProRAW.',
    voice_eg: 'ده آيفون برو ماكس من أبل، إطار تيتانيوم ومنفذ تايب سي وأقوى أداء وكاميرات للمونتاج والتصوير.',
    specs: { 'الشاشة': '6.7-6.9 بوصة ProMotion 120Hz', 'المعالج': 'Apple A17 / A18 Pro', 'الكاميرا': '48MP ثلاثية زووم 5x', 'المنفذ': 'USB Type-C' },
    pros: ['أقوى تصوير فيديو احترافي', 'خامات تيتانيوم خفيفة', 'بطارية ممتازة'],
    cons: ['سعر مرتفع جداً في مصر'],
    places_egypt: ['Tradeline', 'iZone', 'أمازون مصر', 'بي تك'],
    tip_eg: 'تأكد من فحص الرقم التسلسلي (Serial) على تطبيق تلفوني عشان ضريبة الموبايلات في مصر.'
  },

  // ==================== 3. موبايلات — شاومي (Xiaomi / Redmi) ====================
  {
    id: 'xiaomi_redmi_note13', cocoClass: 'cell phone', group: '🟠 موبايلات شاومي (Xiaomi / Redmi)',
    ar_name: 'شاومي ريدمي نوت 13 / 14', en_name: 'Xiaomi Redmi Note 13', category: 'موبايلات شاومي',
    keywords: ['xiaomi', 'redmi', 'note', 'poco', '13', '14', 'شاومي', 'ريدمي', 'بوكو'],
    price_new_egp: '8,500 - 11,500 ج.م', price_used_egp: '6,500 - 8,000 ج.م',
    description_ar: 'ملك القيمة مقابل السعر من شاومي بشاشة AMOLED 120Hz وشاحن سريع 33W داخل العلبة.',
    voice_eg: 'ده موبايل شاومي ريدمي نوت، معروف إنه بيديك أعلى مواصفات وشاشة 120 هيرتز وشاحن سريع في العلبة بأحسن سعر.',
    specs: { 'الشاشة': '6.67 بوصة AMOLED 120Hz', 'الكاميرا': '108MP رئيسية', 'البطارية': '5000mAh شحن 33W-67W', 'الإضافات': 'شاحن وجراب في العلبة + IR Blaster' },
    pros: ['شاشة AMOLED 120Hz بحواف رفيعة جداً', 'الشاحن السريع والجراب في العلبة', 'ريموت IR للتحكم في التكييف والتلفزيون'],
    cons: ['بعض الإعلانات في واجهة النظام (يمكن إغلاقها)'],
    places_egypt: ['Mi Store Egypt', 'بي تك', 'أمازون مصر ونون', 'دريم 2000'],
    tip_eg: 'النسخة المصنّعة في مصر عليها ضمان محلي قوي ومعفية من الجمارك.'
  },

  // ==================== 4. موبايلات — هونر (Honor) ====================
  {
    id: 'honor_x9b', cocoClass: 'cell phone', group: '🔵 موبايلات هونر (Honor)',
    ar_name: 'هونر X9b / X9c (ضد الكسر)', en_name: 'Honor X9b 5G', category: 'موبايلات هونر',
    keywords: ['honor', 'x9b', 'x9c', 'x8b', 'x7b', '200', 'هونر'],
    price_new_egp: '14,500 - 18,500 ج.م', price_used_egp: '11,000 - 13,500 ج.م',
    description_ar: 'الهاتف الأشهر من هونر بشاشة منحنية مقاومة للصدمات والكسر وبطارية عملاقة تدوم يومين.',
    voice_eg: 'ده موبايل هونر المعروف بشاشته القوية المقاومة للصدمات وبطاريته العملاقة اللي بتكمل معاك يومين شغل مرتاح.',
    specs: { 'الشاشة': '6.78 بوصة AMOLED منحنية 120Hz', 'المعالج': 'Snapdragon 6 Gen 1', 'الكاميرا': '108MP', 'البطارية': '5800-6600mAh' },
    pros: ['مقاومة ممتازة للصدمات والوقوع', 'بطارية ضخمة جداً', 'تصميم شيك وخفيف'],
    cons: ['سماعة مونو في بعض الإصدارات'],
    places_egypt: ['فروع هونر الرسمية', 'دريم 2000', 'بي تك', 'أمازون مصر'],
    tip_eg: 'ممتاز جداً للاستخدام الشاق وللناس اللي الموبايل بيقع منها كتير.'
  },

  // ==================== 5. موبايلات — أوبو وريلمي (Oppo & Realme) ====================
  {
    id: 'oppo_reno', cocoClass: 'cell phone', group: '🟢 موبايلات أوبو وريلمي (Oppo & Realme)',
    ar_name: 'أوبو رينو 11F / 12F (Oppo)', en_name: 'Oppo Reno 11F 5G', category: 'موبايلات أوبو',
    keywords: ['oppo', 'reno', 'a38', 'a58', 'a60', 'اوبو', 'أوبو', 'رينو'],
    price_new_egp: '12,500 - 16,500 ج.م', price_used_egp: '9,500 - 12,000 ج.م',
    description_ar: 'هاتف أوبو بشبكة قوية جداً وشحن فائق السرعة 67W وتصميم أنيق وخفيف.',
    voice_eg: 'ده موبايل أوبو، معروف في مصر بقوة الشبكة وسرعة الشحن الفائقة وثبات السوفت وير.',
    specs: { 'الشاشة': '6.7 بوصة AMOLED 120Hz', 'الشحن': '67W SuperVOOC', 'الكاميرا': '64MP', 'الحماية': 'IP65' },
    pros: ['أقوى شبكات اتصال في مصر', 'شحن سريع 67W في العلبة', 'واجهة ColorOS مستقرة جداً'],
    cons: ['السعر أعلى قليلاً من شاومي في نفس المعالج'],
    places_egypt: ['فروع أوبو', 'دريم 2000', 'بي تك', 'نون مصر'],
    tip_eg: 'اختيار ممتاز لو بتحتاج شبكة قوية ومكالمات مستقرة في أي مكان.'
  },
  {
    id: 'realme_c67', cocoClass: 'cell phone', group: '🟢 موبايلات أوبو وريلمي (Oppo & Realme)',
    ar_name: 'ريلمي C67 / 12 (Realme)', en_name: 'Realme C67', category: 'موبايلات ريلمي',
    keywords: ['realme', 'c67', 'c55', '12', '11', 'ريلمي'],
    price_new_egp: '7,000 - 10,500 ج.م', price_used_egp: '5,200 - 7,500 ج.م',
    description_ar: 'هاتف اقتصادي سريع من ريلمي بمعالج سناب دراجون وسماعات ستيريو وكاميرا 108 ميجابكسل.',
    voice_eg: 'ده موبايل ريلمي، بيتميز بسلاسة الاستخدام وسماعات ستيريو عالية وشاحن سريع بسعر اقتصادي.',
    specs: { 'المعالج': 'Snapdragon 685', 'الكاميرا': '108MP', 'البطارية': '5000mAh شحن 33W', 'الصوت': 'سماعات Stereo' },
    pros: ['سماعات ستيريو عالية', 'شاحن سريع في العلبة', 'أداء سلس'],
    cons: ['الشاشة IPS في فئة الـ C'],
    places_egypt: ['أمازون مصر', 'نون مصر', 'بي تك', '2B'],
    tip_eg: 'ممتاز كجهاز عملي اقتصادي للطلبة والاستخدام اليومي.'
  },

  // ==================== 6. كمبيوتر ولابتوب وملحقات ====================
  {
    id: 'laptop_general', cocoClass: 'laptop', group: '💻 لابتوبات وكمبيوتر وملحقات',
    ar_name: 'لابتوب / حاسب محمول (HP / Dell / Lenovo)', en_name: 'Laptop Computer', category: 'لابتوب وكمبيوتر',
    keywords: ['laptop', 'notebook', 'dell', 'hp', 'lenovo', 'asus', 'macbook', 'لابتوب', 'لاب'],
    price_new_egp: '18,000 - 45,000 ج.م', price_used_egp: '9,000 - 22,000 ج.م (استيراد)',
    description_ar: 'جهاز حاسب محمول مناسب للبرمجة والدراسة الهندسية والعمل المكتبي.',
    voice_eg: 'ده لابتوب، جهاز حاسب محمول للبرمجة والشغل الهندسي، وتقدر تجيبه جديد أو استيراد فرز أول من مول البستان.',
    specs: { 'المعالج الشائع': 'Intel Core i5 / i7 أو Ryzen 5', 'الرام': '8GB - 16GB DDR4/DDR5', 'التخزين': '256GB - 512GB NVMe SSD', 'الشاشة': '14 - 15.6 بوصة FHD' },
    pros: ['مثالي للبرمجة والجامعة والتصميم', 'سهولة الترقية للرام والـ SSD'],
    cons: ['البطارية تضعف مع الاستخدام الطويل على الشاحن'],
    places_egypt: ['مول البستان (وسط البلد)', 'سوق العصر (روكسي)', 'Sigma PC', 'CompuMarts', 'أمازون مصر'],
    tip_eg: 'لو هتشتري لابتوب للبرمجة أو الهندسة متتنازلش عن SSD ورامات 16 جيجا.'
  },
  {
    id: 'mouse_pc', cocoClass: 'mouse', group: '💻 لابتوبات وكمبيوتر وملحقات',
    ar_name: 'ماوس كمبيوتر (سلكي / لاسلكي)', en_name: 'Computer Mouse', category: 'ملحقات كمبيوتر',
    keywords: ['mouse', 'logitech', 'razer', 'redragon', 'ماوس', 'فأرة'],
    price_new_egp: '180 - 1,200 ج.م', price_used_egp: '100 - 600 ج.م',
    description_ar: 'فأرة تحكم بصرية للكمبيوتر واللابتوب (تتوافر بنسخ سلكية أو لاسلكية وبلوتوث).',
    voice_eg: 'ده ماوس كمبيوتر، أساسي في الشغل السريع والتصميم والتحكم الدقيق في اللابتوب.',
    specs: { 'التوصيل': 'USB سلكي / 2.4GHz Wireless / Bluetooth', 'الدقة': '800 - 3200 DPI', 'الاستخدام': 'مكتبي / برمجة / ألعاب', 'التوافق': 'Windows / Mac / Linux' },
    pros: ['تحكم أدق وأسرع من التاتش باد', 'متوفر بكل الفئات السعرية'],
    cons: ['النسخ الرخيصة زرايرها بتعمل دبل كليك بسرعة'],
    places_egypt: ['Sigma PC', 'Elbadr Group', 'مول البستان', 'أمازون مصر'],
    tip_eg: 'لو شغلك ساعات طويلة اختار ماوس مريح لليد زي Logitech أو Redragon.'
  },
  {
    id: 'keyboard_pc', cocoClass: 'keyboard', group: '💻 لابتوبات وكمبيوتر وملحقات',
    ar_name: 'لوحة مفاتيح كمبيوتر (كيبورد)', en_name: 'Computer Keyboard', category: 'ملحقات كمبيوتر',
    keywords: ['keyboard', 'mechanical', 'كيبورد', 'لوحة مفاتيح'],
    price_new_egp: '250 - 2,200 ج.م', price_used_egp: '150 - 900 ج.م',
    description_ar: 'لوحة مفاتيح للكتابة والبرمجة (متوفرة بنوع عادي Membrane أو ميكانيكال بإضاءة RGB).',
    voice_eg: 'دي لوحة مفاتيح كيبورد للكمبيوتر، أساسية في كتابة الأكواد والسرعة في الشغل.',
    specs: { 'النوع': 'Membrane عادي أو Mechanical', 'اللغة': 'عربي / إنجليزي', 'التوصيل': 'USB أو Wireless', 'الإضاءة': 'عادي أو Backlit RGB' },
    pros: ['مريحة في كتابة الأكواد الطويلة', 'عمر افتراضي طويل للميكانيكال'],
    cons: ['الكيبورد الميكانيكال الأزرق صوته عالي شوية'],
    places_egypt: ['Sigma PC', 'مول البستان', 'سوق العصر', 'أمازون مصر'],
    tip_eg: 'للمبرمجين الكيبورد الميكانيكال سويتش أحمر أو بني بيكون هادي ومريح جداً.'
  },

  // ==================== 7. أغراض يومية شخصية (مفاتيح، محفظة، نضارة، ساعة...) ====================
  {
    id: 'house_key', cocoClass: 'key', group: '🔑 أغراض يومية (مفاتيح، محفظة، نضارة، ساعة)',
    ar_name: 'مفتاح بيت / شقة (مفتاح باب)', en_name: 'House / Apartment Key', category: 'مفاتيح وأغراض شخصية',
    keywords: ['key', 'keys', 'house key', 'door key', 'apartment key', 'مفتاح', 'مفاتيح', 'شقة', 'بيت', 'باب'],
    price_new_egp: 'نسخ المفتاح: 25 - 120 ج.م', price_used_egp: '—',
    description_ar: 'مفتاح معدني تقليدي أو كمبيوتر لفتح أبواب الشقق والمنازل والأقفال.',
    voice_eg: 'ده مفتاح بيت أو شقة يا هندسة! حافظ عليه كويس وخلي معاك نسخة احتياطي عشان متوقفش بره الباب.',
    specs: { 'النوع': 'مفتاح باب شقة / منزل (عادي أو كمبيوتر)', 'الخامة': 'نحاس مطلي نيكل / معدن مقاوم للصدأ', 'الاستخدام': 'فتح كالون الباب المنزلي أو القفل', 'تكلفة النسخ': '25 إلى 120 ج.م حسب النوع' },
    pros: ['متين وصعب الكسر في الاستخدام العادي', 'سهل تعمل منه نسخة احتياطي عند أي مفاتيحي'],
    cons: ['ضياعه بيحتاج تغيير قلب الكالون للأمان'],
    places_egypt: ['أي محل نسخ مفاتيح (مفاتيحي) قريب', 'محلات الحدايد والبويات'],
    tip_eg: 'نصيحة أمان: متسيبش عنوان شقتك مكتوب على ميدالية المفاتيح أبداً!'
  },
  {
    id: 'car_key', cocoClass: 'car key', group: '🔑 أغراض يومية (مفاتيح، محفظة، نضارة، ساعة)',
    ar_name: 'مفتاح عربية / ريموت سيارة', en_name: 'Car Key / Key Fob', category: 'مفاتيح سيارات',
    keywords: ['car key', 'key fob', 'ريموت عربية', 'مفتاح عربية', 'سيارة'],
    price_new_egp: 'برمجة نسخة: 500 - 3,500 ج.م', price_used_egp: '—',
    description_ar: 'مفتاح سيارة ذكي أو بريموت كنترول مزود بشريحة إيموبلايزر (Immobilizer) للتشغيل والسنتر لوك.',
    voice_eg: 'ده مفتاح عربية بريموت! خلي بالك منه لأن برمجة مفتاح بديل بتكلف شوية.',
    specs: { 'النوع': 'ريموت سنتر لوك / بصمة Smart Key', 'البطارية': 'بطارية ليثيوم CR2032', 'الأمان': 'شريحة Transponder مشفرة', 'الاستخدام': 'تشغيل وقفل السيارة عن بُعد' },
    pros: ['فتح وغلق آمن ومريح عن بُعد', 'حماية ضد السرقة بالشريحة المشفرة'],
    cons: ['برمجة نسخة جديدة مكلفة نسبياً'],
    places_egypt: ['مراكز برمجة مفاتيح السيارات', 'توكيل السيارة'],
    tip_eg: 'لو الريموت بدأ يستجيب من مسافة قريبة بس، غيّر بطارية الـ CR2032 بتاعته بـ 30 جنيه.'
  },
  {
    id: 'wallet_personal', cocoClass: 'wallet', group: '🔑 أغراض يومية (مفاتيح، محفظة، نضارة، ساعة)',
    ar_name: 'محفظة جيب (جلد طبيعي / صناعي)', en_name: 'Personal Wallet', category: 'متعلقات شخصية',
    keywords: ['wallet', 'purse', 'cardholder', 'محفظة', 'بوك', 'كروت'],
    price_new_egp: '150 - 950 ج.م', price_used_egp: '—',
    description_ar: 'محفظة شخصية لحفظ النقود والبطاقة الشخصية والكارنيه الجامعي والكروت البنكية.',
    voice_eg: 'دي محفظة جيب شخصية لحفظ الفلوس والكروت والبطاقة! اتأكد دايماً إنها في جيبك الأمامي في المواصلات.',
    specs: { 'النوع': 'محفظة جيب ثنائية أو حاملة كروت', 'الخامة': 'جلد طبيعي أو جلد صناعي', 'السعة': 'نقود ورقية + 4 إلى 8 كروت', 'الأمان': 'بعض الأنواع تدعم حماية RFID' },
    pros: ['بتنظم البطاقة والكارنيه والكروت البنكية', 'خفيفة وسهلة الحمل'],
    cons: ['حطها في الجيب الخلفي مع القعدة الطويلة مش صحي للضهر'],
    places_egypt: ['أمازون مصر ونون', 'محلات الجلود في وسط البلد', 'LC Waikiki / DeFacto'],
    tip_eg: 'المحفظة الجلد الطبيعي بتعيش سنين ومبتتقشرش زي الصناعي.'
  },
  {
    id: 'glasses_item', cocoClass: 'glasses', group: '🔑 أغراض يومية (مفاتيح، محفظة، نضارة، ساعة)',
    ar_name: 'نظارة طبية / شمسية', en_name: 'Eyeglasses / Sunglasses', category: 'إكسسوارات شخصية',
    keywords: ['glasses', 'eyeglasses', 'sunglasses', 'نضارة', 'نظارة'],
    price_new_egp: '350 - 2,500 ج.م', price_used_egp: '—',
    description_ar: 'نظارة للنظر أو الحماية من أشعة الكمبيوتر (Blue Cut) أو أشعة الشمس UV400.',
    voice_eg: 'دي نظارة شخصية! لو بتقعد قدام شاشات الكود كتير، عدسات البلو كت بتريح العين جداً.',
    specs: { 'النوع': 'طبية / حماية شاشات Blue Cut / شمسية', 'الإطار': 'معدن أو أسيتات خفيف', 'الحماية': 'فلتر UV400 / ضد الانعكاس' },
    pros: ['تحمي العين من إجهاد الشاشات والشمس'],
    cons: ['تحتاج تنظيف بمنديل مايكروفايبر لمنع الخدش'],
    places_egypt: ['محلات البصريات (بركة / المغربي)', 'شارع باب اللوق (أسعار اقتصادية)'],
    tip_eg: 'بلاش تمسح العدسات بطرف التيشيرت عشان متتجرحش، استخدم منديلها المخصص.'
  },
  {
    id: 'earbuds_item', cocoClass: 'earbuds', group: '🔑 أغراض يومية (مفاتيح، محفظة، نضارة، ساعة)',
    ar_name: 'سماعة بلوتوث لاسلكية (AirPods / Earbuds)', en_name: 'Wireless Earbuds', category: 'صوتيات وإكسسوارات',
    keywords: ['earbuds', 'airpods', 'headphones', 'سماعة', 'ايربودز', 'سماعات'],
    price_new_egp: '600 - 4,500 ج.م', price_used_egp: '400 - 2,500 ج.م',
    description_ar: 'سماعة أذن لاسلكية للمكالمات والموسيقى والمحاضرات بعلبة شحن مدمجة.',
    voice_eg: 'دي سماعة بلوتوث لاسلكية، ممتازة للمكالمات وسماع المحاضرات من غير دوشة سلوك.',
    specs: { 'الاتصال': 'Bluetooth 5.3', 'البطارية': '4-6 ساعات + علبة شحن 24 ساعة', 'المميزات': 'مايك للمكالمات + عزل ضوضاء (ANC/ENC)' },
    pros: ['حرية حركة بدون أسلاك', 'عزل كويس في المكالمات'],
    cons: ['محتاجة شحن دوري وسهلة الضياع'],
    places_egypt: ['أمازون مصر', 'نون مصر', 'بي تك', '2B'],
    tip_eg: 'أنكر (Soundcore) وشاومي وأورايمو بيدوا أفضل صوت وأطول عمر بطارية في الفئة الاقتصادية.'
  },
  {
    id: 'watch_item', cocoClass: 'clock', group: '🔑 أغراض يومية (مفاتيح، محفظة، نضارة، ساعة)',
    ar_name: 'ساعة يد / سمارت ووتش', en_name: 'Wristwatch / Smartwatch', category: 'ساعات وإكسسوارات',
    keywords: ['watch', 'smartwatch', 'clock', 'ساعة', 'سمارت ووتش'],
    price_new_egp: '500 - 5,000 ج.م', price_used_egp: '300 - 2,500 ج.م',
    description_ar: 'ساعة يد كلاسيك أو ذكية لمتابعة الوقت والإشعارات ومعدل ضربات القلب.',
    voice_eg: 'دي ساعة يد! سواء كلاسيك أو سمارت ووتش بتديك شياكة وتنظيم ممتاز لوقتك.',
    specs: { 'النوع': 'ساعة كلاسيك أو Smartwatch', 'المميزات': 'إشعارات + تتبع خطوات ونبض (للذكية)', 'المقاومة': 'مقاومة رذاذ الماء' },
    pros: ['متابعة سريعة للوقت والإشعارات', 'مظهر أنيق'],
    cons: ['الساعات الذكية تحتاج شحن كل عدة أيام'],
    places_egypt: ['أمازون مصر', 'نون مصر', 'توكيلات كاسيو وشاومي وهواوي'],
    tip_eg: 'لو بتدور على سمارت ووتش بطاريتها تعيش أسبوعين، ساعات هواوي وأمازفيت ممتازين.'
  },

  // ==================== 8. قطع إلكترونيات وهاردوير مشاريع ====================
  {
    id: 'esp32_board', cocoClass: 'hardware', group: '🤖 إلكترونيات وهاردوير مشاريع',
    ar_name: 'بوردة ESP32 / ESP32-CAM', en_name: 'ESP32 / ESP32-CAM Microcontroller', category: 'هاردوير وميكروكنترولر',
    keywords: ['esp32', 'esp32-cam', 'microcontroller', 'arduino', 'raspberry', 'بوردة', 'اردوينو', 'كاميرا'],
    price_new_egp: '260 - 550 ج.م', price_used_egp: '—',
    description_ar: 'متحكم دقيق قوي مدمج به Wi-Fi و Bluetooth مناسب لمشاريع الروبوتات وإنترنت الأشياء (IoT).',
    voice_eg: 'دي بوردة ESP32، العقل المدبر لمشاريع الروبوتات والـ IoT بواي فاي وبلوتوث مدمج وسعر اقتصادي جداً.',
    specs: { 'المعالج': 'Dual-Core 240MHz', 'الاتصال': 'Wi-Fi + Bluetooth', 'التغذية': '5V عبر USB أو Vin', 'البرمجة': 'Arduino IDE / MicroPython' },
    pros: ['سعر اقتصادي جداً بالنسبة لإمكانياته', 'واي فاي وبلوتوث مدمجين'],
    cons: ['حساس لتيار الباور الضعيف (خصوصاً نسخة الكاميرا)'],
    places_egypt: ['RAM Electronics (وسط البلد)', 'Future Electronics', 'Maker Electronics', 'أمازون مصر'],
    tip_eg: 'دايماً غذّي الـ ESP32-CAM بـ 5V وتيار لا يقل عن 1 أمبير عشان متعملش Brownout Reset.'
  }
];

// === ROVER_AUTO_DB_EXPORT ===
window.__ROVER_DB_EXPORTS__ = window.__ROVER_DB_EXPORTS__ || {};
try { if (typeof ELECTRONIC_CLASSES !== 'undefined' && typeof ELECTRONIC_CLASSES !== 'function') window.__ROVER_DB_EXPORTS__['ELECTRONIC_CLASSES'] = ELECTRONIC_CLASSES; } catch(e) {}
try { if (typeof OBSTACLE_CLASSES !== 'undefined' && typeof OBSTACLE_CLASSES !== 'function') window.__ROVER_DB_EXPORTS__['OBSTACLE_CLASSES'] = OBSTACLE_CLASSES; } catch(e) {}
try { if (typeof OBJECT_DATABASE !== 'undefined' && typeof OBJECT_DATABASE !== 'function') window.__ROVER_DB_EXPORTS__['OBJECT_DATABASE'] = OBJECT_DATABASE; } catch(e) {}
try { if (typeof ROVER_CATALOG !== 'undefined' && typeof ROVER_CATALOG !== 'function') window.__ROVER_DB_EXPORTS__['ROVER_CATALOG'] = ROVER_CATALOG; } catch(e) {}
