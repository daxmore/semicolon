import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Keyboard } from '@capacitor/keyboard';
import { Network } from '@capacitor/network';
import { isAndroid } from '../platformDetection';

/**
 * Native lifecycle, back-button, deep-link, status bar, splash screen,
 * keyboard, and network connectivity helpers.
 */
export const navigationService = {
  async initializeNativeUI() {
    if (!isAndroid()) return;
    try {
      await StatusBar.setStyle({ style: Style.Light });
      await StatusBar.setBackgroundColor({ color: '#FFFFFF' });
      await StatusBar.setOverlaysWebView({ overlay: false });
    } catch (err) {
      console.warn('StatusBar setup skipped:', err.message);
    }

    try {
      await Keyboard.setResizeMode({ mode: 'body' });
    } catch {
      // ignore if unsupported on device
    }

    try {
      await SplashScreen.hide();
    } catch {
      // ignore
    }
  },

  async registerBackButton(navigate, getCanGoBack) {
    if (!isAndroid()) return () => {};
    const listener = await CapApp.addListener('backButton', ({ canGoBack }) => {
      const shouldGoBack = getCanGoBack ? getCanGoBack() : canGoBack;
      if (shouldGoBack) {
        navigate(-1);
      } else {
        CapApp.exitApp();
      }
    });
    return () => listener.remove().catch(() => {});
  },

  async registerDeepLinks(onNavigate) {
    if (!isAndroid()) return () => {};
    const listener = await CapApp.addListener('appUrlOpen', ({ url }) => {
      if (!url) return;
      try {
        const parsed = new URL(url);
        const path =
          parsed.protocol === 'semicolon:'
            ? `/${parsed.host}${parsed.pathname}${parsed.search}`
            : `${parsed.pathname}${parsed.search}${parsed.hash}`;
        if (path && onNavigate) {
          onNavigate(path.replace(/\/+/g, '/'));
        }
      } catch {
        // ignore malformed deep links
      }
    });
    return () => listener.remove().catch(() => {});
  },

  async getNetworkStatus() {
    if (!isAndroid()) {
      return { connected: typeof navigator !== 'undefined' ? navigator.onLine : true };
    }
    return Network.getStatus();
  },

  async addNetworkListener(callback) {
    if (!isAndroid()) {
      const handleOnline = () => callback({ connected: true });
      const handleOffline = () => callback({ connected: false });
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
    const listener = await Network.addListener('networkStatusChange', callback);
    return () => listener.remove().catch(() => {});
  },
};
