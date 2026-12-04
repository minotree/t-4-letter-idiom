import type { LearningScreen } from '@idioms/learning-app';

export interface ConsentInfo { status: string; canRequestAds: boolean; privacyOptionsRequirementStatus: string }
export interface AdConfig { testing: boolean; banner: string; interstitial: string; testDevices: string[] }
export interface AdsDriver {
  configure?(): Promise<void>;
  consent(): Promise<ConsentInfo>;
  form(): Promise<ConsentInfo>;
  privacy(): Promise<void>;
  initialize(): Promise<void>;
  prepare(): Promise<unknown>;
  show(): Promise<void>;
  banner(): Promise<void>;
  removeBanner(): Promise<void>;
  interruptAudio(): void;
  on(event: string, listener: (value?: { height: number }) => void): Promise<unknown>;
}
const isQuiz = (screen: LearningScreen) => screen.endsWith('-quiz');
export const hasBanner = (screen: LearningScreen) => !isQuiz(screen);

export function createAdsController(driver: AdsDriver) {
  let screen: LearningScreen = 'home';
  let allowed = false, initialized = false, ready = false, showing = false;
  let loading = false, generation = 0, bannerGeneration = 0;
  let bannerWanted = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let finishShow: (() => void) | undefined;
  let started: Promise<void> | undefined;
  let initializedTask: Promise<void> | undefined;
  let consentPending = false;
  let consentRequest: Promise<ConsentInfo> | undefined;
  let consentForm: Promise<ConsentInfo> | undefined;
  const registrations = new Map<string, Promise<unknown>>();
  let privacyTask: Promise<void> | undefined;
  let state = { busy: false, privacyRequired: false, bannerHeight: 0, notice: '' };
  const listeners = new Set<() => void>();
  const update = (patch: Partial<typeof state>) => { state = { ...state, ...patch }; listeners.forEach(fn => fn()); };
  const clear = () => { clearTimeout(timer); timer = undefined; };
  const safeRemove = () => { void driver.removeBanner().catch(() => update({ notice: '광고를 닫지 못했어요. 잠시 후 다시 시도해 주세요.' })); };
  const hideBanner = () => {
    const hadBanner = bannerWanted;
    bannerWanted = false; bannerGeneration++; update({ bannerHeight: 0 });
    if (hadBanner) safeRemove();
  };
  function load() {
    if (!allowed || !initialized || !isQuiz(screen) || showing || loading || ready) return;
    loading = true;
    const current = ++generation;
    clear();
    let expired = false;
    timer = setTimeout(() => {
      expired = true; ready = false;
      update({ notice: '광고를 준비하지 못했어요. 학습은 계속할 수 있어요.' });
    }, 8000);
    void driver.prepare().then(() => {
      if (!expired && current === generation && allowed && isQuiz(screen)) ready = true;
    }, () => {
      if (current === generation) update({ notice: '광고를 준비하지 못했어요. 학습은 계속할 수 있어요.' });
    }).finally(() => {
      loading = false;
      if (current === generation) clear();
      // Ignore stale native completions; prepare the currently active quiz next.
      if (current !== generation) load();
    });
  }
  function banner() {
    if (!allowed || !initialized || !hasBanner(screen) || bannerWanted || privacyTask) return;
    bannerWanted = true;
    const current = ++bannerGeneration;
    void driver.banner().catch(() => {
      if (current === bannerGeneration) {
        hideBanner();
        update({ notice: '광고를 불러오지 못했어요. 학습은 계속할 수 있어요.' });
      }
    });
  }
  function sync() { if (isQuiz(screen)) load(); else banner(); }
  async function readConsentInfo() {
    consentRequest ??= Promise.resolve()
      .then(() => driver.consent())
      .finally(() => { consentRequest = undefined; });
    const info = await consentRequest;
    console.info('[Android ads consent] ' + JSON.stringify({
      status: info.status,
      privacyOptionsRequirementStatus: info.privacyOptionsRequirementStatus,
      canRequestAds: info.canRequestAds,
    }));
    return info;
  }
  async function readConsentForm() {
    consentForm ??= Promise.resolve()
      .then(() => driver.form())
      .finally(() => { consentForm = undefined; });
    return consentForm;
  }
  async function register(name: string, install: () => Promise<unknown>) {
    let registration = registrations.get(name);
    if (!registration) {
      registration = Promise.resolve()
        .then(install)
        .catch(error => {
          registrations.delete(name);
          throw error;
        });
      registrations.set(name, registration);
    }
    await registration;
  }
  async function accept(info: ConsentInfo, markStage?: (stage: string) => void) {
    update({ privacyRequired: info.privacyOptionsRequirementStatus === 'REQUIRED' });
    allowed = info.canRequestAds === true;
    if (!allowed) return;
    if (!initialized) {
      markStage?.('sdk-initialize');
      initializedTask ??= Promise.resolve()
        .then(() => driver.initialize())
        .then(() => { initialized = true; })
        .catch(error => {
          initialized = false;
          initializedTask = undefined;
          throw error;
        });
      await initializedTask;
    }
    markStage?.('ads-request');
    sync();
  }
  const api = {
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot: () => state,
    isBusy: () => state.busy,
    setScreen(next: LearningScreen) {
      if (screen === next) return;
      const old = screen;
      screen = next;
      if (isQuiz(old) || isQuiz(next)) { generation++; ready = false; clear(); }
      if (hasBanner(old)) hideBanner();
      sync();
    },
    initialize() {
      let stage = 'listeners';
      const markStage = (value: string) => { stage = value; };
      if (started) return started;
      started = Promise.resolve().then(async () => {
        consentPending = true;
        update({ busy: true });
        try {
          await Promise.all([
            register('interstitialAdShowed', () => driver.on('interstitialAdShowed', () => { if (showing) clear(); })),
            register('interstitialAdImpression', () => driver.on('interstitialAdImpression', () => { if (showing) clear(); })),
            register('interstitialAdDismissed', () => driver.on('interstitialAdDismissed', () => finishShow?.())),
            register('interstitialAdFailedToShow', () => driver.on('interstitialAdFailedToShow', () => finishShow?.())),
            register('bannerAdSizeChanged', () => driver.on('bannerAdSizeChanged', value => {
              if (allowed && bannerWanted && hasBanner(screen)) update({ bannerHeight: Math.max(0, value?.height ?? 0) });
            })),
            register('bannerAdFailedToLoad', () => driver.on('bannerAdFailedToLoad', () => { hideBanner(); })),
          ]);
          markStage('configuration');
          await driver.configure?.();
          markStage('consent-info');
          let info = await readConsentInfo();
          update({ privacyRequired: info.privacyOptionsRequirementStatus === 'REQUIRED' });
          if (info.status === 'REQUIRED') {
            markStage('consent-form');
            info = await readConsentForm();
          }
          await accept(info, markStage);
        } catch (error: unknown) {
          const detail = error !== null && typeof error === 'object' ? error as { message?: unknown; code?: unknown } : undefined;
          console.warn('[Android ads initialization] ' + JSON.stringify({
            stage,
            message: typeof detail?.message === 'string' ? detail.message : typeof error === 'string' ? error : 'Unknown initialization error',
            code: typeof detail?.code === 'string' || typeof detail?.code === 'number' ? detail.code : null,
          }));
          allowed = false;
          update({ notice: '광고 동의 정보를 확인하지 못했어요. 광고 없이 학습할 수 있어요.' });
        } finally {
          consentPending = false;
          update({ busy: false });
        }
      }).finally(() => { started = undefined; });
      return started;
    },
    start(next: () => void) {
      if (showing || state.busy) return;
      if (!allowed || !isQuiz(screen) || !ready) { next(); load(); return; }
      clear(); ready = false; showing = true;
      driver.interruptAudio();
      update({ busy: true });
      const startedOn = screen;
      let settled = false;
      finishShow = () => {
        if (settled) return;
        settled = true; showing = false; finishShow = undefined; clear();
        update({ busy: false });
        if (screen === startedOn) next();
        load();
      };
      // Like Toss: limit the wait for show, never interrupt an already visible ad.
      timer = setTimeout(() => finishShow?.(), 8000);
      const complete = finishShow;
      void driver.show().catch(() => complete?.());
    },
    privacy() {
      if (privacyTask || state.busy || consentPending) return privacyTask;
      allowed = false; ready = false; generation++; clear(); hideBanner();
      update({ busy: true, notice: '' });
      driver.interruptAudio();
      privacyTask = (async () => {
        await driver.privacy();
        await accept(await readConsentInfo());
      })().catch(() => {
        allowed = false;
        update({ notice: '광고 개인정보 설정을 열지 못했어요. 광고 없이 학습할 수 있어요.' });
      }).finally(() => { privacyTask = undefined; update({ busy: false }); sync(); });
      return privacyTask;
    },
    refreshBanner() { if (hasBanner(screen)) { hideBanner(); banner(); } },
  };
  return api;
}
