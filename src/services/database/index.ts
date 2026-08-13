import { initDatabase } from './taskRepository';

let ready: Promise<void> | null = null;

export function ensureDatabase() {
  if (!ready) {
    ready = initDatabase();
  }
  return ready;
}

export * from './taskRepository';
