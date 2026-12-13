import type { StorageAdapter } from './adapter';
import { IndexedDBAdapter } from './indexeddb';

let singletonAdapter: StorageAdapter | null = null;

/**
 * Storage abstraction entrypoint.
 * Currently backed by IndexedDB (with localStorage fallback).
 * Can later be swapped to a Firestore adapter with zero UI changes.
 */
export function getFitnessStorage(): StorageAdapter {
  if (!singletonAdapter) {
    singletonAdapter = new IndexedDBAdapter();
  }
  return singletonAdapter;
}

export { createEmptyBundle, type StorageAdapter } from './adapter';
export { exportBundleToJson, importBundleFromJson } from './exportImport';
