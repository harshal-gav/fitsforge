import type { StorageAdapter } from './adapter';
import { FirestoreStorageAdapter } from './firestore';

let singletonAdapter: StorageAdapter | null = null;

/**
 * Storage abstraction entrypoint backed by Cloud Firestore so all user
 * fitness, nutrition, and progress data syncs across devices automatically.
 */
export function getFitnessStorage(): StorageAdapter {
  if (!singletonAdapter) {
    singletonAdapter = new FirestoreStorageAdapter();
  }
  return singletonAdapter;
}

export {
  createEmptyBundle,
  type EnsureUserDocInput,
  type NutritionSlice,
  type StorageAdapter,
} from './adapter';
export { exportBundleToJson, importBundleFromJson } from './exportImport';
export { purgeLegacyLocalFitnessData, stripUndefinedDeep } from './firestore';
