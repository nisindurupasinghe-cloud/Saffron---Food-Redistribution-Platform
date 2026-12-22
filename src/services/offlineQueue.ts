/**
 * Lightweight native IndexedDB offline action queue (zero external dependencies).
 * Safely degrades to in-memory storage if IndexedDB is unavailable.
 */

export type OfflineActionType =
  | 'reserve_meal'
  | 'send_thank_you'
  | 'report_issue'
  | 'release_rescue';

export interface QueuedOfflineAction {
  id?: number;
  type: OfflineActionType;
  payload: Record<string, unknown>;
  createdAt: string;
}

const DB_NAME = 'saffron_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'action_queue';

let memoryFallback: QueuedOfflineAction[] = [];
let memoryIdCounter = 1;

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const offlineQueue = {
  async enqueue(
    type: OfflineActionType,
    payload: Record<string, unknown> = {}
  ): Promise<QueuedOfflineAction> {
    const entry: QueuedOfflineAction = {
      type,
      payload,
      createdAt: new Date().toISOString(),
    };

    if (!hasIndexedDb()) {
      const saved = { ...entry, id: memoryIdCounter++ };
      memoryFallback.push(saved);
      return saved;
    }

    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).add(entry);
      req.onsuccess = () => resolve({ ...entry, id: Number(req.result) });
      req.onerror = () => reject(req.error);
    });
  },

  async list(): Promise<QueuedOfflineAction[]> {
    if (!hasIndexedDb()) {
      return [...memoryFallback];
    }

    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result ?? []) as QueuedOfflineAction[]);
      req.onerror = () => reject(req.error);
    });
  },

  async remove(id: number): Promise<void> {
    if (!hasIndexedDb()) {
      memoryFallback = memoryFallback.filter((item) => item.id !== id);
      return;
    }

    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },

  async count(): Promise<number> {
    const items = await this.list();
    return items.length;
  },

  async flush(
    handler: (action: QueuedOfflineAction) => Promise<void>
  ): Promise<{ synced: number; failed: number }> {
    const items = await this.list();
    let synced = 0;
    let failed = 0;

    for (const item of items) {
      try {
        await handler(item);
        if (item.id !== undefined) {
          await this.remove(item.id);
        }
        synced += 1;
      } catch {
        failed += 1;
      }
    }

    return { synced, failed };
  },
};
