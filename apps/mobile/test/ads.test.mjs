import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createAdsController, hasBanner } from '../src/ads/controller.ts';

const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const valid = { status: 'OBTAINED', canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' };

test('successful consent queries log requirement/canRequestAds on startup and after privacy form', async t => {
  const logs = [];
  t.mock.method(console, 'info', value => logs.push(value));
  const { ads, driver } = fixture();
  await ads.initialize();
  driver.consent = async () => ({ ...valid, privacyOptionsRequirementStatus: 'NOT_REQUIRED', canRequestAds: false });
  await ads.privacy();
  assert.deepEqual(logs.map(line => JSON.parse(line.slice('[Android ads consent] '.length))), [
    { privacyOptionsRequirementStatus: 'REQUIRED', canRequestAds: true },
    { privacyOptionsRequirementStatus: 'NOT_REQUIRED', canRequestAds: false },
  ]);
  assert.equal(ads.getSnapshot().privacyRequired, false);
});

test('Android configuration is registered before BridgeActivity creates its bridge', async () => {
  const source = await readFile(new URL('../android/app/src/main/java/com/mnuappstudio/idiom/MainActivity.java', import.meta.url), 'utf8');
  assert.ok(source.indexOf('registerPlugin(AdsConfiguration.class)') < source.indexOf('super.onCreate(savedInstanceState)'));
});

test('configuration and UMP complete before SDK init; concurrent starts share one attempt', async () => {
  const order = [];
  const { ads } = fixture({
    configure: async () => { order.push('configuration'); },
    consent: async () => { order.push('consent-info'); return { ...valid, status: 'REQUIRED', canRequestAds: false }; },
    form: async () => { order.push('consent-form'); return valid; },
    initialize: async () => { order.push('sdk-initialize'); },
    banner: async () => { order.push('banner'); },
  });
  const first = ads.initialize();
  assert.equal(ads.initialize(), first);
  await first;
  await ads.initialize();
  assert.deepEqual(order, ['configuration', 'consent-info', 'consent-form', 'sdk-initialize', 'banner']);
});

test('failures log stage/message/code and repeated initialize never repeats native requests', async t => {
  const warnings = [];
  t.mock.method(console, 'warn', value => warnings.push(value));
  for (const stage of ['listeners', 'configuration', 'consent-info', 'consent-form', 'sdk-initialize']) {
    const calls = [];
    const error = Object.assign(new Error('native failed'), { code: 'UNIMPLEMENTED' });
    const step = async (name, result) => { calls.push(name); if (name === stage) throw error; return result; };
    const { ads } = fixture({
      on: () => step('listeners'),
      configure: () => step('configuration'),
      consent: () => step('consent-info', { ...valid, status: 'REQUIRED', canRequestAds: false }),
      form: () => step('consent-form', valid),
      initialize: () => step('sdk-initialize'),
      banner: async () => { assert.fail('No ad request after failed initialization'); },
    });
    const first = ads.initialize(); assert.equal(ads.initialize(), first); await first;
    const before = [...calls]; await ads.initialize();
    assert.deepEqual(calls, before);
    assert.equal(calls.filter(x => x === 'listeners').length, 6);
    assert.equal(ads.isBusy(), false);
    assert.match(ads.getSnapshot().notice, /광고 없이 학습/);
    assert.deepEqual(JSON.parse(warnings.at(-1).slice('[Android ads initialization] '.length)), {
      stage, message: 'native failed', code: 'UNIMPLEMENTED',
    });
  }
  assert.equal(warnings.length, 5);
});
function fixture(overrides = {}) {
  const events = new Map(), calls = [];
  const driver = {
    consent: async () => { calls.push('consent'); return valid; },
    form: async () => { calls.push('form'); return valid; },
    privacy: async () => { calls.push('privacy'); },
    initialize: async () => { calls.push('init'); },
    prepare: async () => { calls.push('prepare'); },
    show: async () => { calls.push('show'); },
    banner: async () => { calls.push('banner'); },
    removeBanner: async () => { calls.push('remove'); },
    interruptAudio: () => calls.push('interrupt'),
    on: async (event, callback) => { events.set(event, callback); },
    ...overrides,
  };
  return { ads: createAdsController(driver), events, calls, driver };
}

test('same Toss screen policy: banner only home and both books', async () => {
  assert.deepEqual(['home', 'hanja-book', 'english-book', 'hanja-quiz', 'english-quiz'].map(hasBanner), [true, true, true, false, false]);
  const { ads, events, calls } = fixture();
  await Promise.all([ads.initialize(), ads.initialize()]);
  assert.deepEqual(calls, ['consent', 'init', 'banner']);
  events.get('bannerAdSizeChanged')({ height: 60 });
  assert.equal(ads.getSnapshot().bannerHeight, 60);
  ads.setScreen('hanja-quiz'); await flush();
  assert.equal(ads.getSnapshot().bannerHeight, 0);
  assert.equal(calls.filter(x => x === 'prepare').length, 1);
  ads.setScreen('english-book'); await flush();
  assert.equal(calls.filter(x => x === 'banner').length, 2);
  events.get('bannerAdFailedToLoad')();
  assert.equal(ads.getSnapshot().bannerHeight, 0);
});

test('UMP required form precedes SDK init; duplicate startup has one request', async () => {
  let resolve;
  const { ads, calls } = fixture({ consent: async () => ({ ...valid, status: 'REQUIRED', canRequestAds: false }), form: () => new Promise(r => { resolve = r; }) });
  ads.setScreen('english-quiz');
  const pending = ads.initialize();
  ads.initialize(); await flush();
  assert.ok(!calls.includes('init') && !calls.includes('prepare'));
  resolve(valid); await pending;
  assert.deepEqual(calls, ['init', 'prepare']);
});

test('denied/unknown/error never initializes or requests ads and restart still works', async () => {
  for (const consent of [async () => ({ ...valid, canRequestAds: false }), async () => { throw Error('offline'); }]) {
    const { ads, calls } = fixture({ consent });
    ads.setScreen('hanja-quiz'); await ads.initialize();
    let next = 0; ads.start(() => next++);
    assert.equal(next, 1);
    assert.deepEqual(calls, []);
  }
});

test('unready/rejected load continues; no duplicate pending native preparations', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let resolve;
  const { ads, calls } = fixture({ prepare: () => { calls.push('prepare'); return new Promise(r => { resolve = r; }); } });
  ads.setScreen('hanja-quiz'); await ads.initialize();
  let next = 0;
  ads.start(() => next++); ads.start(() => next++);
  assert.equal(next, 2);
  assert.equal(calls.filter(x => x === 'prepare').length, 1);
  t.mock.timers.tick(8000); resolve(); await flush();
  ads.start(() => next++);
  assert.equal(next, 3, 'late native completion cannot revive timed-out ad');
  await flush();
});

