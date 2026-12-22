/**
 * Crisp Inline SVG Icons per Object Category (Zero Emojis)
 */
const SVG_ICONS = {
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  laptop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>`,
  keyboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/></svg>`,
  mouse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>`,
  monitor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  remote: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="8" r="2"/><path d="M10 14h4M10 18h4"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  bottle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3V2z"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
  cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10Z"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 14h8"/></svg>`,
  person: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
};

/**
 * Local Technical & Egyptian Market Knowledge Base
 */
const OBJECT_DATABASE = {
  "cell phone": {
    iconKey: "phone",
    enName: "Smartphone / Mobile Device",
    arName: "هاتف ذكي (موبايل)",
    category: "Consumer Electronics",
    priceRange: "6,500 – 75,000 EGP",
    searchQuery: "smartphone mobile phone",
    description: "جهاز حوسبة محمول يجمع بين الاتصال اللاسلكي وشاشة لمس ومستشعرات ذكية (كاميرا، GPS، جيروسكوب). اضغط AI Deep Scan لتحديد الموديل والسعر الدقيق.",
    specs: {
      "Architecture": "ARM SoC (Snapdragon / Bionic / Dimensity)",
      "Connectivity": "5G / LTE / Wi-Fi 6 / Bluetooth / NFC",
      "Battery": "Li-Ion / Li-Po (4000 – 5500 mAh)",
      "Primary OS": "Android / iOS"
    },
    components: ["OLED/LCD Display", "SoC Processor", "RF Modem", "Camera Array", "Battery", "IMU Sensors"]
  },

  "laptop": {
    iconKey: "laptop",
    enName: "Laptop Computer",
    arName: "حاسوب محمول (لاب توب)",
    category: "Computing Hardware",
    priceRange: "18,000 – 95,000 EGP",
    searchQuery: "laptop computer",
    description: "حاسوب شخصي محمول مخصص للبرمجة والهندسة والعمل المتنقل، يضم شاشة ولوحة مفاتيح وبطارية مدمجة. اضغط AI Deep Scan لتحديد الماركة والموديل بدقة.",
    specs: {
      "Processor": "Intel Core / AMD Ryzen / Apple Silicon",
      "Memory & Disk": "8–64 GB RAM | NVMe SSD",
      "Interfaces": "USB-C / Thunderbolt / HDMI / Wi-Fi",
      "Power Adapter": "45W – 240W DC Charger"
    },
    components: ["Motherboard", "CPU & GPU", "NVMe SSD", "Cooling System", "IPS/OLED Screen", "Keyboard"]
  },

  "keyboard": {
    iconKey: "keyboard",
    enName: "Computer Keyboard",
    arName: "لوحة مفاتيح (كيبورد)",
    category: "Input Peripheral",
    priceRange: "250 – 6,500 EGP",
    searchQuery: "computer keyboard",
    description: "وحدة إدخال أساسية تعتمد على مصفوفة مفاتيح وميكروكنترولر داخلي لتحويل الضغطات إلى إشارات رقمية.",
    specs: {
      "Switch Types": "Mechanical / Membrane / Scissor",
      "Interface": "USB HID / 2.4GHz Wireless / Bluetooth",
      "Polling Rate": "125Hz – 1000Hz",
      "Form Factor": "Full-Size / TKL / 60%"
    },
    components: ["Keycaps", "Switch Matrix", "PCB Controller", "USB/RF Module", "RGB Backlight"]
  },

  "mouse": {
    iconKey: "mouse",
    enName: "Optical Computer Mouse",
    arName: "فأرة حاسوب (ماوس)",
    category: "Input Peripheral",
    priceRange: "150 – 4,800 EGP",
    searchQuery: "wireless gaming mouse",
    description: "أداة تأشير إلكترونية تستخدم مستشعراً بصرياً لرصد الحركة بدقة عالية وتحويلها لحركة المؤشر على الشاشة.",
    specs: {
      "Sensor Type": "Optical LED / Precision Laser",
      "Sensitivity": "800 – 25,000 DPI",
      "Connectivity": "USB-A / 2.4GHz Dongle / Bluetooth",
      "Actuators": "Micro-Switches + Scroll Encoder"
    },
    components: ["Optical Sensor", "Micro-Switches", "Scroll Wheel", "MCU Chip", "PTFE Feet"]
  },

  "tv": {
    iconKey: "monitor",
    enName: "Monitor / Display Screen",
    arName: "شاشة عرض إلكترونية",
    category: "Output Display",
    priceRange: "4,500 – 42,000 EGP",
    searchQuery: "computer monitor screen",
    description: "جهاز إخراج مرئي يعرض الإشارات الرقمية بدقة عالية، يُستخدم مع الحواسيب أو أنظمة العرض والمراقبة.",
    specs: {
      "Panel Tech": "IPS / VA / OLED / QLED",
      "Resolution": "1080p FHD / 2K QHD / 4K UHD",
      "Refresh Rate": "60Hz – 240Hz",
      "Video Ports": "HDMI / DisplayPort / USB-C"
    },
    components: ["LCD/OLED Panel", "Backlight Array", "T-Con Board", "Power Board", "HDMI Controller"]
  },

  "remote": {
    iconKey: "remote",
    enName: "Remote Controller",
    arName: "جهاز تحكم عن بُعد (ريموت)",
    category: "Control Electronics",
    priceRange: "90 – 950 EGP",
    searchQuery: "remote control",
    description: "وحدة تحكم لاسلكية ترسل أوامر مشفرة عبر الأشعة تحت الحمراء (IR) أو البلوتوث للتحكم في الأجهزة عن بُعد.",
    specs: {
      "Transmission": "Infrared (38kHz) / Bluetooth / RF",
      "Range": "5 – 15 Meters",
      "Power": "2x AAA / AA Batteries (3V)",
      "Protocol": "NEC / RC5 / BLE HID"
    },
    components: ["IR LED Emitter", "Keypad Matrix", "Microcontroller", "Battery Terminals"]
  },

  "book": {
    iconKey: "book",
    enName: "Book / Reference Manual",
    arName: "كتاب / مرجع ورقي",
    category: "Educational Media",
    priceRange: "80 – 650 EGP",
    searchQuery: "engineering book",
    description: "مرجع مطبوع لحفظ ونقل المعرفة العلمية والأكاديمية والهندسية.",
    specs: {
      "Material": "Cellulose Paper & Cover",
      "Format": "Hardcover / Paperback",
      "Usage": "Academic & Technical Study",
      "Eco Status": "Recyclable"
    },
    components: ["Spine Binding", "Printed Pages", "Protective Cover"]
  },

  "bottle": {
    iconKey: "bottle",
    enName: "Water / Liquid Bottle",
    arName: "زجاجة سوائل",
    category: "Everyday Object",
    priceRange: "15 – 650 EGP",
    searchQuery: "water bottle thermal",
    description: "عبوة مخصصة لحفظ السوائل، تُصنع من البلاستيك (PET) أو الفولاذ الحراري أو الزجاج.",
    specs: {
      "Material": "PET Plastic / Stainless Steel",
      "Volume": "330ml – 1500ml",
      "Seal Type": "Threaded / Thermal Cap",
      "Safety Note": "Keep away from electronics"
    },
    components: ["Container Body", "Neck Seal", "Cap"]
  },

  "cup": {
    iconKey: "cup",
    enName: "Cup / Thermal Mug",
    arName: "كوب / مج مشروبات",
    category: "Everyday Object",
    priceRange: "45 – 750 EGP",
    searchQuery: "coffee mug thermal",
    description: "وعاء مخصص للمشروبات الساخنة أو الباردة، يُصنع من السيراميك أو الزجاج أو الاستانلس الحراري.",
    specs: {
      "Material": "Ceramic / Insulated Steel",
      "Capacity": "200ml – 450ml",
      "Insulation": "Standard / Double-Wall",
      "Hazard": "Spill Risk Near Hardware"
    },
    components: ["Vessel Body", "Handle", "Insulated Base"]
  },

  "backpack": {
    iconKey: "bag",
    enName: "Laptop Backpack",
    arName: "حقيبة ظهر (شنطة لاب توب)",
    category: "Personal Gear",
    priceRange: "450 – 3,800 EGP",
    searchQuery: "laptop backpack",
    description: "حقيبة مبطنة لحماية ونقل اللاب توب والأدوات الإلكترونية والكتب بتوزيع وزن متوازن.",
    specs: {
      "Material": "Water-Resistant Polyester / Nylon",
      "Protection": "Padded Laptop Compartment",
      "Capacity": "18L – 35L",
      "Features": "USB Passthrough / Ergonomic Straps"
    },
    components: ["Main Compartment", "Padded Straps", "Heavy Zippers", "Side Pockets"]
  },

  "person": {
    iconKey: "person",
    enName: "Human Subject",
    arName: "شخص (عنصر بشري)",
    category: "Dynamic Safety Target",
    priceRange: "N/A (Safety Target)",
    searchQuery: "",
    description: "عنصر بشري داخل مجال رؤية العربية؛ يُمنح أولوية قصوى في بروتوكول الأمان لتجنب الاصطدام.",
    specs: {
      "Rover Class": "Dynamic Priority Target",
      "Safety Action": "Slow Down / Stop Immediately",
      "Tracking State": "Active Motion",
      "Priority": "Critical (Level 1)"
    },
    components: ["Autonomous Safety Zone", "Obstacle Avoidance Trigger"]
  },

  "clock": {
    iconKey: "clock",
    enName: "Clock / Timepiece",
    arName: "ساعة",
    category: "Instrument",
    priceRange: "180 – 2,500 EGP",
    searchQuery: "digital wall desk clock",
    description: "جهاز لقياس وعرض الوقت بدقة عبر مذبذب كوارتز أو وحدة RTC رقمية.",
    specs: {
      "Mechanism": "Quartz Oscillator / Digital RTC",
      "Power": "AA Battery / USB",
      "Display": "Analog / LED-LCD",
      "Accuracy": "±15 sec/month"
    },
    components: ["Crystal Oscillator", "Display Face", "MCU / Gear Train"]
  }
};

