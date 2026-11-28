import type { LearningAppOptions } from '@idioms/learning-app';
import data from './data/idioms.json';
import readings from './data/hanja-readings.json';
import englishSource from '../../../data/english/source.json';
import dictionary from '../../../data/stdict/entries.json';
import dictionarySource from '../../../data/stdict/source.json';
import { applyUpdate } from './register-pwa';

export const content: LearningAppOptions = {
  data, readings, englishSource, dictionary, dictionarySource,
  loadEnglish: () => import('./english-content').then(module => module.default),
  hanjaLicenseUrl: `${import.meta.env.BASE_URL}hanja-license.txt`,
  applyUpdate,
};
