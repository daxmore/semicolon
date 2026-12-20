import { Preferences } from '@capacitor/preferences';
import { isNative } from '../platformDetection';

const RESOURCE_PREFIX = 'semicolon_res_';

/**
 * Offline key-value storage abstraction.
 * Uses Capacitor Preferences on Android and localStorage on Web.
 */
export const storageService = {
  async saveResource(key, value) {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    const fullKey = `${RESOURCE_PREFIX}${key}`;
    if (isNative()) {
      await Preferences.set({ key: fullKey, value: serialized });
    } else {
      localStorage.setItem(fullKey, serialized);
    }
  },

  async getResource(key) {
    const fullKey = `${RESOURCE_PREFIX}${key}`;
    let raw = null;
    if (isNative()) {
      const result = await Preferences.get({ key: fullKey });
      raw = result.value;
    } else {
      raw = localStorage.getItem(fullKey);
    }
    if (raw === null) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  },

  async removeResource(key) {
    const fullKey = `${RESOURCE_PREFIX}${key}`;
    if (isNative()) {
      await Preferences.remove({ key: fullKey });
    } else {
      localStorage.removeItem(fullKey);
    }
  },

  async clearCache() {
    if (isNative()) {
      const { keys } = await Preferences.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(RESOURCE_PREFIX))
          .map((k) => Preferences.remove({ key: k }))
      );
    } else {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(RESOURCE_PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    }
  },
};
