import { useCallback, useEffect, useState } from 'react';
import {
  OfflineActionType,
  QueuedOfflineAction,
  offlineQueue,
} from '../services/offlineQueue';

export function useOfflineSync(
  onFlushAction: (action: QueuedOfflineAction) => Promise<void>,
  onSyncedToast?: (count: number) => void
) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [queuedCount, setQueuedCount] = useState<number>(0);

  const refreshCount = useCallback(async () => {
    try {
      const count = await offlineQueue.count();
      setQueuedCount(count);
    } catch {
      // ignore IndexedDB read errors
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 0;
    const { synced } = await offlineQueue.flush(onFlushAction);
    await refreshCount();
    if (synced > 0) {
      onSyncedToast?.(synced);
    }
    return synced;
  }, [onFlushAction, onSyncedToast, refreshCount]);

  const queueAction = useCallback(
    async (type: OfflineActionType, payload: Record<string, unknown> = {}) => {
      await offlineQueue.enqueue(type, payload);
      await refreshCount();
    },
    [refreshCount]
  );

  useEffect(() => {
    refreshCount();

    const handleOnline = () => {
      setIsOnline(true);
      syncNow();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshCount, syncNow]);

  return {
    isOnline,
    queuedCount,
    queueAction,
    syncNow,
  };
}
