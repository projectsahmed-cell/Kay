/**
 * ROVER VISION OS v4.0 — Egyptian Arabic Voice Narration & Hands-Free Commands
 * Uses Web Speech API (TTS + SpeechRecognition ar-EG) — 100% Free & Browser-Native
 */
window.VoiceAssistant = (function () {
  let enabled = true;
  let voices = [];
  let recognition = null;
  let isListening = false;
  let commandCallbacks = {};
  let uiHooks = {};

  function init(callbacks = {}, hooks = {}) {
    commandCallbacks = callbacks;
    uiHooks = hooks;

    if ('speechSynthesis' in window) {
      const load = () => { voices = window.speechSynthesis.getVoices(); };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      recognition = new SpeechRec();
      recognition.lang = 'ar-EG';
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onstart = () => {
        isListening = true;
        uiHooks.onMicState?.(true);
      };
      recognition.onend = () => {
        isListening = false;
        uiHooks.onMicState?.(false);
      };
      recognition.onerror = (e) => {
        isListening = false;
        uiHooks.onMicState?.(false);
        if (e.error === 'not-allowed') {
          uiHooks.onToast?.('برجاء السماح بصلاحية الميكروفون للأوامر الصوتية');
        }
      };
      recognition.onresult = (event) => {
        const latest = event.results[event.results.length - 1];
        if (!latest || !latest.isFinal) return;
        const transcript = latest[0].transcript.trim();
        handleVoiceCommand(transcript);
      };
    }
  }

  function handleVoiceCommand(text) {
    uiHooks.onToast?.(`أمر صوتي: "${text}"`);
    const t = text.toLowerCase();

    if (/(افحص|فحص|صور|شوف|حلل|scan)/.test(t)) {
      commandCallbacks.onScanNow?.();
    } else if (/(تقرير|ملخص|احصائيات|رصدنا|شفت ايه|report)/.test(t)) {
      commandCallbacks.onSpeakSummary?.();
    } else if (/(كمل|اقفل|التالي|غيره|ارجع|resume)/.test(t)) {
      commandCallbacks.onResume?.();
    } else if (/(اطبع|بي دي اف|pdf|print)/.test(t)) {
      commandCallbacks.onPrintPdf?.();
    } else if (/(اسكت|كتم|قف|بس|stop)/.test(t)) {
      stopSpeaking();
    }
  }

  function toggleListening() {
    if (!recognition) {
      uiHooks.onToast?.('متصفحك لا يدعم الأوامر الصوتية — جرب Chrome أو Edge');
      return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
        uiHooks.onToast?.('الميكروفون شغال! قول: "افحص" أو "تقرير" أو "كمل" أو "اطبع"');
      } catch {}
    }
  }

  function getBestArabicVoice() {
    const list = voices.length ? voices : (window.speechSynthesis?.getVoices() || []);
    return (
      list.find((x) => x.lang.toLowerCase().replace('_', '-') === 'ar-eg') ||
      list.find((x) => /egypt/i.test(x.name)) ||
      list.find((x) => x.lang.toLowerCase().startsWith('ar')) ||
      null
    );
  }

  function speak(text) {
    if (!enabled || !text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const v = getBestArabicVoice();
      if (v) utter.voice = v;
      utter.lang = v ? v.lang : 'ar-EG';
      utter.rate = 1.02;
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
    isEnabled: () => enabled,
    isSpeaking: () => Boolean(window.speechSynthesis?.speaking)
  };
})();
