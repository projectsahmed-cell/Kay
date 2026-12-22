/**
 * Local Technical Knowledge Base for Detected Objects (COCO-SSD Classes)
 * Easily customizable for university project presentations.
 */
const OBJECT_DATABASE = {
  "cell phone": {
    icon: "📱",
    enName: "Smartphone / Mobile Device",
    arName: "هاتف ذكي (موبايل)",
    category: "Consumer Electronics",
    description: "جهاز حوسبة محمول يجمع بين الاتصال اللاسلكي وشاشة لمس عالية الدقة ومجموعة مستشعرات ذكية (كاميرا، GPS، جيروسكوب، ومستشعر بصمة).",
    specs: {
      "Architecture": "ARM SoC (Snapdragon / Apple Bionic / MediaTek)",
      "Connectivity": "5G / LTE / Wi-Fi 6 / Bluetooth / NFC",
      "Power Source": "Li-Ion / Li-Po Battery (3.85V, 4000–5500mAh)",
      "Primary OS": "Android / iOS"
    },
    components: ["Touch Display (OLED/LCD)", "SoC Processor", "RF Modem", "Camera Module", "Lithium Battery", "IMU Sensors"]
  },

  "laptop": {
    icon: "💻",
    enName: "Laptop Computer",
    arName: "حاسوب محمول (لاب توب)",
    category: "Computing Hardware",
    description: "حاسوب شخصي متكامل ومحمول مصمم للبرمجة والهندسة والمعالجة المتقدمة، يحتوي على شاشة ولوحة مفاتيح ولوحة لمس وبطارية داخلية قابلة لإعادة الشحن.",
    specs: {
      "Architecture": "x86-64 (Intel / AMD) or ARM64",
      "Memory / Storage": "8–64 GB RAM | NVMe SSD",
      "Interfaces": "USB-C / Thunderbolt / HDMI / Wi-Fi",
      "Power Input": "45W – 240W DC Adapter"
    },
    components: ["Motherboard", "CPU & GPU", "NVMe SSD", "Cooling Fans", "IPS/OLED Screen", "Keyboard & Trackpad"]
  },

  "keyboard": {
    icon: "⌨️",
    enName: "Computer Keyboard",
    arName: "لوحة مفاتيح (كيبورد)",
    category: "Input Peripheral",
    description: "وحدة إدخال أساسية تعتمد على مصفوفة مفاتيح (Key Matrix) وميكروكنترولر داخلي لتحويل ضغطات الأزرار إلى إشارات رقمية يفهمها الحاسوب.",
    specs: {
      "Switch Types": "Mechanical / Membrane / Scissor",
      "Interface": "USB HID / Bluetooth / 2.4GHz Wireless",
      "Polling Rate": "125Hz – 1000Hz",
      "Layout Standard": "QWERTY (Full / TKL / 60%)"
    },
    components: ["Keycaps", "Switches Matrix", "PCB Controller", "USB/Wireless Transceiver", "LED Backlight"]
  },

  "mouse": {
    icon: "🖱️",
    enName: "Optical Computer Mouse",
    arName: "فأرة حاسوب (ماوس)",
    category: "Input Peripheral",
    description: "أداة تأشير إلكترونية تستخدم مستشعراً بصرياً أو ليزرياً لرصد الحركة ثنائية الأبعاد على السطح وترجمتها إلى حركة المؤشر على الشاشة بدقة عالية.",
    specs: {
      "Sensor Type": "Optical LED / Laser Sensor",
      "Sensitivity": "800 – 16,000+ DPI",
      "Interface": "USB-A / 2.4GHz Dongle / Bluetooth",
      "Actuators": "Micro-Switches + Rotary Encoder"
    },
    components: ["Optical Sensor", "Micro-Switches", "Scroll Wheel Encoder", "MCU Chip", "PTFE Skates"]
  },

  "tv": {
    icon: "🖥️",
    enName: "Monitor / Display Screen",
    arName: "شاشة عرض إلكترونية",
    category: "Output Display",
    description: "جهاز إخراج مرئي يعرض الإشارات الرقمية في صورة بيكسلات مضيئة، يُستخدم مع الحواسيب أو أنظمة المراقبة أو العرض التلفزيوني.",
    specs: {
      "Panel Tech": "IPS / VA / OLED / QLED",
      "Resolution": "Full HD (1080p) / 2K / 4K UHD",
      "Refresh Rate": "60Hz – 240Hz",
      "Video Inputs": "HDMI / DisplayPort / USB-C"
    },
    components: ["Display Panel", "Backlight Array", "T-Con Board", "Power Supply", "HDMI/DP Controller"]
  },

  "remote": {
    icon: "🎮",
    enName: "Remote Controller",
    arName: "جهاز تحكم عن بُعد (ريموت)",
    category: "Control Electronics",
    description: "وحدة تحكم لاسلكية ترسل أوامر مشفرة باستخدام الأشعة تحت الحمراء (IR) أو موجات الراديو (RF/Bluetooth) لتشغيل الأجهزة الإلكترونية عن بُعد.",
    specs: {
      "Transmission": "Infrared (38kHz) / Bluetooth / RF",
      "Effective Range": "5 – 15 Meters",
      "Power Source": "2x AAA / AA Batteries (3V)",
      "Signal Encoding": "NEC / RC5 / Custom Protocol"
    },
    components: ["IR LED Emitter", "Keypad Matrix", "Microcontroller", "Battery Terminals"]
  },

  "book": {
    icon: "📘",
    enName: "Book / Reference Document",
    arName: "كتاب / مرجع ورقي",
    category: "Educational Media",
    description: "وسيلة حفظ ونقل للمعرفة المطبوعة والمراجع العلمية والهندسية، يتكون من صفحات ورقية مجلدة ومنظمة.",
    specs: {
      "Material": "Cellulose Paper & Binding Cover",
      "Format": "Hardcover / Paperback",
      "Usage": "Academic Study & Documentation",
      "Recyclability": "100% Recyclable Material"
    },
    components: ["Cover Spine", "Printed Pages", "Binding Glue/Stitching"]
  },

  "bottle": {
    icon: "🧴",
    enName: "Liquid Bottle",
    arName: "زجاجة سوائل",
    category: "Everyday Object",
    description: "عبوة أسطوانية مصممة لحفظ السوائل، وتُصنع غالباً من البلاستيك (PET) أو الزجاج أو الفولاذ المقاوم للصدأ.",
    specs: {
      "Common Material": "PET Plastic / Stainless Steel / Glass",
      "Typical Volume": "330ml – 1500ml",
      "Seal Mechanism": "Threaded Cap / Flip Lid",
      "Safety Note": "Keep liquids away from electronics"
    },
    components: ["Container Body", "Neck Ring", "Sealed Cap"]
  },

  "cup": {
    icon: "☕",
    enName: "Cup / Mug",
    arName: "كوب مشروبات",
    category: "Everyday Object",
    description: "وعاء مفتوح مخصص للمشروبات الساخنة أو الباردة، يُصنع من السيراميك أو الزجاج أو الورق المقوى.",
    specs: {
      "Material": "Ceramic / Glass / Insulated Steel",
      "Capacity": "200ml – 400ml",
      "Thermal Type": "Standard / Double-Wall Insulated",
      "Hazard Level": "Spill Risk Near Hardware"
    },
    components: ["Vessel Body", "Handle", "Base"]
  },

  "backpack": {
    icon: "🎒",
    enName: "Backpack / Equipment Bag",
    arName: "حقيبة ظهر",
    category: "Personal Gear",
    description: "حقيبة محمولة مخصصة لنقل الأجهزة الإلكترونية مثل اللاب توب والكتب والأدوات الهندسية مع توزيع متوازن للوزن.",
    specs: {
      "Material": "Polyester / Nylon / Canvas",
      "Protection": "Padded Laptop Sleeve",
      "Capacity": "15L – 35L",
      "Fastening": "Zippers & Adjustable Straps"
    },
    components: ["Main Compartment", "Padded Straps", "Zipper Tracks", "Side Pockets"]
  },

  "chair": {
    icon: "🪑",
    enName: "Chair / Seating Unit",
    arName: "كرسي",
    category: "Environment Obstacle",
    description: "قطعة أثاث مكتبية أو منزلية؛ بالنسبة للروبوت المتحرك يُصنف الكرسي كعائق ثابت (Static Obstacle) يجب تجنب الاصطدام به.",
    specs: {
      "Rover Classification": "Static Obstacle",
      "Material": "Metal / Plastic / Wood / Mesh",
      "Navigation Action": "Avoid / Reroute Path",
      "Detection Priority": "Medium"
    },
    components: ["Base Legs / Casters", "Seat Frame", "Backrest"]
  },

  "person": {
    icon: "🧑",
    enName: "Human Subject",
    arName: "شخص (عنصر بشري)",
    category: "Dynamic Target",
    description: "عنصر بشري متحرك داخل مجال رؤية العربية؛ يُعطى أولوية قصوى في أنظمة الأمان للروبوتات المستقلة لتجنب التصادم.",
    specs: {
      "Rover Classification": "Dynamic Priority Target",
      "Safety Protocol": "Maintain Safe Distance / Slow Down",
      "Movement State": "Active / Variable",
      "Detection Priority": "High (Safety Critical)"
    },
    components: ["Autonomous Safety Zone", "Motion Tracking Target"]
  },

  "clock": {
    icon: "🕒",
    enName: "Clock / Timepiece",
    arName: "ساعة",
    category: "Instrument",
    description: "جهاز قياس وعرض الوقت بدقة، سواء كان يعمل بآلية كوارتز تناظرية أو بشاشة رقمية إلكترونية.",
    specs: {
      "Mechanism": "Quartz Oscillator / Digital RTC",
      "Power Source": "AA Battery / Coin Cell",
      "Display": "Analog Hands / LED-LCD",
      "Accuracy": "±15 sec/month"
    },
    components: ["Crystal Oscillator", "Display Face", "Gear Train / MCU"]
  },

  "scissors": {
    icon: "✂️",
    enName: "Scissors",
    arName: "مقص (أداة قطع)",
    category: "Hand Tool",
    description: "أداة يدوية معدنية تستخدم لقص الورق والأسلاك الخفيفة والمواد المرنة، تُصنف ضمن الأدوات الحادة.",
    specs: {
      "Material": "Stainless Steel Blades + Polymer Grip",
      "Mechanism": "Double-Lever Pivot",
      "Safety Status": "Sharp Tool — Handle with Care",
      "Category": "Workshop / Office Tool"
    },
    components: ["Cutting Blades", "Pivot Screw", "Ergonomic Handles"]
  }
};

/**
 * Smart Fallback for any of the remaining 80 COCO-SSD classes
 */
function getObjectDetails(className) {
  const key = className.toLowerCase();
  if (OBJECT_DATABASE[key]) {
    return OBJECT_DATABASE[key];
  }
  const titleCase = key.replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    icon: "📦",
    enName: titleCase,
    arName: `عنصر مرصود (${titleCase})`,
    category: "General Detected Object",
    description: `تم التعرف تلقائياً على هذا العنصر (${titleCase}) بواسطة شبكة التعلم العميق COCO-SSD أثناء مسح الكاميرا للمحيط.`,
    specs: {
      "AI Class ID": key,
      "Detection Engine": "TensorFlow.js COCO-SSD",
      "Database Status": "Auto-Generated Profile",
      "Classification": "Environment Object"
    },
    components: ["Visual Signature", "Bounding Coordinates", "Real-Time Telemetry"]
  };
}
