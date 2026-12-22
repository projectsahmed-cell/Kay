/**
 * ROVER VISION OS v4.6 — Studio-Grade Egyptian AI Voice (Gemini TTS) + Fallback + Commands
 * Works identically with realistic human Egyptian Arabic on Android, iPhone, Chrome & Edge
 */
window.VoiceAssistant = (function () {
  let enabled = true;
  let voices = [];
  let recognition = null;
  let isListening = false;
  let isPlayingAudio = false;
  let currentAudio = null;
  let currentAudioUrl = null;
  let commandCallbacks = {};
  let uiHooks = {};

  // Convert Gemini 16-bit PCM (24kHz mono) base64 to standard playable WAV Blob URL
  function pcmBase64ToWavUrl(base64Data, mimeType = 'audio/L16;codec=pcm;rate=24000') {
    if (!/pcm|l16/i.test(mimeType)) {
      return `data:${mimeType};base64,${base64Data}`;
    }
    const rateMatch = mimeType.match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    const binary = atob(base64Data);
    const len = binary.length;
    const buffer = new ArrayBuffer(44 + len);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + len, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);            // PCM
    view.setUint16(22, 1, true);            // Mono
    view.setUint32(24, sampleRate, true);   // Sample Rate
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);           // 16-bit
    writeStr(36, 'data');
    view.setUint32(40, len, true);

    const bytes = new Uint8Array(buffer, 44);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);

    const blob = new Blob([buffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }

  // Call Gemini TTS API (same free Gemini API key or Cloudflare Worker proxy)
  async function synthesizeGeminiEgyptianVoice(text) {
    const apiKey = (localStorage.getItem('rover_gemini_key') || '').trim();
    const proxyUrl = (localStorage.getItem('rover_proxy_url') || '').trim();
    if (!apiKey && !proxyUrl) return null;

    const voiceName = localStorage.getItem('rover_ai_voice') || 'Charon';
    const ttsModel = 'gemini-2.5-flash-preview-tts';
    const url = proxyUrl
      ? `${proxyUrl.replace(/\/$/, '')}?model=${encodeURIComponent(ttsModel)}`
      : `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent`;

    const headers = { 'Content-Type': 'application/json' };
    if (!proxyUrl && apiKey) headers['x-goog-api-key'] = apiKey;

    const payload = {
      contents: [{
        parts: [{
          text: `اقرأ الكلام التالي بصوت بشري طبيعي وودود جداً بلهجة مصرية قاهرية حقيقية (لو فيه ضحكة أو هزار خفيف اضحك بشكل طبيعي وخفيف) بدون إضافة أي كلام من عندك:\n${text}`
        }]
      }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName }
          }
        }
      }
    };

    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
    if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
    const data = await res.json();
    const audioPart = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!audioPart) throw new Error('No audio returned');

    return pcmBase64ToWavUrl(audioPart.inlineData.data, audioPart.inlineData.mimeType);
  }

  // Fallback Browser SpeechSynthesis (if API key not entered yet)
  function speakBrowserFallback(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const list = window.speechSynthesis.getVoices() || voices;
      const best =
        list.find((x) => /salma|shakir/i.test(x.name)) ||
        list.find((x) => x.lang.toLowerCase().replace('_', '-') === 'ar-eg') ||
        list.find((x) => x.lang.toLowerCase().startsWith('ar'));
      if (best) utter.voice = best;
      utter.lang = best ? best.lang : 'ar-EG';
      utter.rate = 1.0;
      utter.onstart = () => { isPlayingAudio = true; uiHooks.onSpeakState?.(true); };
      utter.onend = utter.onerror = () => { isPlayingAudio = false; uiHooks.onSpeakState?.(false); };
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  async function speak(text, { useAiVoice = true } = {}) {
    if (!enabled || !text) return;
    stopSpeaking();

    const hasAi = Boolean((localStorage.getItem('rover_gemini_key') || localStorage.getItem('rover_proxy_url') || '').trim());
    const engineMode = localStorage.getItem('rover_voice_engine') || 'gemini_ai';

    if (useAiVoice && hasAi && engineMode === 'gemini_ai') {
      try {
        isPlayingAudio = true;
        uiHooks.onSpeakState?.(true, 'جاري توليد الصوت المصري...');
        const wavUrl = await synthesizeGeminiEgyptianVoice(text);
        if (!wavUrl || !enabled) {
          isPlayingAudio = false;
          uiHooks.onSpeakState?.(false);
          return;
        }
        currentAudioUrl = wavUrl;
        currentAudio = new Audio(wavUrl);
        currentAudio.onplay = () => uiHooks.onSpeakState?.(true, 'جاري التحدث بالمصري...');
        currentAudio.onended = () => {
          isPlayingAudio = false;
          uiHooks.onSpeakState?.(false);
        };
        currentAudio.onerror = () => {
          isPlayingAudio = false;
          uiHooks.onSpeakState?.(false);
          speakBrowserFallback(text);
        };
        await currentAudio.play();
        return;
      } catch (err) {
        console.warn('Gemini AI Voice fallback triggered:', err);
        isPlayingAudio = false;
        uiHooks.onSpeakState?.(false);
      }
    }

    // Fallback when no API key or quick status cue
    speakBrowserFallback(text);
  }

  function stopSpeaking() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
      currentAudio = null;
    }
    if (currentAudioUrl && currentAudioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isPlayingAudio = false;
    uiHooks.onSpeakState?.(false);
  }

  function populateVoiceDropdown() {
    const select = document.getElementById('voiceSelect');
    const hint = document.getElementById('voiceQualityHint');
    if (!select) return;

    const saved = localStorage.getItem('rover_ai_voice') || 'Charon';
    const hasKey = Boolean((localStorage.getItem('rover_gemini_key') || localStorage.getItem('rover_proxy_url') || '').trim());

    const aiVoices = [
      { id: 'Charon', label: 'Gemini AI — شاب مصري رزين (Charon — Recommended)' },
      { id: 'Puck',   label: 'Gemini AI — شاب مصري حيوي (Puck)' },
      { id: 'Fenrir', label: 'Gemini AI — صوت رجالي عميق (Fenrir)' },
      { id: 'Aoede',  label: 'Gemini AI — صوت نسائي مصري طبيعي (Aoede)' },
      { id: 'Kore',   label: 'Gemini AI — صوت نسائي هادئ (Kore)' }
    ];

    select.innerHTML = aiVoices
      .map((v) => `<option value="${v.id}" ${saved === v.id ? 'selected' : ''}>${v.label}</option>`)
      .join('');

    if (hint) {
      hint.innerHTML = hasKey
        ? 'ممتاز! <strong>الصوت المصري البشري بالذكاء الاصطناعي (Gemini AI Voice)</strong> مفعل ويعمل على الموبايل واللاب بنفس الجودة العالية.'
        : 'مهم: لتشغيل <strong>الصوت المصري الحقيقي على الموبايل واللاب</strong> (بدل صوت الموبايل الافتراضي)، أضف مفتاح <strong>Gemini API المجاني</strong> في الخانة بالأسفل واضغط Save ثم Test!';
    }
  }

  function init(callbacks = {}, hooks = {}) {
    commandCallbacks = callbacks;
    uiHooks = hooks;

    if ('speechSynthesis' in window) {
      const load = () => { voices = window.speechSynthesis.getVoices(); };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
    populateVoiceDropdown();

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
    if (/(افحص|فحص|صور|شوف|حلل|scan)/.test(t)) commandCallbacks.onScanNow?.();
    else if (/(تقرير|ملخص|احصائيات|رصدنا|report)/.test(t)) commandCallbacks.onSpeakSummary?.();
    else if (/(كمل|اقفل|التالي|ارجع|resume)/.test(t)) commandCallbacks.onResume?.();
    else if (/(اطبع|بي دي اف|pdf|print)/.test(t)) commandCallbacks.onPrintPdf?.();
    else if (/(قف|وقف|فرامل|stop)/.test(t)) { commandCallbacks.onCarStop?.(); stopSpeaking(); }
    else if (/(قدام|اطلع|امشي|forward)/.test(t)) commandCallbacks.onCarPulse?.('F');
    else if (/(ورا|ارجع لورا|backward)/.test(t)) commandCallbacks.onCarPulse?.('B');
    else if (/(يمين|right)/.test(t)) commandCallbacks.onCarPulse?.('R');
    else if (/(شمال|يسار|left)/.test(t)) commandCallbacks.onCarPulse?.('L');
    else if (/(اسكت|كتم|بس)/.test(t)) stopSpeaking();
  }

  function toggleListening() {
    if (!recognition) return uiHooks.onToast?.('الأوامر الصوتية مدعومة على Chrome و Edge');
    if (isListening) recognition.stop();
    else {
      try {
        recognition.start();
        uiHooks.onToast?.('الميكروفون شغال! قول: "افحص" أو "تقرير" أو "قدام / يمين / قف"');
      } catch {}
    }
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
    isSpeaking: () => isPlayingAudio || Boolean(window.speechSynthesis?.speaking)
  };
})();
