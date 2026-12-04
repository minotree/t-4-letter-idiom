import { createApp } from './App';
import { ContentContext, type LearningAppOptions } from './content';
import { useEffect, useState } from 'react';

// Call once at the composition root; keep component identity stable across renders.
export function createLearningApp(options: LearningAppOptions) {
  const App = createApp(options);
  let preparation: void | Promise<void>;
  try { preparation = options.storage.prepare?.(); }
  catch (error) { preparation = Promise.reject(error); }
  // Attach immediately, even if React mounts later; the UI still receives the failure.
  if (preparation) void preparation.catch(() => {});
  return function LearningApp() {
    const [ready, setReady] = useState(!preparation);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
      if (!preparation) return;
      let active = true;
      void preparation.then(() => { if (active) setReady(true); }, () => { if (active) setFailed(true); });
      return () => { active = false; };
    }, []);
    if (failed) return <p role="alert">저장된 학습 기록을 준비하지 못했어요. 다시 접속해 주세요.</p>;
    if (!ready) return <p role="status">학습 기록을 준비하고 있어요.</p>;
    return <ContentContext.Provider value={options}><App /></ContentContext.Provider>;
  };
}
export type { LearningAppOptions, EnglishData } from './content';
export type { RecordStorage, SpeechEngine } from './platform';
export type { LearningAds, LearningScreen } from './useLearningAds';
