import test from 'node:test';
import assert from 'node:assert/strict';

test('three hosts allocate no media at import and check capability on demand', async () => {
  const names = ['window', 'document', 'Audio', 'AudioContext'];
  const saved = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  let created = 0;
  globalThis.window = { addEventListener() {} };
  globalThis.document = { addEventListener() {} };
  globalThis.Audio = class { constructor() { created++; } };
  globalThis.AudioContext = class { constructor() { created++; } };
  try {
    const modules = await Promise.all([
      import('../../../apps/web/src/platform/speech.ts'),
      import('../../../apps/toss/src/platform/speech.ts'),
      import('../../../apps/mobile/src/platform/speech.ts'),
    ]);
    assert.equal(created, 0);
    for (const { speech } of modules) {
      assert.equal(speech.supported(), true);
      const handle = speech.create('YOU', 1, { id: 'english:you', part: 'word' });
      assert.equal(typeof handle.start, 'function'); handle.stop();
    }
    assert.equal(created, 0);
    delete globalThis.AudioContext;
    assert.ok(modules.every(module => !module.speech.supported()));
  } finally {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name];
    }
  }
});
