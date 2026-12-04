import { useEffect, useSyncExternalStore } from 'react';
import { androidAds } from './index';
import './ads.css';

export function AndroidPrivacyOptions() {
  const ads = androidAds!;
  const state = useSyncExternalStore(ads.subscribe, ads.getSnapshot);
  if (!state.privacyRequired) return null;
  return <section className="android-ad-privacy" aria-labelledby="android-ad-privacy-title">
    <h2 id="android-ad-privacy-title">광고 개인정보 설정</h2>
    <p>광고 개인정보 보호 선택을 확인하거나 변경할 수 있습니다.</p>
    <button type="button" disabled={state.busy} onClick={() => { void ads.privacy(); }}>개인정보 선택 변경</button>
  </section>;
}

export function AdsControls() {
  const ads = androidAds!;
  const state = useSyncExternalStore(ads.subscribe, ads.getSnapshot);
  useEffect(() => {
    void ads.initialize();
    const resize = () => ads.refreshBanner();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [ads]);
  useEffect(() => {
    document.documentElement.style.setProperty('--android-banner-height', `${state.bannerHeight}px`);
  }, [state.bannerHeight]);
  return <aside className="android-ad-options" aria-label="광고 상태">
    {state.notice && <p role="status">{state.notice}</p>}
  </aside>;
}
