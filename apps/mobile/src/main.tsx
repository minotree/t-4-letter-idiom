import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createLearningApp } from '@idioms/learning-app';
import '@idioms/learning-app/styles.css';
import { content } from './content';
import { androidAds } from './ads';
import { AdsControls, AndroidPrivacyOptions } from './ads/AdsControls';

const App = createLearningApp({ ...content, appInfoContent: androidAds ? <AndroidPrivacyOptions /> : undefined });
createRoot(document.getElementById('root')!).render(<StrictMode><App />{androidAds && <AdsControls />}</StrictMode>);
