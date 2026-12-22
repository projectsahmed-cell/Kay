/**
 * ROVER VISION OS v4.5 — High-Quality Egyptian Arabic Voice Engine & Commands
 * Prioritizes Microsoft Edge Neural Voices (Salma / Shakir ar-EG Natural)
 * Includes interactive Voice Selector + Voice Driving Commands
 */
window.VoiceAssistant = (function () {
  let enabled = true;
  let voices = [];
  let recognition = null;
  let isListening = false;
  let commandCallbacks = {};
  let uiHooks = {};

  function scoreVoice(v) {
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    if (!lang.startsWith('ar') && !name.includes('arabic') && !name.includes('salma') && !name.includes('shakir')) {
      return -1;
    }
    let score = 10;
    if (lang === 'ar-eg' || name.includes('egypt')) score += 60;
    if (name.includes('salma') || name.includes('shakir')) score += 50;
    if (name.includes('natural') || name.includes('online')) score += 45;
    if (name.includes('google')) score += 25;
    // Penalize legacy robotic Windows desktop voices when better options exist
    if (name.includes('hoda') || name.includes('naayf')) score -= 15;
    return score;
  }

  function getArabicVoicesSorted() {
    const raw = window.speechSynthesis?.getVoices() || voices;
    return raw
      .map((v) => ({ voice: v, score: scoreVoice(v) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.voice);
  }

  function populateVoiceDropdown() {
    const select = document.getElementById('voiceSelect');
    const hint = document.getElementById('voiceQualityHint');
    if (!select) return;

    const arVoices = getArabicVoicesSorted();
    const saved = localStorage.getItem('rover_voice_name') || '';

    if (arVoices.length === 0) {
      select.innerHTML = `<option value="">Default System Voice (No Arabic voice detected)</option>`;
      if (hint) hint.innerHTML = 'تنبيه: متصفحك الحالي لا يحتوي على صوت مصري طبيعي — افتح الموقع على <strong>Microsoft Edge</strong> للحصول على صوت <strong>Salma / Shakir (مصري طبيعي مجاني)</strong>.';
      return;
    }

    select.innerHTML =
      `<option value="">Auto Best Egyptian Voice (${arVoices[0].name})</option>` +
      arVoices
        .map((v) => `<option value="${v.name}" ${saved === v.name ? 'selected' : ''}>${v.name} [${v.lang}]</option>`)
        .join('');

    const hasNeural = arVoices.some((v) => /natural|online|salma|shakir/i.test(v.name));
    if (hint) {
      hint.innerHTML = hasNeural
        ? 'ممتاز! تم اكتشاف <strong>أصوات مصرية طبيعية عالية الجودة (Natural AI Voice)</strong> على متصفحك.'
        : 'ملاحظة: الأصوات المتاحة على Chrome قد تبدو آلية — جرب فتح نفس الرابط على <strong>Microsoft Edge</strong> لتفعيل صوت <strong>Salma / Shakir المصري الطبيعي</strong> مجاناً!';
    }
  }

  function init(callbacks = {}, hooks = {}) {
    commandCallbacks = callbacks;
    uiHooks = hooks;

    if ('speechSynthesis' in window) {
      const load = () => {
        voices = window.speechSynthesis.getVoices();
        populateVoiceDropdown();
      };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      recognition = new SpeechRec();
      recognition.lang = 'ar-EG';
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onstart = () => { isListening = true; uiHooks.onMicState?.(true); };
      recognition.onend = () => { isListening = false; uiHooks.onMicState?.(false); };
      recognition.onerror = (e) => {
        isListening = false;
        uiHooks.onMicState?.(false);
        if (e.error === 'not-allowed') uiHooks.onToast?.('برجاء السماح بصلاحية الميكروفون للأوامر الصوتية');
      };
      recognition.onresult = (event) => {
        const latest = event.results[event.results.length - 1];
        if (!latest || !latest.isFinal) return;
        handleVoiceCommand(latest[0].transcript.trim());
      };
    }
  }

  function handleVoiceCommand(text) {
    uiHooks.onToast?.(`أمر صوتي: "${text}"`);
    const t = text.toLowerCase();

    if (/(افحص|فحص|صور|شوف|حلل|scan)/.test(t)) {
      commandCallbacks.onScanNow?.();
    } else if (/(تقرير|ملخص|احصائيات|رصدنا|report)/.test(t)) {
      commandCallbacks.onSpeakSummary?.();
    } else if (/(كمل|اقفل|التالي|ارجع|resume)/.test(t)) {
      commandCallbacks.onResume?.();
    } else if (/(اطبع|بي دي اف|pdf|print)/.test(t)) {
      commandCallbacks.onPrintPdf?.();
    } else if (/(قف|وقف|فرامل|stop)/.test(t)) {
      commandCallbacks.onCarStop?.();
      stopSpeaking();
    } else if (/(قدام|اطلع|امشي|forward)/.test(t)) {
      commandCallbacks.onCarPulse?.('F');
    } else if (/(ورا|ارجع لورا|backward)/.test(t)) {
      commandCallbacks.onCarPulse?.('B');
    } else if (/(يمين|right)/.test(t)) {
      commandCallbacks.onCarPulse?.('R');
    } else if (/(شمال|يسار|left)/.test(t)) {
      commandCallbacks.onCarPulse?.('L');
    } else if (/(اسكت|كتم|بس)/.test(t)) {
      stopSpeaking();
    }
  }

  function toggleListening() {
    if (!recognition) return uiHooks.onToast?.('الأوامر الصوتية مدعومة على Chrome و Edge');
    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
        uiHooks.onToast?.('الميكروفون شغال! قول: "افحص" أو "تقرير" أو "قدام / يمين / قف"');
      } catch {}
    }
  }

  function getSelectedVoice() {
    const arVoices = getArabicVoicesSorted();
    const saved = localStorage.getItem('rover_voice_name') || '';
    if (saved) {
      const exact = arVoices.find((v) => v.name === saved);
      if (exact) return exact;
    }
    return arVoices[0] || null;
  }

  function speak(text) {
    if (!enabled || !text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const v = getSelectedVoice();
      if (v) utter.voice = v;
      utter.lang = v ? v.lang : 'ar-EG';
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.onstart = () => uiHooks.onSpeakState?.(true);
      utter.onend = utter.onerror = () => uiHooks.onSpeakState?.(false);
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    uiHooks.onSpeakState?.(false);
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    if (!enabled) stopSpeaking();
  }

  return {
    init,
    speak,
    stopSpeaking,
    toggleListening,
    setEnabled,
    populateVoiceDropdown,
    isEnabled: () => enabled,
    isSpeaking: () => Boolean(window.speechSynthesis?.speaking)
  };
})();
