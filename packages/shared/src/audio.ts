import catalog from './english-audio.json' with { type: 'json' };

export interface SpeechRequest { id: string; part: 'word' | 'example' }
export interface SpeechHandle {
  onstart: (() => void) | null; onend: (() => void) | null; onerror: (() => void) | null;
  start(): void; stop(): void;
}
export interface SpeechEngine {
  supported(): boolean;
  create(text: string, rate: number, request?: SpeechRequest): SpeechHandle;
}
export interface AudioEntry {
  word: string; example: string; file: string; sha256: string; pauseStartSample: number;
  sourceId: string; sampleRate: number; pauseMs: number; bytes: number;
}
export const audioCatalog = catalog as { baseUrl: string; entries: Record<string, AudioEntry> };

// Locate the inserted silence in the DECODED timeline, allowing MP3 decoder padding.
// Do not assume the PCM sample index is an exact browser playback timestamp.
export function splitAudio(samples: Float32Array, rate: number, entry: AudioEntry) {
  const center = Math.round((entry.pauseStartSample / entry.sampleRate + .25) * rate);
  const radius = Math.round(.4 * rate);
  const quiet = (index: number) => Math.abs(samples[index]) <= .00001;
  if (center >= samples.length || !quiet(center)) throw new Error('Audio silence differs');
  let left = center, right = center;
  while (left > Math.max(0, center - radius) && quiet(left - 1)) left--;
  while (right < Math.min(samples.length, center + radius) && quiet(right)) right++;
  if ((right - left) / rate < .25) throw new Error('Audio split is unsafe');
  const guard = Math.round(.005 * rate);
  return { word: samples.slice(0, left + guard), example: samples.slice(right - guard) };
}

// Temporary in-memory PCM container, never a generated persistent audio asset.
export function pcmWave(samples: Float32Array, rate: number): ArrayBuffer {
  const bytes = new ArrayBuffer(44 + samples.length * 2), view = new DataView(bytes);
  const label = (at: number, value: string) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  label(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true); label(8, 'WAVE'); label(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true);
  view.setUint16(34, 16, true); label(36, 'data'); view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true));
  return bytes;
}
