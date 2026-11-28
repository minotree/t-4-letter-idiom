// Local Pages-like /index.html redirect using the real production worker and Chromium.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const directory = resolve('apps/web/dist');
let redirects = 0;
const originalWorker = await readFile(resolve(directory, 'sw.js'), 'utf8');
let workerSource = originalWorker;
let failShell = false;
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname === '/index.html') {
    redirects++;
    response.writeHead(302, { Location: '/' }).end();
    return;
  }
  if (pathname === '/sw.js') {
    response.writeHead(200, { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-store' }).end(workerSource);
    return;
  }
  if (pathname === '/' && failShell) { response.writeHead(503).end('temporarily unavailable'); return; }
  const path = resolve(directory, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!path.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
  const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  try {
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'text/plain', 'Cache-Control': 'no-store' }).end(body);
  } catch {
    response.writeHead(200, { 'Content-Type': 'text/html' }).end(await readFile(resolve(directory, 'index.html')));
  }
});
await new Promise(resolve => server.listen(4175, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:4175';
let socket;
let target;
const pending = new Map();
try {
  target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    const task = pending.get(message.id);
    if (task) { pending.delete(message.id); message.error ? task.reject(message.error) : task.resolve(message.result); }
  };
  function cdp(method, params = {}) {
    return new Promise((resolve, reject) => {
      const sequence = ++id;
      const timer = setTimeout(() => reject(Error('CDP timeout: ' + method)), 15000);
      pending.set(sequence, { resolve: value => { clearTimeout(timer); resolve(value); }, reject });
      socket.send(JSON.stringify({ id: sequence, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await cdp('Runtime.evaluate', { expression: `(async () => (${expression}))()`, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }
  async function until(expression) {
    for (let i = 0; i < 150; i++) {
      if (await evaluate(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw Error('Condition failed: ' + expression);
  }
  await cdp('Page.enable');
  await cdp('Network.enable');
  await cdp('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
  await cdp('Page.navigate', { url: origin + '/' });
  await until('!!navigator.serviceWorker.controller && !!document.querySelector(".home-screen")');
  assert.equal(redirects, 0, 'precache must not request /index.html');
  // Seed a real followed redirect response, retaining browser response metadata.
  assert.equal(await evaluate(`(async () => {
    const response = await fetch('/index.html');
    if (!response.redirected || response.url !== location.origin + '/') return false;
    const key = (await caches.keys()).find(key => key.startsWith('idioms-web-v2-'));
    await (await caches.open(key)).put(location.origin + '/', response);
    return true;
  })()`), true);
  await cdp('Page.navigate', { url: origin + '/nested/path#english' });
  await until('!!document.querySelector(".english-learning")');
  assert.equal(await evaluate('location.pathname'), '/nested/path');
  await cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await cdp('Page.reload');
  await until('!!document.querySelector(".english-learning")');
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const storage = {
    'idioms:web:history:v1': '["家家戶戶"]',
    'idioms:web:favorites:v1': '["家家戶戶"]',
    'idioms:web:completed:v1': '["家家戶戶"]',
    'idioms:web:mistakes:v2': '["家給人足"]',
    'idioms:web:hanja:completed-sessions:v1': '12',
    'idioms:web:english:v1': JSON.stringify({ history: ['english:you'], favorites: ['english:you'], completed: ['english:that'], mistakes: ['english:the'] }),
    'idioms:web:english:completed-sessions:v1': '8',
  };
  await evaluate(`Object.entries(${JSON.stringify(storage)}).forEach(([key, value]) => localStorage.setItem(key, value))`);
  const oldCache = await evaluate(`(await caches.keys()).find(key => key.startsWith('idioms-web-v2-'))`);
  failShell = true;
  workerSource = originalWorker.replace(oldCache, 'idioms-web-v2-failed-browser-check');
  await evaluate(`(await navigator.serviceWorker.getRegistration()).update()`);
  await until(`!!document.querySelector('[role="alert"]') && !(await navigator.serviceWorker.getRegistration()).installing`);
  assert.equal(await evaluate(`(await caches.keys()).includes(${JSON.stringify(oldCache)}) && !(await caches.keys()).includes('idioms-web-v2-failed-browser-check')`), true);
  failShell = false;
  workerSource = originalWorker.replace(oldCache, 'idioms-web-v2-approved-browser-check');
  await evaluate(`(await navigator.serviceWorker.getRegistration()).update()`);
  await until(`Array.from(document.querySelectorAll('.notice button')).some(button => button.textContent === '지금 업데이트')`);
  assert.equal(await evaluate('location.pathname'), '/nested/path');
  assert.equal(await evaluate(`(await caches.keys()).includes(${JSON.stringify(oldCache)})`), true);
  await evaluate(`Array.from(document.querySelectorAll('.notice button')).find(button => button.textContent === '지금 업데이트').click()`);
  await until(`!!document.querySelector('.english-learning') && !(await caches.keys()).includes(${JSON.stringify(oldCache)})`);
  assert.deepEqual(await evaluate('Object.fromEntries(Object.entries(localStorage))'), storage);
  console.log('PASS: root precache, real 302 response reconstruction, nested hash route navigation and offline reload');
  console.log('PASS: failed installation warning and old cache retained; approved update preserves Hanja/English records');
} finally {
  socket?.close();
  if (target) await fetch('http://127.0.0.1:9223/json/close/' + target.id).catch(() => {});
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
