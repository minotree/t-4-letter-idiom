import test from 'node:test';
import assert from 'node:assert/strict';
import { speech } from '../../../apps/web/src/platform/speech.ts';

test('web speech preserves local English voice priority, rate, events and cancellation', () => {
  const oldWindow = globalThis.window;
  const oldUtterance = globalThis.SpeechSynthesisUtterance;
  let utterance; let stopped = 0;
  const local = { lang: 'en-US', localService: true };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.window = { SpeechSynthesisUtterance, speechSynthesis: {
    getVoices: () => [{ lang: 'ko-KR', localService: true }, { lang: 'en-US', localService: false }, local],
    speak: value => { utterance = value; }, cancel: () => stopped++,
  } };
  try {
    assert(speech.supported());
    const handle = speech.create('Example', 0.75);
    const events = [];
    handle.onstart = () => events.push('start');
    handle.onend = () => events.push('end');
    handle.onerror = () => events.push('error');
    handle.start();
    assert.equal(utterance.text, 'Example');
    assert.equal(utterance.lang, 'en-US');
    assert.equal(utterance.rate, 0.75);
    assert.equal(utterance.voice, local);
    utterance.onstart(); utterance.onend(); utterance.onerror(); handle.stop();
    assert.deepEqual(events, ['start', 'end', 'error']); assert.equal(stopped, 1);
    window.speechSynthesis.getVoices = () => [];
    const fallback = speech.create('Fallback', 1); fallback.start();
    assert.equal(utterance.lang, 'en-US'); assert.equal(utterance.rate, 1);
  } finally {
    if (oldWindow === undefined) delete globalThis.window; else globalThis.window = oldWindow;
    if (oldUtterance === undefined) delete globalThis.SpeechSynthesisUtterance; else globalThis.SpeechSynthesisUtterance = oldUtterance;
  }
});
