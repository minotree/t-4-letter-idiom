// Dedicated CDP 9223, production previews web4173/mobile4174/toss5175.
// Mock media transport checks UI wiring; it does not certify speaker output.
import assert from 'node:assert/strict';
import { audioFixture } from './audio-browser-fixture.mjs';
for (const [platform, port] of [['web', 4173], ['mobile', 4174], ['toss', 5175]]) {
  const target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(resolve => { socket.onopen = resolve; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    const task = pending.get(message.id);
    if (task) { pending.delete(message.id); message.error ? task.reject(message.error) : task.resolve(message.result); }
  };
  const cdp = (method, params = {}) => new Promise((resolve, reject) => {
    const sequence = ++id;
    const timer = setTimeout(() => reject(new Error(method)), 15000);
    pending.set(sequence, { resolve: value => { clearTimeout(timer); resolve(value); }, reject });
    socket.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async expression => {
    const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const until = async expression => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    assert.fail(`${expression}: ${JSON.stringify(await evaluate('({error:document.querySelector(".speech-error")?.textContent,calls:window.__speechCalls,body:document.body.textContent.slice(-100)})'))}`);
  };
  try {
    await cdp('Page.enable');
    await cdp('Network.enable');
    await cdp('Network.setBypassServiceWorker', { bypass: true });
    await cdp('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp('Page.bringToFront');
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: audioFixture });
    await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 740, deviceScaleFactor: 1, mobile: true });
    await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/#english` });
    if (platform === 'toss') {
      await until(`!!document.querySelector('.bottom-nav button:last-child')`);
      await evaluate(`document.querySelector('.bottom-nav button:last-child').click()`);
    }
    await until(`!!document.querySelector('.word-speech')`);
    assert.equal(await evaluate(`document.querySelectorAll('.word-speech').length`), 1);
    assert.equal(await evaluate(`document.querySelector('.word-speech').getAttribute('aria-label')`), '단어 듣기');
    assert.equal(await evaluate(`document.querySelector('.english-word-heading').querySelectorAll('button').length`), 1);
    assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), true);
    await evaluate(`document.querySelector('.word-speech').click()`);
    await until(`window.__speechCalls.length === 1`);
    assert.equal(await evaluate(`window.__speechCalls[0].rate`), 1);
    // A second click replaces playback, with no separate word stop or slow control.
    await evaluate(`document.querySelector('.word-speech').click()`);
    await until(`window.__speechCalls.length === 2`);
    assert.equal(await evaluate(`document.querySelector('.english-word-heading').querySelectorAll('button').length`), 1);
    const slowLabel = platform === 'toss' ? '예문 느리게 듣기' : '단어와 예문 느리게 듣기';
    await evaluate(`document.querySelector('button[aria-label="${slowLabel}"]').click()`);
    await until(`window.__speechCalls.at(-1)?.rate === 0.75`);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('.card-speech button')).some(b=>b.textContent==='정지')`), true);
    await evaluate(`Array.from(document.querySelectorAll('.card-speech button')).find(b=>b.textContent==='정지').click()`);
    await evaluate(`document.querySelector('.word-speech').click()`);
    await until(`window.__speechCalls.at(-1)?.rate === 1`);
    const before = await evaluate('window.__speechCancels');
    await evaluate(`window.dispatchEvent(new Event('idioms-audio-interrupt'))`);
    await until(`window.__speechCancels > ${before}`);
    const calls = await evaluate('window.__speechCalls.length');
    await evaluate(`document.querySelector('.word-speech').click()`);
    await until(`window.__speechCalls.length > ${calls}`);
    const leaving = await evaluate('window.__speechCancels');
    if (platform === 'toss') await evaluate(`document.querySelector('.bottom-nav button:first-child').click()`);
    else await evaluate(`location.hash='home'`);
    await until(`window.__speechCancels > ${leaving}`);
    console.log(`PASS ${platform}: one word button, normal playback/replacement, unchanged slow/stop, interrupt/navigation cancellation, 320px layout`);
  } finally {
    await cdp('Page.close');
    socket.close();
  }
}

