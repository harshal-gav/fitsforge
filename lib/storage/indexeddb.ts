import type { UserFitnessBundle } from '@/types';
import { createEmptyBundle, type StorageAdapter } from './adapter';
import { LocalStorageAdapter } from './localstorage';

const DB_NAME = 'fitsforge_local_db';
const DB_VERSION = 1;
const STORE_NAME = 'user_bundles';

interface StoredRecord {
  uid: string;
  bundle: UserFitnessBundle;
}

export class IndexedDBAdapter implements StorageAdapter {
  private fallback = new LocalStorageAdapter();

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'uid' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
    });
  }

  async getBundle(uid: string): Promise<UserFitnessBundle> {
    try {
      const db = await this.openDb();
      return await new Promise<UserFitnessBundle>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(uid);
        req.onsuccess = () => {
          const record = req.result as StoredRecord | undefined;
          if (!record?.bundle) {
            resolve(createEmptyBundle());
            return;
          }
          resolve({
            ...createEmptyBundle(),
            ...record.bundle,
            version: 1,
          });
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return this.fallback.getBundle(uid);
    }
  }

  async saveBundle(uid: string, bundle: UserFitnessBundle): Promise<void> {
    const updated: UserFitnessBundle = {
      ...bundle,
      version: 1,
      exportedAt: new Date().toISOString(),
    };
    try {
      const db = await this.openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put({ uid, bundle: updated } satisfies StoredRecord);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      // Mirror lightweight copy to localStorage when size allows for resilience
      try {
        await this.fallback.saveBundle(uid, updated);
      } catch {
        // Ignore quota errors on large local photo mirrors
      }
    } catch {
      await this.fallback.saveBundle(uid, updated);
    }
  }

  async clearBundle(uid: string): Promise<void> {
    try {
      const db = await this.openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.delete(uid);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore IDB clear failure, clear fallback below
    }
    await this.fallback.clearBundle(uid);
  }
}