function getSvgIcon(iconKey) {
  return SVG_ICONS[iconKey] || SVG_ICONS.box;
}

function getObjectDetails(className) {
  const key = className.toLowerCase();
  if (OBJECT_DATABASE[key]) {
    return OBJECT_DATABASE[key];
  }
  const titleCase = key.replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    iconKey: "box",
    enName: titleCase,
    arName: `عنصر مرصود (${titleCase})`,
    category: "Environment Object",
    priceRange: "Run AI Deep Scan",
    searchQuery: key,
    description: `تم التعرف تلقائياً على (${titleCase}) عبر شبكة COCO-SSD. اضغط على زر AI Deep Scan لتحليل تفاصيله وسعره في مصر بدقة.`,
    specs: {
      "AI Class": key,
      "Engine": "TensorFlow.js COCO-SSD",
      "Profile": "Auto-Generated",
      "Status": "Active Target"
    },
    components: ["Visual Signature", "Bounding Box", "Real-Time Telemetry"]
  };
}

function buildEgyptStoreLinks(query) {
  if (!query) return [];
  const q = encodeURIComponent(query);
  return [
    { name: "Amazon EG", url: `https://www.amazon.eg/s?k=${q}` },
    { name: "Noon EG", url: `https://www.noon.com/egypt-en/search/?q=${q}` },
    { name: "B.TECH", url: `https://btech.com/en/catalogsearch/result/?q=${q}` },
    { name: "Sigma PC", url: `https://www.sigma-computer.com/search?search=${q}` }
  ];
}
