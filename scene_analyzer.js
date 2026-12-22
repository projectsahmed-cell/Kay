/**
 * ROVER VISION OS v6.0 — Universal Multi-Object Scene Engine
 * - Detects ALL distinct objects in a single frame (Tablet, Glasses, Keys, Phone, Laptop, Hardware, Humans)
 * - Fixes COCO-SSD bias (never confuses Tablets with Laptops/Phones)
 * - Honest Unknown Gate ("تعذر التعرف على هذا العنصر" instead of hallucinating)
 * - Dual Persona: Witty Egyptian Chat vs Academic Committee Mode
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
      return `VOICE TONE (Academic Committee Mode): Clear, respectful, professional Egyptian Arabic suitable for presenting to university engineering professors. Concise (2-3 sentences), factual, zero slang.`;
    }
    return `VOICE TONE (Witty Friendly Egyptian Chat Mode): Warm, natural, funny Cairo Egyptian Arabic like a smart Egyptian engineering buddy! Feel free to make a light playful joke or chuckle (e.g. "هاها") about everyday items like keys ("دي مفاتيح شقة تقريباً، خلي بالك عليها لتقف على باب الشقة بالليل!"), glasses ("نضارة شيك أوي يا هندسة!"), or mugs, while STILL giving accurate technical info and Egypt prices.`;
  }

  async function analyzeScene(dataUrl, { apiKey, proxyUrl, personaMode = 'witty', modelPref = 'gemini-2.5-flash' } = {}) {
    const base64Data = dataUrl.split(',')[1];
    const modelsToTry = [...new Set([modelPref, 'gemini-2.5-flash', 'gemini-flash-latest'])];

    const prompt = `You are the Universal Computer Vision Brain of an Egyptian smart autonomous rover.
Inspect the ENTIRE image carefully and detect EVERY distinct, clearly visible object/item in the scene (up to 6 items, ordered from most prominent/held to secondary).

CRITICAL ACCURACY RULES (ZERO HALLUCINATION):
1. TABLET vs PHONE vs LAPTOP:
   - A TABLET (iPad, Galaxy Tab, Lenovo Tab, Huawei MatePad) is a flat rectangular screen (~7 to 13 inches) with NO permanently attached hinged keyboard. NEVER classify a tablet as a smartphone or a laptop!
   - A LAPTOP has a hinged base with an attached physical keyboard/trackpad.
   - A SMARTPHONE is compact hand-sized (<7 inches).
2. EVERYDAY ITEMS & ACCESSORIES:
   - Recognize EVERYTHING accurately: eyeglasses/sunglasses (نضارة طبية / شمس), house/car keys (مفاتيح شقة / عربية), wallets, watches/smartwatches, earbuds, power banks, pens, notebooks, cables, chargers, Arduino/ESP32/Raspberry Pi boards, tools, bottles, mugs, etc.
3. HONEST UNKNOWN REJECTION:
   - If the image is too blurry, pitch dark, blocked, random unidentifiable scrap, or you genuinely cannot tell what the object is with reasonable confidence (<45%): DO NOT GUESS OR INVENT A PRODUCT!
   - Instead, return a single item with "entity_type": "unknown", "brand_and_model": "Unidentified Object", "ar_name": "تعذر التعرف على هذا العنصر", and politely tell the user in Egyptian Arabic that you couldn't identify it and ask them to move closer or improve lighting.
4. ${buildPersonaInstruction(personaMode)}

Return ONLY valid raw JSON matching this exact schema:
{
  "scene_summary_ar": "جملة واحدة تصف عدد وأسماء العناصر المرصودة في الصورة",
  "scene_voice_eg": "تعليق صوتي شامل بالعامية المصرية (2–3 جمل كحد أقصى) يذكر كل العناصر اللي اتشافت في الصورة بأسلوب ودود وذكي.",
  "items": [
    {
      "entity_type": "product | hardware_component | everyday_item | human | obstacle | unknown",
      "brand_and_model": "Exact Brand & Model in English (or clear specific type like 'Prescription Eyeglasses', 'Metal House Keys', 'Samsung Galaxy Tab', or 'Unidentified Object')",
      "ar_name": "الاسم الواضح والدقيق بالعربية (مثلاً: تابلت، نضارة طبية، مفاتيح شقة، تعذر التعرف على هذا العنصر)",
      "category": "Short English category (e.g. Tablet Computer, Eyewear, Personal Keys, Unknown)",
      "confidence": 90,
      "description_ar": "وصف واضح في جملتين بالعربية يذكر اللون والشكل والتفاصيل المرئية.",
      "voice_summary_eg": "تعليق مصري مستقل (2–3 جمل) عن هذا العنصر تحديداً، فيه دردشة لطيفة لو الوضع مرح + معلومة مفيدة أو سعره في مصر.",
      "prices_egp": {
        "new_range": "Realistic Egypt price in EGP (or 'غير مطبق' for human/unknown)",
        "used_range": "Used Egypt price in EGP (or '—')",
        "price_tier": "الفئة السعرية"
      },
      "variants_and_types": ["نوع أو إصدار 1", "نوع 2", "نوع 3"],
      "specs": {
        "التفصيلة 1": "القيمة",
        "التفصيلة 2": "القيمة",
        "التفصيلة 3": "القيمة",
        "التفصيلة 4": "القيمة"
      },
      "pros": ["ميزة أو فائدة 1", "ميزة 2"],
      "cons": ["ملاحظة أو عيب 1"],
      "alternatives": ["بديل مقترح في مصر 1", "بديل 2"],
      "buying_tip_eg": "نصيحة عملية قصيرة في مصر (أو نصيحة استخدام/أمان للعناصر اليومية مثل المفاتيح).",
      "physical_places_egypt": ["أشهر مكان بيع أو خدمة في مصر 1", "مكان 2"],
      "search_query": "Short clean English search query (or empty string for human/unknown)"
    }
  ]
}`;

    const payload = {
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: base64Data } }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: personaMode === 'witty' ? 0.35 : 0.15 }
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
          return buildUnknownBundle(dataUrl);
        }

        // Enforce Honest Unknown Gate if confidence is very low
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
      description_ar: 'لم يتمكن النظام من تحديد هذا العنصر بثقة كافية. قد تكون الإضاءة ضعيفة، الصورة مهزوزة، أو العنصر غير واضح بالكامل في الكادر.',
      voice_summary_eg: 'بصراحة يا هندسة مش قادر أحدد الحاجة دي بالظبط ومش عايز أفتي عليك! قرّبها شوية من الكاميرا أو حسّن الإضاءة ونجرب تاني.',
      prices_egp: { new_range: 'غير متاح', used_range: '—', price_tier: 'غير محدد' },
      variants_and_types: [],
      specs: {
        'الحالة': 'تعذر التطابق البصري',
        'السبب المحتمل': 'إضاءة منخفضة / اهتزاز / عنصر غير مألوف',
        'الإجراء المقترح': 'أعد التصوير من زاوية أوضح',
        'سياسة الدقة': 'منع التخمين العشوائي (Zero Hallucination)'
      },
      pros: [],
      cons: [],
      alternatives: [],
      buying_tip_eg: 'جرّب تشغيل وضع الدقة الفائقة (زاويتين) أو توجيه إضاءة أفضل نحو العنصر.',
      physical_places_egypt: [],
      search_query: ''
    };
  }

  function buildUnknownBundle() {
    const u = buildUnknownItem();
    return {
      scene_summary_ar: 'تعذر التعرف على العنصر الظاهر في الصورة.',
      scene_voice_eg: u.voice_summary_eg,
      items: [u]
    };
  }

  return { analyzeScene, buildUnknownItem, buildUnknownBundle };
})();
