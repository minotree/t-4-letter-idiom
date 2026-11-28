import { createApp } from './App';
import { ContentContext, type LearningAppOptions } from './content';

// Call once at the composition root; keep component identity stable across renders.
export function createLearningApp(options: LearningAppOptions) {
  const App = createApp(options);
  return function LearningApp() {
    return <ContentContext.Provider value={options}><App /></ContentContext.Provider>;
  };
}
export type { LearningAppOptions, EnglishData } from './content';
