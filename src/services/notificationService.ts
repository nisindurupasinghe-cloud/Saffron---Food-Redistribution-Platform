/**
 * Safe browser Notifications helper for Rescue Window alerts.
 * Web Push VAPID subscriptions can attach on top of this service worker foundation.
 */

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export const notificationService = {
  getStatus(): NotificationStatus {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  },

  async requestPermission(): Promise<NotificationStatus> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    try {
      return await Notification.requestPermission();
    } catch {
      return Notification.permission;
    }
  },

  async notify(title: string, body: string): Promise<boolean> {
    if (this.getStatus() !== 'granted') return false;

    try {
      // Prefer active service worker notification when available (works on mobile PWA)
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.showNotification(title, {
            body,
            icon: '/icon.jpg',
            badge: '/icon.jpg',
            tag: 'saffron-rescue',
          });
          return true;
        }
      }

      new Notification(title, { body, icon: '/icon.jpg' });
      return true;
    } catch {
      return false;
    }
  },
};
