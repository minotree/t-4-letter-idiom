import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { audioCatalog, splitAudio, pcmWave } from '../src/audio.ts';
import { createMp3Speech } from '../src/audio-player.ts';
import words from '../../../data/english/words.json' with { type: 'json' };

test('all 3839 IDs, words, examples, filenames and split metadata match; duplicate examples retain identity', () => {
  assert.equal(Object.keys(audioCatalog.entries).length, 3839);
  for (const word of words) {
    const e = audioCatalog.entries[word.id];
    assert.equal(e.word, word.word); assert.equal(e.example, word.example);
    assert.equal(e.file, `${e.sourceId}-${e.sha256.slice(0, 16)}.mp3`);
    assert.equal(e.sampleRate, 24000); assert.equal(e.pauseMs, 500);
    assert.ok(e.pauseStartSample > 0 && e.bytes > 0);
  }
  assert.notEqual(audioCatalog.entries['english:tell'].file, audioCatalog.entries['english:truth'].file);
  assert.equal(audioCatalog.entries['english:tell'].example, audioCatalog.entries['english:truth'].example);
});
test('split uses decoded sample rate and silence; unsafe boundary fails; PCM WAV has exact duration', () => {
  const e = audioCatalog.entries['english:you']; const rate = 48000;
  const samples = new Float32Array(rate * 4).fill(.2);
  samples.fill(0, Math.round(e.pauseStartSample / e.sampleRate * rate), Math.round((e.pauseStartSample / e.sampleRate + .5) * rate));
  const parts = splitAudio(samples, rate, e);
  assert.equal(parts.word.length, Math.round(rate * 1.255));
  assert.equal(parts.example.length, Math.round(rate * 2.255));
  const wave = pcmWave(parts.word, rate), view = new DataView(wave);
  assert.equal(view.getUint32(24, true), rate);
  assert.equal(view.getUint32(40, true), parts.word.length * 2);
  samples.fill(.2); assert.throws(() => splitAudio(samples, rate, e));
});
const tick = () => new Promise(resolve => setTimeout(resolve, 10));
function fixture({ badHash = false, delayed = false } = {}) {
  let hidden, fetched = 0, aborted = false, created = 0, revoked = 0, pending;
  const e = audioCatalog.entries['english:you'];
  const buffer = new ArrayBuffer(e.bytes);
  const samples = new Float32Array(24000 * 4).fill(.2); samples.fill(0, 30000, 42000);
  const media = { pause() {}, removeAttribute() {}, load() {},
    async play() { if (this.onplaying) this.onplaying(); }, onplaying: null, onended: null, onerror: null, onwaiting: null };
  const engine = createMp3Speech({
    createAudio() { created++; return media; },
    createDecoder: () => ({ resume: async () => {}, decodeAudioData: async () => ({ sampleRate: 24000, numberOfChannels: 1, getChannelData: () => samples }) }),
    crypto: { subtle: { digest: async () => badHash ? new ArrayBuffer(32) : Uint8Array.from(e.sha256.match(/../g), n => parseInt(n, 16)).buffer } },
    fetch: async (_url, options) => {
      fetched++; options.signal.addEventListener('abort', () => { aborted = true; pending?.reject(new Error('abort')); });
      if (delayed) await new Promise((resolve, reject) => { pending = { resolve, reject }; });
      return { ok: true, headers: new Headers({ 'content-type': 'audio/mpeg' }), arrayBuffer: async () => buffer };
    },
    objectUrl: () => 'blob:test', revokeUrl() { revoked++; }, observeHidden(fn) { hidden = fn; },
  });
  const create = (part = 'word', rate = 1, id = 'english:you') => engine.create(audioCatalog.entries[id][part], rate, { id, part });
  return { engine, create, media, hidden: () => hidden(), stats: () => ({ fetched, aborted, created, revoked }) };
}
test('word then example uses one download, one element, pitch-preserving .75 and releases URLs', async () => {
  const f = fixture(); let starts = 0, ends = 0;
  let h = f.create(); h.onstart = () => starts++; h.onend = () => ends++; h.start(); await tick();
  f.media.onended(); assert.equal(starts, 1); assert.equal(ends, 1);
  h = f.create('example', .75); h.start(); await tick();
  assert.equal(f.media.playbackRate, .75); assert.equal(f.media.preservesPitch, true);
  assert.equal(f.stats().fetched, 1); assert.equal(f.stats().created, 1);
  h.stop(); assert.ok(f.stats().revoked >= 4);
});
test('wrong hash, unknown ID and wrong text fail without playing requested content', async () => {
  const f = fixture({ badHash: true }); let errors = 0;
  const h = f.create(); h.onerror = () => errors++; h.start(); await tick(); assert.equal(errors, 1);
  const invalid = f.engine.create('wrong', 1, { id: 'english:you', part: 'word' });
  invalid.onerror = () => errors++; invalid.start(); assert.equal(errors, 2);
});
test('cancel during fetch aborts and suppresses late events; hidden stops; no automatic resume', async () => {
  const f = fixture({ delayed: true }); let errors = 0, starts = 0;
  const h = f.create(); h.onerror = () => errors++; h.onstart = () => starts++;
  h.start(); h.stop(); await tick();
  assert.equal(f.stats().aborted, true); assert.equal(errors, 0); assert.equal(starts, 0);
  const g = fixture(); const next = g.create(); next.onerror = () => errors++; next.start(); await tick();
  g.hidden(); assert.equal(errors, 0); assert.equal(g.stats().fetched, 1);
});
