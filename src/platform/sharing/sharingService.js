import { Share } from '@capacitor/share';
import { isNative } from '../platformDetection';
import { getSafeUrl } from '../../lib/sanitize';

/**
 * Native sharing service using Capacitor Share on Android and
 * Web Share API / Clipboard fallback on browsers.
 */
export const sharingService = {
  async shareText({ title = 'Semicolon', text }) {
    if (isNative()) {
      return Share.share({ title, text, dialogTitle: `Share via` });
    }
    if (navigator.share) {
      return navigator.share({ title, text });
    }
    if (navigator.clipboard && text) {
      await navigator.clipboard.writeText(text);
      return { copied: true };
    }
    return null;
  },

  async shareLink({ title = 'Semicolon', text = '', url }) {
    const safeUrl = getSafeUrl(url);
    if (!safeUrl) throw new Error('Invalid share URL.');

    if (isNative()) {
      return Share.share({ title, text, url: safeUrl, dialogTitle: `Share ${title}` });
    }
    if (navigator.share) {
      return navigator.share({ title, text, url: safeUrl });
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(safeUrl);
      return { copied: true };
    }
    return null;
  },

  async shareFile({ title = 'Semicolon PDF', text = '', fileUri }) {
    if (!fileUri) throw new Error('No file URI provided.');
    if (isNative()) {
      return Share.share({ title, text, files: [fileUri], dialogTitle: `Share ${title}` });
    }
    // Web cannot directly share arbitrary local URIs; fall back to link sharing
    return this.shareLink({ title, text, url: fileUri });
  },
};
