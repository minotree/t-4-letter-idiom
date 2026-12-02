import { audioCatalog, pcmWave, splitAudio, type SpeechEngine, type SpeechHandle } from './audio.ts';

// Hosts own browser/native initialization. No React, SDK, window or document access.
export interface AudioHost {
  available?(): boolean;
  createAudio(): HTMLAudioElement;
  createDecoder(): AudioContext;
  fetch: typeof fetch;
  crypto: Crypto;
  objectUrl(blob: Blob): string;
  revokeUrl(url: string): void;
  observeHidden(stop: () => void): void;
}
export function createMp3Speech(host: AudioHost): SpeechEngine {
  let media: HTMLAudioElement | undefined, decoder: AudioContext | undefined;
  let serial = 0, controller: AbortController | undefined, url: string | undefined;
  let active: SpeechHandle | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cache = new Map<string, { word: ArrayBuffer; example: ArrayBuffer }>();
  const release = () => {
    clearTimeout(timer); controller?.abort(); controller = undefined;
    if (media) {
      media.onplaying = media.onended = media.onerror = media.onwaiting = null;
      media.pause(); media.removeAttribute('src'); media.load();
    }
    if (url) host.revokeUrl(url); url = undefined;
  };
  const stop = () => { serial++; release(); active = undefined; };
  host.observeHidden(stop);
  return {
    supported: () => host.available?.() ?? true,
    create(text, rate, request) {
      const entry = request && audioCatalog.entries[request.id];
      const handle: SpeechHandle = {
        onstart: null, onend: null, onerror: null,
        stop: () => { if (active === handle) stop(); },
        start() {
          stop(); active = handle; const token = serial;
          const fail = () => { if (serial === token) { stop(); handle.onerror?.(); } };
          try {
            if (!entry || !request || entry[request.part].trim() !== text.trim() || ![1, .75].includes(rate)) throw new Error('Audio mapping differs');
            // Allocate ONE media element synchronously on the user gesture, reuse forever.
            media ??= host.createAudio(); decoder ??= host.createDecoder();
            void decoder.resume().catch(fail);
            // Prime the same element on the click stack (iOS per-element activation).
            url = host.objectUrl(new Blob([pcmWave(new Float32Array(240), 24000)], { type: 'audio/wav' }));
            media.src = url;
            // The real play below reports policy errors; priming can be interrupted
            // by a cache hit replacing its source before its promise settles.
            void media.play().catch(() => {});
            timer = setTimeout(fail, 9000);
            controller = new AbortController(); const signal = controller.signal;
            void (async () => {
              let segments = cache.get(entry.file);
              if (!segments) {
                const response = await host.fetch(audioCatalog.baseUrl + entry.file, {
                  signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'default',
                });
                if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/mpeg')) throw new Error('Audio fetch failed');
                const bytes = await response.arrayBuffer();
                if (bytes.byteLength !== entry.bytes) throw new Error('Audio length differs');
                const hash = [...new Uint8Array(await host.crypto.subtle.digest('SHA-256', bytes))].map(v => v.toString(16).padStart(2, '0')).join('');
                if (hash !== entry.sha256) throw new Error('Audio hash differs');
                if (serial !== token) return;
                const decoded = await decoder!.decodeAudioData(bytes);
                if (decoded.numberOfChannels !== 1) throw new Error('Unexpected audio channels');
                const parts = splitAudio(decoded.getChannelData(0), decoded.sampleRate, entry);
                segments = { word: pcmWave(parts.word, decoded.sampleRate), example: pcmWave(parts.example, decoded.sampleRate) };
                if (serial !== token) return;
                cache.set(entry.file, segments);
                // Bounded PCM cache; compressed HTTP cache is managed by the browser.
                const size = () => [...cache.values()].reduce((n, value) => n + value.word.byteLength + value.example.byteLength, 0);
                while (cache.size > 4 || size() > 8 * 1024 * 1024) cache.delete(cache.keys().next().value!);
              }
              if (serial !== token) return;
              if (url) host.revokeUrl(url);
              url = host.objectUrl(new Blob([segments[request.part]], { type: 'audio/wav' }));
              media!.src = url; media!.playbackRate = rate; media!.preservesPitch = true;
              media!.onplaying = () => { if (serial === token) { clearTimeout(timer); handle.onstart?.(); } };
              media!.onwaiting = () => { if (serial === token) { clearTimeout(timer); timer = setTimeout(fail, 9000); } };
              media!.onerror = fail;
              media!.onended = () => { if (serial === token) { release(); active = undefined; handle.onend?.(); } };
              await media!.play();
            })().catch(fail);
          } catch { fail(); }
        },
      };
      return handle;
    },
  };
}
