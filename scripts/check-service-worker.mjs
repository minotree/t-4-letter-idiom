// Exercise the actual production worker with isolated Cache/Fetch adapters.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

const source = await readFile(new URL('../apps/web/dist/sw.js', import.meta.url), 'utf8');
const root = 'https://idiom.mnuappstudio.com/';
const name = source.match(/const CACHE = '([^']+)'/)[1];
function html({ status = 200, type = 'text/html; charset=utf-8', url = root, redirected = false } = {}) {
  const response = new Response('<!doctype html><p>app</p>', { status, headers: { 'Content-Type': type } });
  Object.defineProperties(response, { url: { value: url }, redirected: { value: redirected } });
  return response;
}
function setup({ network = () => html(), failPut = false, failAssets = false } = {}) {
  const stores = new Map([['idioms-web-old', new Map([['old', html()]])]]);
  const handlers = new Map();
  const requests = [];
  const messages = [];
  const counters = { claim: 0, skip: 0 };
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async key => stores.delete(key),
    open: async key => {
      if (!stores.has(key)) stores.set(key, new Map());
      const data = stores.get(key);
      return {
        match: async key => data.get(typeof key === 'string' ? key : key.url)?.clone(),
        put: async (key, response) => {
          if (failPut) throw Error('quota');
          data.set(typeof key === 'string' ? key : key.url, response.clone());
        },
        addAll: async urls => {
          if (failAssets) throw Error('asset unavailable');
          for (const url of urls) data.set(url, new Response('asset'));
        },
      };
    },
  };
  vm.runInNewContext(source, {
    self: { registration: { scope: root }, location: { origin: new URL(root).origin },
      clients: { claim: async () => { counters.claim++; } },
      skipWaiting: () => { counters.skip++; },
      addEventListener: (name, handler) => handlers.set(name, handler) },
    caches, Response, Headers, URL,
    fetch: async request => { requests.push(typeof request === 'string' ? request : request.url); return network(request); },
  });
  return { stores, requests, counters, messages,
    lifecycle: event => {
      let promise;
      handlers.get(event)({ waitUntil: value => { promise = value; } });
      return promise;
    },
    message: data => handlers.get('message')({ data }),
    navigate: (url = root) => {
      let response;
      handlers.get('fetch')({ request: { method: 'GET', mode: 'navigate', url }, respondWith: value => { response = value; } });
      return response;
    },
  };
}

test('precache uses root; redirected HTML is reconstructed before caching and navigation', async () => {
  assert.match(name, /^idioms-web-v2-/);
  assert.doesNotMatch(source, /"index\.html"/);
  const worker = setup({ network: () => html({ redirected: true }) });
  await worker.lifecycle('install');
  assert(worker.stores.get(name).has(root));
  assert(!worker.stores.get(name).has(root + 'index.html'));
  const response = await worker.navigate(root + 'index.html');
  assert.equal(response.status, 200);
  assert.equal(response.redirected, false);
  assert.equal(response.url, '');
  assert.deepEqual(worker.requests, [root]);
  assert(worker.stores.has('idioms-web-old'));
  assert.equal(worker.counters.skip, 0);
  worker.message({ type: 'SKIP_WAITING' });
  assert.equal(worker.counters.skip, 1);
  await worker.lifecycle('activate');
  assert(!worker.stores.has('idioms-web-old'));
});

for (const options of [{ status: 404 }, { status: 201 }, { type: 'application/json' }, { url: 'https://other.example/' }, { url: root + 'login' }]) {
  test('invalid HTML cannot replace shell: ' + JSON.stringify(options), async () => {
    const worker = setup({ network: () => html(options) });
    assert.equal((await worker.navigate(root + 'unrelated')).status, 503);
    assert.equal(worker.stores.get(name).size, 0);
    await assert.rejects(worker.lifecycle('install'));
    assert(worker.stores.has('idioms-web-old'));
  });
}

test('invalid cached shell is replaced only from root', async () => {
  const worker = setup();
  worker.stores.set(name, new Map([[root, html({ type: 'application/json' })]]));
  assert.equal((await worker.navigate(root + 'nested/path')).status, 200);
  assert.deepEqual(worker.requests, [root]);
  assert.equal(worker.stores.get(name).get(root).headers.get('Content-Type'), 'text/html; charset=utf-8');
});

test('cache write failure preserves valid online response', async () => {
  const worker = setup({ failPut: true });
  assert.equal((await worker.navigate()).status, 200);
});

test('failed new installation deletes only its own new cache', async () => {
  const worker = setup({ failAssets: true });
  await assert.rejects(worker.lifecycle('install'));
  assert.deepEqual([...worker.stores.keys()], ['idioms-web-old']);
  assert.equal(worker.counters.claim, 0);
  const existing = setup({ failAssets: true });
  existing.stores.set(name, new Map([[root, html()]]));
  await assert.rejects(existing.lifecycle('install'));
  assert(existing.stores.get(name).has(root));
});

test('installed shell works offline; empty offline cache returns one finite 503', async () => {
  let offline = false;
  const worker = setup({ network: () => { if (offline) throw Error('offline'); return html(); } });
  await worker.lifecycle('install');
  offline = true;
  assert.equal((await worker.navigate()).status, 200);
  worker.stores.delete(name);
  assert.equal((await worker.navigate()).status, 503);
  assert.equal(worker.requests.length, 2);
  offline = false;
  assert.equal((await worker.navigate(root + 'nested')).status, 200);
  offline = true;
  assert.equal((await worker.navigate()).status, 200);
});
