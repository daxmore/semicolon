import { notificationService } from '../platform';

/**
 * High-level push notification helpers for Android (FCM + Supabase).
 */
export const pushNotifications = {
  init({ userId, onNavigate, onForeground }) {
    return notificationService.registerDevice({
      userId,
      onNotificationClick: onNavigate,
      onForegroundNotification: onForeground,
    });
  },

  cleanup() {
    return notificationService.removeListeners();
  },

  getStatus() {
    return notificationService.getPermissionStatus();
  },

  requestPermission() {
    return notificationService.requestPermission();
  },
};
