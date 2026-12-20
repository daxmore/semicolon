import { PushNotifications } from '@capacitor/push-notifications';
import { isAndroid } from '../platformDetection';
import { axiosClient } from '../../lib/axiosClient';

let registeredListeners = [];

/**
 * Android FCM Push Notification service integrated with Supabase device_tokens table.
 * Gracefully no-ops on Web so Cloudflare Pages stays unaffected.
 */
export const notificationService = {
  async getPermissionStatus() {
    if (!isAndroid()) {
      return typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    }
    const status = await PushNotifications.checkPermissions();
    return status.receive; // 'prompt' | 'granted' | 'denied'
  },

  async requestPermission() {
    if (!isAndroid()) {
      if (typeof Notification === 'undefined') return 'unsupported';
      return Notification.requestPermission();
    }
    const result = await PushNotifications.requestPermissions();
    return result.receive;
  },

  async registerDevice({ userId, onNotificationClick, onForegroundNotification } = {}) {
    if (!isAndroid()) return { registered: false, reason: 'not-android' };

    const perm = await this.requestPermission();
    if (perm !== 'granted') {
      return { registered: false, reason: 'permission-denied' };
    }

    await this.removeListeners();

    const regListener = await PushNotifications.addListener('registration', async (token) => {
      if (!userId || !token?.value) return;
      try {
        await axiosClient.post(
          '/rest/v1/device_tokens',
          {
            user_id: userId,
            token: token.value,
            platform: 'android',
            updated_at: new Date().toISOString(),
          },
          { headers: { Prefer: 'resolution=merge-duplicates' } }
        );
      } catch (err) {
        console.warn('Could not persist FCM token to Supabase:', err.message);
      }
    });

    const errListener = await PushNotifications.addListener('registrationError', (error) => {
      console.error('FCM registration error:', error);
    });

    const recvListener = await PushNotifications.addListener(
      'pushNotificationReceived',
      (notification) => {
        if (onForegroundNotification) onForegroundNotification(notification);
      }
    );

    const actionListener = await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action) => {
        const target = notificationService.handleNotificationClick(action?.notification);
        if (onNotificationClick && target) {
          onNotificationClick(target);
        }
      }
    );

    registeredListeners = [regListener, errListener, recvListener, actionListener];

    await PushNotifications.register();
    return { registered: true };
  },

  handleNotificationClick(notification) {
    const data = notification?.data || {};
    if (typeof data.link === 'string' && data.link.startsWith('/')) {
      return data.link;
    }
    if (data.post_id) return `/community/post/${data.post_id}`;
    if (data.book_id) return `/books/${data.book_id}`;
    if (data.paper_id) return `/papers/${data.paper_id}`;
    if (data.video_id) return `/videos/${data.video_id}`;
    return '/notifications';
  },

  async removeListeners() {
    if (!isAndroid()) return;
    await Promise.all(registeredListeners.map((l) => l.remove().catch(() => {})));
    registeredListeners = [];
  },
};
