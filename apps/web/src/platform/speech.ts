import { createMp3Speech } from '@idioms/shared/audio-player';

export const speech = createMp3Speech({
  available: () => typeof Audio !== 'undefined' && typeof AudioContext !== 'undefined' && !!globalThis.crypto?.subtle,
  createAudio: () => new Audio(),
  createDecoder: () => new AudioContext(),
  fetch: (...args) => fetch(...args),
  crypto: globalThis.crypto,
  objectUrl: blob => URL.createObjectURL(blob),
  revokeUrl: url => URL.revokeObjectURL(url),
  observeHidden(stop) {
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    window.addEventListener('pagehide', stop);
  },
});
