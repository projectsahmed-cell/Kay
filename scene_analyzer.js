/**
 * ROVER VISION OS v7.0 — Universal Multi-Object + VIP Face Recognition Engine
 */
window.SceneAnalyzer = (function () {
  function extractJsonRobust(rawText) {
    const cleaned = String(rawText || '').replace(/```json|```/gi, '').trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first === -1 || last === -1) throw new Error('Invalid JSON response');
    return JSON.parse(cleaned.slice(first, last + 1));
  }

  function buildPersonaInstruction(personaMode) {
    if (personaMode === 'academic') {
      return `VOICE TONE (Academic Committee Mode): Clear, respectful, professional Egyptian Arabic suitable for presenting to university engineering professors. Concise (2-3 sentences), factual.`;
    }
    return `VOICE TONE (Witty Friendly Egyptian Chat Mode): Warm, natural, friendly Cairo Egyptian Arabic! You may add light playful humor ("هاها") for everyday items like keys, glasses, or mugs — while ALWAYS remaining deeply respectful and dignified when welcoming a VIP Dean or Professor!`;
  }

  async function analyzeScene(dataUrl, { apiKey, proxyUrl, personaMode = 'witty', modelPref = 'gemini-2.5-flash', vipList = [] } = {}) {
    const base64Data = dataUrl.split(',')[1];
    const modelsToTry = [...new Set([modelPref, 'gemini-2.5-flash', 'gemini-flash-latest'])];
    const activeVips = Array.isArray(vipList) ? vipList.slice(0, 10) : [];

    const vipInstructions = activeVips.length
      ? `
VIP FACE RECOGNITION PROTOCOL (${activeVips.length} REGISTERED PEOPLE ATTACHED BELOW):
- Reference photos of registered VIP people (Deans, Professors, Team) are attached AFTER the live camera image.
- If a human face is clearly visible in the LIVE CAMERA IMAGE, compare their facial structure, eyes, nose, glasses, beard, hairline, and age carefully against the attached VIP reference photos.
- STRICT ACCURACY RULE: Only set "entity_type": "vip_human" and "matched_vip_id" to their exact ID if you are genuinely confident (>= 75%) it is the SAME person! If it is a different person, NEVER force a match — use "entity_type": "human" and "matched_vip_id": null.
- When a VIP matches: write a warm, proud, respectful Egyptian Arabic welcome in "voice_summary_eg" addressing them by their exact Name & Role (and honor their custom greeting if provided)!`
      : '';

    const prompt = `You are the Universal Computer Vision Brain of an Egyptian smart autonomous rover.
Analyze the LIVE CAMERA IMAGE (the FIRST image below) and detect EVERY distinct, clearly visible object or person in it (up to 6 items, ordered from most prominent/held to secondary).

CRITICAL ACCURACY RULES:
1. TABLET vs PHONE vs LAPTOP:
   - TABLET (iPad, Galaxy Tab, Lenovo Tab, MatePad) = flat rectangular screen (~7–13") with NO permanently attached hinged keyboard. NEVER classify a tablet as a smartphone or laptop!
   - LAPTOP = hinged screen + attached physical keyboard base.
   - SMARTPHONE = compact hand-sized (<7").
2. EVERYDAY ITEMS & HARDWARE:
   - Accurately recognize eyeglasses/sunglasses (نضارة طبية/شمس), house/car keys (مفاتيح), watches, earbuds, wallets, cables, Arduino/ESP32/Raspberry Pi boards, tools, mugs, bottles, etc.
3. HONEST UNKNOWN REJECTION:
   - If the live image is blurry, pitch dark, blocked, or unidentifiable (<45% confidence): DO NOT GUESS! Return entity_type="unknown", ar_name="تعذر التعرف على هذا العنصر".
${vipInstructions}
4. ${buildPersonaInstruction(personaMode)}

Return ONLY valid raw JSON:
{
  "scene_summary_ar": "جملة واحدة تصف العناصر أو الشخصيات المرصودة",
  "scene_voice_eg": "تعليق صوتي شامل بالعامية المصرية (2-3 جمل كحد أقصى).",
  "items": [
    {
      "entity_type": "vip_human | product | hardware_component | everyday_item | human | obstacle | unknown",
      "matched_vip_id": "exact VIP id string ONLY if matched with >=75% confidence, else null",
      "brand_and_model": "Exact Brand & Model in English (or VIP Name if vip_human)",
      "ar_name": "الاسم الواضح بالعربية",
      "category": "Short English category",
      "confidence": 90,
      "description_ar": "وصف دقيق في جملتين بالعربية.",
      "voice_summary_eg": "تعليق أو ترحيب مصري مستقل (2-3 جمل) لهذا العنصر أو الشخصية.",
      "prices_egp": { "new_range": "Egypt EGP price (or 'غير مطبق' for human/vip/unknown)", "used_range": "Used EGP or '—'", "price_tier": "الفئة" },
      "variants_and_types": ["نوع أو إصدار 1", "نوع 2"],
      "specs": { "التفصيلة 1": "القيمة", "التفصيلة 2": "القيمة", "التفصيلة 3": "القيمة", "التفصيلة 4": "القيمة" },
      "pros": ["ميزة 1", "ميزة 2"],
      "cons": ["ملاحظة 1"],
      "alternatives": ["بديل في مصر 1"],
      "buying_tip_eg": "نصيحة عملية قصيرة في مصر (فارغة للـ VIP أو البشر).",
      "physical_places_egypt": ["مكان بيع في مصر 1", "مكان 2"],
      "search_query": "Short English search query (empty for human/vip/unknown)"
    }
  ]
}`;

    const parts = [
      { text: prompt },
      { text: '=== LIVE CAMERA IMAGE TO ANALYZE ===' },
      { inline_data: { mime_type: 'image/jpeg', data: base64Data } }
    ];

    if (activeVips.length > 0) {
      parts.push({ text: '=== REGISTERED VIP REFERENCE PHOTOS (FOR FACE MATCHING ONLY — DO NOT LIST UNLESS PRESENT IN LIVE IMAGE) ===' });
      activeVips.forEach((v) => {
        if (!v.photo || !v.photo.includes(',')) return;
        parts.push({
          text: `VIP_ID: "${v.id}" | Name: "${v.name}" | Role: "${v.role}" | Bio: "${v.bio || ''}" | CustomGreeting: "${v.greeting || ''}"`
        });
        parts.push({ inline_data: { mime_type: 'image/jpeg', data: v.photo.split(',')[1] } });
      });
    }

    const payload = {
      contents: [{ parts }],
      generationConfig: { responseMimeType: 'application/json', temperature: personaMode === 'witty' ? 0.3 : 0.12 }
    };

    let lastErr = null;
    for (const model of modelsToTry) {
      try {
        const url = proxyUrl
          ? `${proxyUrl.replace(/\/$/, '')}?model=${encodeURIComponent(model)}`
          : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
        const headers = { 'Content-Type': 'application/json' };
        if (!proxyUrl && apiKey) headers['x-goog-api-key'] = apiKey;

        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
        if (!res.ok) { lastErr = new Error(`${model} HTTP ${res.status}`); continue; }
        const json = await res.json();
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = extractJsonRobust(rawText);

        if (!parsed.items || !Array.isArray(parsed.items) || parsed.items.length === 0) {
          return buildUnknownBundle();
        }

        parsed.items = parsed.items.map((item) => {
          if (item.entity_type === 'unknown' || (typeof item.confidence === 'number' && item.confidence < 40)) {
            return buildUnknownItem();
          }
          return item;
        });

        return parsed;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('Scene analysis failed');
  }

  function buildUnknownItem() {
    return {
      entity_type: 'unknown',
      brand_and_model: 'Unidentified Object',
      ar_name: 'تعذر التعرف على هذا العنصر',
      category: 'Unknown / Low Clarity',
      confidence: 0,
      description_ar: 'لم يتمكن النظام من تحديد هذا العنصر بثقة كافية. قد تكون الإضاءة ضعيفة أو الصورة مهزوزة.',
      voice_summary_eg: 'بصراحة يا هندسة مش قادر أحدد الحاجة دي بالظبط ومش عايز أفتي عليك! قرّبها شوية أو حسّن الإضاءة ونجرب تاني.',
      prices_egp: { new_range: 'غير متاح', used_range: '—', price_tier: 'غير محدد' },
      variants_and_types: [],
      specs: { 'الحالة': 'تعذر التطابق البصري', 'سياسة الدقة': 'منع التخمين العشوائي' },
      pros: [], cons: [], alternatives: [],
      buying_tip_eg: 'جرّب تشغيل وضع الدقة الفائقة أو تحسين الإضاءة.',
      physical_places_egypt: [], search_query: ''
    };
  }

  function buildUnknownBundle() {
    const u = buildUnknownItem();
    return { scene_summary_ar: 'تعذر التعرف على العنصر.', scene_voice_eg: u.voice_summary_eg, items: [u] };
  }

  return { analyzeScene, buildUnknownItem, buildUnknownBundle };
})();
