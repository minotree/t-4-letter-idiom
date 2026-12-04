import type { LearningAppOptions } from '@idioms/learning-app';
import data from './data/idioms.json';
import readings from './data/hanja-readings.json';
import englishSource from '../../../data/english/source.json';
import dictionary from '../../../data/stdict/entries.json';
import dictionarySource from '../../../data/stdict/source.json';
import { storage } from './platform/storage';
import { speech } from './platform/speech';
import { androidAds } from './ads';

export const content: LearningAppOptions = {
  data, readings, englishSource, dictionary, dictionarySource, storage, speech, ads: androidAds,
  loadEnglish: () => import('./english-content').then(module => module.default),
  hanjaLicenseUrl: '/hanja-license.txt',
  // Android privacy policy is not published yet; expose no placeholder link.
};