test('shown ad waits for dismissal past 8s, blocks double click, preloads next', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ads, calls, events } = fixture();
  ads.setScreen('hanja-quiz'); await ads.initialize(); await flush();
  let next = 0; ads.start(() => next++); ads.start(() => next++);
  assert.equal(ads.isBusy(), true);
  assert.equal(calls.filter(x => x === 'show').length, 1);
  events.get('interstitialAdShowed')();
  t.mock.timers.tick(20000); assert.equal(next, 0);
  events.get('interstitialAdDismissed')(); events.get('interstitialAdDismissed')(); await flush();
  assert.equal(next, 1); assert.equal(ads.isBusy(), false);
  assert.equal(calls.filter(x => x === 'prepare').length, 2);
});

test('show failure or absent show callback releases learning within 8 seconds', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const show of [async () => { throw Error('failed'); }, () => new Promise(() => {})]) {
    const { ads } = fixture({ show });
    ads.setScreen('english-quiz'); await ads.initialize(); await flush();
    let next = 0; ads.start(() => next++); await flush(); t.mock.timers.tick(8000); await flush();
    assert.equal(next, 1); assert.equal(ads.isBusy(), false);
  }
});

test('screen switch invalidates stale preparation and never displays on book', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let resolve;
  const { ads, calls } = fixture({ prepare: () => new Promise(r => { resolve = r; }) });
  ads.setScreen('hanja-quiz'); await ads.initialize();
  ads.setScreen('english-book'); resolve(); await flush();
  let next = 0; ads.start(() => next++);
  assert.equal(next, 1); assert.ok(!calls.includes('show'));
});

