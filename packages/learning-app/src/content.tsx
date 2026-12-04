import { createContext, useContext, type ReactNode } from 'react';
import type { Idiom, EnglishWord } from '@idioms/shared';
import type { RecordStorage, SpeechEngine } from './platform';
import type { LearningAds } from './useLearningAds';

export type DictionaryEntry = {
  targetCode: string; word: string; hanja: string; pronunciations: string[];
  senses: { code: string; pos: string; definition: string; relations: { word: string; type: string }[] }[];
};
export type EnglishData = (Omit<EnglishWord, 'category'> & { category: string })[];
export interface LearningAppOptions {
  data: (Omit<Idiom, 'category'> & { category: string })[];
  englishSource: { rows: number };
  loadEnglish(): Promise<EnglishData>;
  readings: Record<string, { hun: string; eum: string }[]>;
  dictionary: Record<string, DictionaryEntry>;
  dictionarySource: { author: string; title: string; exportDate: string; license: string; licenseUrl: string; url: string };
  hanjaLicenseUrl: string;
  privacyPolicyUrl?: string;
  appInfoContent?: ReactNode;
  storage: RecordStorage;
  speech: SpeechEngine;
  ads?: LearningAds;
  applyUpdate?(worker: ServiceWorker): void;
}
export const ContentContext = createContext<LearningAppOptions | null>(null);
export function useContent() {
  const content = useContext(ContentContext);
  if (!content) throw new Error('Learning app content is missing');
  return content;
}
