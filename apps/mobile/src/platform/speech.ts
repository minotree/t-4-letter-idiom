import type { SpeechEngine } from '@idioms/learning-app';

// WebView support is optional; unsupported engines use the shared error UI.
export const speech: SpeechEngine = {
  supported: () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  create(text, rate) {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    const voices = synth.getVoices().filter(voice => /^en(?:-|_)/i.test(voice.lang));
    const voice = voices.find(voice => voice.lang === 'en-US' && voice.localService)
      ?? voices.find(voice => voice.localService) ?? voices[0];
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    const handle = {
      onstart: null as (() => void) | null,
      onend: null as (() => void) | null,
      onerror: null as (() => void) | null,
      start: () => synth.speak(utterance),
      stop: () => synth.cancel(),
    };
    utterance.onstart = () => handle.onstart?.();
    utterance.onend = () => handle.onend?.();
    utterance.onerror = () => handle.onerror?.();
    return handle;
  },
};
