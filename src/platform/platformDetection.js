import { Capacitor } from '@capacitor/core';

/**
 * Platform detection helpers shared across Web (Cloudflare Pages) and Android (Capacitor).
 */
export function getPlatform() {
  return Capacitor.getPlatform(); // 'android' | 'ios' | 'web'
}

export function isNative() {
  return Capacitor.isNativePlatform();
}

export function isAndroid() {
  return Capacitor.getPlatform() === 'android';
}

export function isWeb() {
  return Capacitor.getPlatform() === 'web';
}
