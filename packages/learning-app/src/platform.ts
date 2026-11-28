export interface RecordStorage {
  // Future asynchronous adapters must prepare their snapshot before mounting the app.
  prepare?(): void | Promise<void>;
  read(key: string): string | null;
  write(key: string, value: string): void | Promise<void>;
}
export interface SpeechEngine {
  supported(): boolean;
  create(text: string, rate: number): {
    onstart: (() => void) | null;
    onend: (() => void) | null;
    onerror: (() => void) | null;
    start(): void;
    stop(): void;
  };
}

// Parsing failures also block writes, so an empty fallback cannot erase unread data.
export function createRecordAccess(storage: RecordStorage) {
  const blocked = new Set<string>();
  const pending = new Map<string, Promise<void>>();
  return {
    read(key: string) {
      try { return storage.read(key); }
      catch (error) { blocked.add(key); throw error; }
    },
    block(key: string) { blocked.add(key); },
    write(key: string, value: string, failed: () => void) {
      if (blocked.has(key)) throw new Error('Record was not read successfully');
      const previous = pending.get(key);
      const result = previous ? previous.then(() => storage.write(key, value)) : storage.write(key, value);
      if (result) {
        const task = Promise.resolve(result).catch(failed);
        pending.set(key, task);
        void task.then(() => { if (pending.get(key) === task) pending.delete(key); });
      }
    },
  };
}
export type RecordAccess = ReturnType<typeof createRecordAccess>;
