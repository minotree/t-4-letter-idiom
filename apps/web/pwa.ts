import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

export function offlineApp(): Plugin {
  return {
    name: 'idioms-offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const publicFiles = ['manifest.webmanifest', 'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
      const files = [...Object.keys(bundle).map(file => file === 'index.html' ? './' : file), ...publicFiles];
      const hash = createHash('sha256').update(JSON.stringify(bundle));
      // Include worker implementation changes, even when application assets are identical.
      hash.update(readFileSync(new URL('./pwa.ts', import.meta.url)));
      for (const file of publicFiles) hash.update(readFileSync(new URL(`public/${file}`, import.meta.url)));
      const version = hash.digest('hex').slice(0, 16);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `
const CACHE = 'idioms-web-v2-${version}';
const FILES = ${JSON.stringify(files)};
const urls = FILES.map(file => new URL(file, self.registration.scope).href);
const SHELL = new URL('./', self.registration.scope).href;
function validHtml(response, cached = false) {
  return response.status === 200 && response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() === 'text/html'
    && (response.url === SHELL || (cached && !response.url))
    && response.type !== 'opaque' && response.type !== 'opaqueredirect';
}
function cleanHtml(response) {
  const headers = new Headers(response.headers);
  // Fetch exposes decoded bodies; do not describe them as compressed again.
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  return new Response(response.body, { status: 200, headers });
}
async function shellResponse() {
  let cache;
  try {
    cache = await caches.open(CACHE);
    const cached = await cache.match(SHELL);
    if (cached && validHtml(cached, true)) return cleanHtml(cached);
  } catch { /* A storage failure must not prevent online use. */ }
  try {
    const response = await fetch(SHELL, { cache: 'no-cache', redirect: 'follow' });
    if (!validHtml(response)) throw new Error('Invalid app shell');
    const html = cleanHtml(response);
    try { if (cache) await cache.put(SHELL, html.clone()); } catch { /* Online response remains usable. */ }
    return html;
  } catch {
    return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><title>연결 확인</title><p>오프라인 학습 준비가 되어 있지 않습니다. 인터넷 연결 후 다시 접속해 주세요.</p></html>', {
      status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
}
async function cachedOrFetch(request, key) {
  let cache;
  try {
    cache = await caches.open(CACHE);
    const cached = await cache.match(key);
    if (cached) return cached;
  } catch { /* Fall back to the network. */ }
  const response = await fetch(request);
  try { if (cache && response.ok && response.type !== 'opaque') await cache.put(key, response.clone()); } catch { /* Preserve the network response. */ }
  return response;
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const existed = (await caches.keys()).includes(CACHE);
  try {
    const response = await fetch(SHELL, { cache: 'no-cache', redirect: 'follow' });
    if (!validHtml(response)) throw new Error('Invalid app shell');
    const cache = await caches.open(CACHE);
    await cache.addAll(urls.filter(url => url !== SHELL));
    await cache.put(SHELL, cleanHtml(response));
  } catch (error) {
    // Never remove an existing cache, especially one used by an active worker.
    if (!existed) await caches.delete(CACHE);
    throw error;
  }
})()));
self.addEventListener('message', event => { if (event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('idioms-web-') && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(shellResponse());
  } else if (event.request.url === SHELL) {
    event.respondWith(shellResponse());
  } else if (urls.includes(event.request.url)) {
    event.respondWith(cachedOrFetch(event.request, event.request));
  }
});
` });
    },
  };
}
