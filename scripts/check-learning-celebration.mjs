// Dedicated CDP 9223 only. Uses local previews 4173/4174 and an isolated
// two-item Vite fixture on 4176 to exercise candidate exhaustion.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { candidatesFor, englishCandidates, englishLetters } from '../packages/shared/src/index.ts';

const target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let sequence = 0;
const pending = new Map();
const errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
  const task = pending.get(message.id);
  if (task) { pending.delete(message.id); message.error ? task.reject(message.error) : task.resolve(message.result); }
};
function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(method)); }, 15000);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
  return response.result.value;
}
async function until(expression) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (await evaluate(expression)) return;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(expression);
}
const datasets = await Promise.all(['apps/web/src/data/idioms.json', 'data/english/words.json'].map(async path => JSON.parse(await readFile(path, 'utf8'))));
const noEffect = async () => assert.equal(await evaluate(`!!document.querySelector('.completion-celebration')`), false);
let fixtureServer;
async function run(origin, fixtures = false) {
  await cdp('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
  await cdp('Page.navigate', { url: origin });
  await until(`!!document.querySelector('.home-screen')`);
  for (const [index, mode] of ['hanja', 'english'].entries()) {
    const root = mode === 'hanja' ? '.learning-shell[aria-label="한자 학습"]' : '.english-learning';
    const q = selector => JSON.stringify(`${root} ${selector}`);
    const data = fixtures ? fixtureData[index] : datasets[index];
    const path = mode === 'hanja' ? '#main' : '#english';
    await evaluate(`location.hash=${JSON.stringify(path)}`);
    await until(`!!document.querySelector(${q('.characters button')})`);
    await noEffect();
    const used = new Set([data[0].id]);
    let current = data[0];
    let completionStarted;
    const total = fixtures ? 1 : 7;
    for (let step = 1; step <= total; step++) {
      const letters = item => mode === 'hanja' ? [...item.reading] : englishLetters(item);
      const candidates = (item, ids) => letters(item).flatMap(ch => (mode === 'hanja' ? candidatesFor(data, ch, ids, new Set()) : englishCandidates(data, ch, ids, new Set())).map(item => ({ ch, item })));
      const choices = candidates(current, used);
      const next = choices.find(({ item }) => candidates(item, new Set([...used, item.id])).length) ?? choices[0];
      assert.ok(next);
      await evaluate(`Array.from(document.querySelectorAll(${q('.characters button')})).find(el=>el.querySelector('strong').textContent===${JSON.stringify(next.ch)}).click()`);
      await until(`!!document.querySelector(${q('.candidate-choice input')})`);
      await evaluate(`document.querySelector(${q('.candidate-choice input[value=' + JSON.stringify(next.item.id) + ']')}).scrollIntoView({block:'center'}); new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
      await evaluate(`document.querySelector(${q('.candidate-choice input[value=' + JSON.stringify(next.item.id) + ']')}).click()`);
      await until(`!document.querySelector(${q('form input')}).disabled`);
      async function answer(value) {
        await evaluate(`(()=>{const el=document.querySelector(${q('form input')});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
        await evaluate(`(()=>{const form=document.querySelector(${q('form')});form.requestSubmit();${step === 7 ? 'form.requestSubmit();' : ''}})()`);
      }
      if (step === 1 || step === 7) { await answer('wrong-answer'); await noEffect(); }
      if (step === 7) completionStarted = await evaluate('performance.now()');
      await answer(mode === 'hanja' ? next.item.reading : next.item.word.split('/').find(form => form.toUpperCase().includes(next.ch)));
      used.add(next.item.id); current = next.item;
      await until(`document.querySelector(${q('progress')}).value===${step}`);
      if (step < 7) await noEffect();
    }
    const key = `${origin.endsWith('4174') ? 'idioms:android:' : 'idioms:web:'}${mode}:completed-sessions:v1`;
    if (fixtures) {
      await until(`!!document.querySelector(${q('.summary')})`);
      await noEffect();
      assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(key)})`), null);
      continue;
    }
    assert.equal(await evaluate(`document.querySelectorAll('.completion-confetti-piece').length`), 72);
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(key)})`), '1');
    assert.equal(await evaluate(`document.querySelector(${q('.star-small')}).getAttribute('aria-label')`), '작은 별 1개');
    assert.deepEqual(await evaluate(`Array.from(new Set(Array.from(document.querySelectorAll('.completion-confetti-piece'),el=>el.style.getPropertyValue('--confetti-start'))))`), ['15%', '50%', '85%']);
    assert.equal(await evaluate(`(()=>{const a=document.querySelector('.completion-confetti-piece').getAnimations()[0];a.pause();const sample=t=>{a.currentTime=t;const s=getComputedStyle(a.effect.target);return {y:new DOMMatrixReadOnly(s.transform).m42,o:Number(s.opacity)}};const rise=sample(500),peak=sample(1320),fall=sample(2100),end=sample(2400);a.play();return peak.y<rise.y&&fall.y>peak.y&&end.o===0;})()`), true);
    for (const height of [430, 844]) {
      await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height, deviceScaleFactor: 1, mobile: true });
      await until(`document.querySelector('.completion-celebration').getBoundingClientRect().bottom<=document.querySelector('.bottom-nav').getBoundingClientRect().top+1`);
      assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`), true);
    }
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.completion-celebration')).pointerEvents`), 'none');
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.completion-celebration')).display`), 'none');
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    if (origin.endsWith('4174')) {
      await evaluate(mode === 'hanja' ? `document.querySelector('.bottom-nav a[href="#home"]').click()` : `document.querySelectorAll('.english-learning .learning-tabs button')[1].click()`);
      await until(`!document.querySelector('.completion-celebration')`);
      await evaluate(mode === 'hanja' ? `location.hash='#main'` : `document.querySelector('.english-learning .learning-tabs button').click()`);
      await until(`!!document.querySelector(${q('.summary')})`);
      await noEffect();
    } else if (mode === 'hanja') {
      await new Promise(resolve => setTimeout(resolve, 600));
      assert.equal(await evaluate(`!!document.querySelector('.completion-celebration')`), true);
      await until(`!document.querySelector('.completion-celebration')`);
      const elapsed = await evaluate('performance.now()') - completionStarted;
      assert.ok(elapsed >= 4400 && elapsed < 5500, `4.5s removal: ${elapsed}ms`);
    } else {
      // Restart while the effect is still present.
      await evaluate(`document.querySelector(${q('.summary button')}).click()`);
      await until(`document.querySelector(${q('progress')}).value===0`);
      await noEffect();
    }
    const saved = await evaluate(`JSON.stringify({...localStorage})`);
    await cdp('Page.reload');
    await until(`!!document.querySelector(${q('.session-rank-count')})`);
    await noEffect();
    assert.equal(await evaluate(`JSON.stringify({...localStorage})`), saved);
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(key)})`), '1');
    // Mid-session restart must not award a star or trigger the effect.
    await evaluate(`document.querySelector(${q('.characters button:not(:disabled)')}).click()`);
    await until(`!!document.querySelector(${q('.candidate-choice input')})`);
    const candidateId = await evaluate(`document.querySelector(${q('.candidate-choice input')}).value`);
    const candidate = data.find(item => item.id === candidateId);
    const letter = await evaluate(`document.querySelector(${q('.characters button[aria-pressed=true] strong')}).textContent`);
    await evaluate(`document.querySelector(${q('.candidate-choice input')}).click()`);
    const value = mode === 'hanja' ? candidate.reading : candidate.word.split('/').find(form => form.toUpperCase().includes(letter));
    await evaluate(`(()=>{const el=document.querySelector(${q('form input')});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await evaluate(`document.querySelector(${q('form')}).requestSubmit()`);
    await until(`document.querySelector(${q('progress')}).value===1`);
    await evaluate(`document.querySelector(${q('.session-actions > button')}).click()`);
    await evaluate(`document.querySelector(${q('.restart-confirm button')}).click()`);
    await until(`document.querySelector(${q('progress')}).value===0`);
    await noEffect();
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(key)})`), '1');
  }
  console.log(`PASS ${origin}: ${fixtures ? 'Hanja/English exhausted after one answer, no celebration or star' : 'Hanja/English completion, 72 animated pieces, timing/removal, reduced motion, menu/viewport, restart, reload and records'}`);
}
const fixtureData = [
  [{ id: 'fixture-a', category: 'idiom', hanja: '甲乙', reading: '가나', meaning: 'fixture' }, { id: 'fixture-b', category: 'idiom', hanja: '乙丙', reading: '나다', meaning: 'fixture' }],
  [{ ...datasets[1][0], id: 'fixture-a', word: 'AX' }, { ...datasets[1][0], id: 'fixture-b', word: 'XY' }],
];
try {
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'Math.random=()=>0;window.confirm=()=>true;' });
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await run('http://127.0.0.1:4173');
  await run('http://127.0.0.1:4174');
  const require = createRequire(resolve('apps/web/package.json'));
  const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
  fixtureServer = await createServer({ root: resolve('apps/web'), server: { host: '127.0.0.1', port: 4176, strictPort: true }, plugins: [{
    name: 'isolated-exhaustion-fixture',
    transform(code, id) {
      if (id.replaceAll('\\', '/').endsWith('/apps/web/src/content.ts')) return `${code}\ncontent.data=${JSON.stringify(fixtureData[0])};content.loadEnglish=async()=>${JSON.stringify(fixtureData[1])};`;
    },
  }] });
  await fixtureServer.listen();
  await run('http://127.0.0.1:4176', true);
  assert.deepEqual(errors, []);
} finally {
  await fixtureServer?.close();
  await cdp('Page.close'); socket.close();
}
