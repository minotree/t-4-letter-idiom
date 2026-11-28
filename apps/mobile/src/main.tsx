import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createLearningApp } from '@idioms/learning-app';
import '@idioms/learning-app/styles.css';
import { content } from './content';

const App = createLearningApp(content);
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
