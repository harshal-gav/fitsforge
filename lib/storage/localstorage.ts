import type { UserFitnessBundle } from '@/types';
import { createEmptyBundle, type StorageAdapter } from './adapter';

const STORAGE_PREFIX = 'fitsforge_bundle_v1_';

export class LocalStorageAdapter implements StorageAdapter {
  async getBundle(uid: string): Promise<UserFitnessBundle> {
    if (typeof window === 'undefined') {
      return createEmptyBundle();
    }
    try {
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${uid}`);
      if (!raw) {
        return createEmptyBundle();
      }
      const parsed = JSON.parse(raw) as Partial<UserFitnessBundle>;
      return {
        ...createEmptyBundle(),
        ...parsed,
        version: 1,
      };
    } catch {
      return createEmptyBundle();
    }
  }

  async saveBundle(uid: string, bundle: UserFitnessBundle): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${uid}`,
      JSON.stringify({
        ...bundle,
        exportedAt: new Date().toISOString(),
      }),
    );
  }

  async clearBundle(uid: string): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.removeItem(`${STORAGE_PREFIX}${uid}`);
  }
}