test('native load rejection and banner failure keep learning available', async () => {
  const { ads, events, calls } = fixture({ prepare: async () => { throw Error('no fill'); } });
  ads.setScreen('english-quiz'); await ads.initialize(); await flush();
  let next = 0; ads.start(() => next++); await flush();
  assert.equal(next, 1); assert.equal(ads.isBusy(), false); assert.ok(!calls.includes('show'));
  ads.setScreen('english-book'); events.get('bannerAdFailedToLoad')();
  assert.equal(ads.getSnapshot().bannerHeight, 0);
});

test('consent form or privacy form failure blocks ads without blocking restart', async () => {
  const failed = fixture({ consent: async () => ({ ...valid, status: 'REQUIRED' }), form: async () => { throw Error('form'); } });
  await failed.ads.initialize();
  assert.equal(failed.ads.getSnapshot().privacyRequired, true);
  failed.ads.setScreen('hanja-quiz'); let next = 0; failed.ads.start(() => next++);
  assert.equal(next, 1); assert.ok(!failed.calls.includes('init'));
  const options = fixture({ privacy: async () => { throw Error('offline'); } });
  await options.ads.initialize(); await options.ads.privacy();
  options.ads.setScreen('english-quiz'); options.ads.start(() => next++);
  assert.equal(next, 2); assert.equal(options.ads.isBusy(), false);
  assert.ok(!options.calls.includes('prepare'));
});

test('privacy options suspend requests and recheck canRequestAds without SDK reinit', async () => {
  let resolve;
  const { ads, calls, driver } = fixture({ privacy: () => new Promise(r => { resolve = r; }) });
  await ads.initialize();
  const pending = ads.privacy(); ads.privacy();
  assert.equal(ads.isBusy(), true);
  driver.consent = async () => ({ ...valid, canRequestAds: false });
  resolve(); await pending;
  assert.equal(ads.isBusy(), false); assert.equal(ads.getSnapshot().bannerHeight, 0);
  assert.equal(calls.filter(x => x === 'init').length, 1);
  assert.equal(calls.filter(x => x === 'banner').length, 1);
});

test('Debug Google test IDs and Release production IDs are Android resources only', async () => {
  const read = path => readFile(new URL(path, import.meta.url), 'utf8');
  const debug = await read('../android/app/src/debug/res/values/admob.xml');
  const release = await read('../android/app/src/main/res/values/admob.xml');
  assert.ok(debug.includes('3940256099942544/6300978111') && debug.includes('3940256099942544/1033173712'));
  assert.ok(!debug.includes('8070497340255865'));
  for (const id of ['~8760873879', '/5787438209', '/6908948189']) assert.ok(release.includes('8070497340255865' + id));
  const bridge = await read('../android/app/src/main/java/com/mnuappstudio/idiom/AdsConfiguration.java');
  assert.ok(bridge.includes('ApplicationInfo.FLAG_DEBUGGABLE'));
  const app = await read('../../../packages/learning-app/src/App.tsx');
  const english = await read('../../../packages/learning-app/src/EnglishLearning.tsx');
  assert.equal((app.match(/ads.start\(restart\)/g) ?? []).length, 2);
  assert.equal((english.match(/onClick=\{restart\}/g) ?? []).length, 2);
  assert.ok(english.includes('active ? (book ?'));
});
