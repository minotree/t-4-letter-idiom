import type { RecordStorage } from '@idioms/learning-app';

const androidKey = (key: string) => key.replace(/^idioms:web:/, 'idioms:android:');
// Temporary WebView storage. Native persistence belongs to phase F.
export const storage: RecordStorage = {
  read: key => localStorage.getItem(androidKey(key)),
  write: (key, value) => localStorage.setItem(androidKey(key), value),
};
