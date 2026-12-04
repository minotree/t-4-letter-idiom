import { useEffect, useSyncExternalStore } from 'react';
import { useContent } from './content';

export type LearningScreen = 'home' | 'hanja-quiz' | 'hanja-book' | 'english-quiz' | 'english-book';
export interface LearningAds {
  setScreen(screen: LearningScreen): void;
  start(next: () => void): void;
  subscribe(listener: () => void): () => void;
  isBusy(): boolean;
}
const subscribe = () => () => {};
const idle = () => false;

// No adapter means no ad requests, extra controls, or changed restart behavior.
export function useLearningAds(screen?: LearningScreen) {
  const { ads } = useContent();
  const busy = useSyncExternalStore(ads?.subscribe ?? subscribe, ads?.isBusy ?? idle);
  useEffect(() => { if (screen) ads?.setScreen(screen); }, [ads, screen]);
  return { busy, enabled: !!ads, start: (next: () => void) => ads ? ads.start(next) : next() };
}
