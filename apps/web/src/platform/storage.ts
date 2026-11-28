import type { RecordStorage } from '@idioms/learning-app';

export const storage: RecordStorage = {
  read: key => localStorage.getItem(key),
  write: (key, value) => localStorage.setItem(key, value),
};
