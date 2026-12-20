import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { navigationService, isAndroid } from '../../platform';
import { pushNotifications } from '../../services/pushNotifications';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

/**
 * Connects native Capacitor Android capabilities (back button, deep links,
 * status bar, splash screen, FCM push notifications, offline banner) to the
 * shared React app without scattering platform logic across pages.
 */
export default function NativeAppBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isOffline, setIsOffline] = useState(false);

  // Initialize native UI chrome, back button, deep links, and network status
  useEffect(() => {
    navigationService.initializeNativeUI();

    let removeBack = () => {};
    let removeLinks = () => {};
    let removeNetwork = () => {};

    navigationService
      .registerBackButton(navigate, () => {
        const rootPaths = ['/', '/dashboard', '/login'];
        return !rootPaths.includes(window.location.pathname) && window.history.length > 1;
      })
      .then((cleanup) => {
        removeBack = cleanup;
      });

    navigationService
      .registerDeepLinks((path) => {
        navigate(path);
      })
      .then((cleanup) => {
        removeLinks = cleanup;
      });

    navigationService.getNetworkStatus().then((status) => {
      setIsOffline(!status.connected);
    });

    navigationService
      .addNetworkListener((status) => {
        const offline = !status.connected;
        setIsOffline(offline);
        if (offline) {
          showToast('You are offline. Cached resources remain available.', 'info', 4000);
        }
      })
      .then((cleanup) => {
        removeNetwork = cleanup;
      });

    return () => {
      removeBack();
      removeLinks();
      removeNetwork();
    };
  }, [navigate, showToast]);

  // Register Android FCM push notifications for signed-in users
  useEffect(() => {
    if (!isAndroid() || !user?.id) return;

    pushNotifications.init({
      userId: user.id,
      onNavigate: (targetPath) => navigate(targetPath),
      onForeground: (notif) => {
        const title = notif?.title || 'New notification';
        showToast(title, 'info', 4000);
      },
    });

    return () => {
      pushNotifications.cleanup();
    };
  }, [user?.id, navigate, showToast, location.pathname]);

  if (!isOffline) return null;

  return (
    <div
      role="alert"
      className="fixed top-0 left-0 right-0 z-[100] bg-amber-600 text-white text-xs font-semibold px-4 py-2 flex items-center justify-center gap-2 shadow-md"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)' }}
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline mode — showing cached content &amp; saved downloads</span>
    </div>
  );
}
