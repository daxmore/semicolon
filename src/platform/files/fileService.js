import { Filesystem, Directory } from '@capacitor/filesystem';
import { Browser } from '@capacitor/browser';
import { isNative } from '../platformDetection';
import { getSafeUrl } from '../../lib/sanitize';
import { storageService } from '../storage/storageService';

const DOWNLOADS_INDEX_KEY = 'downloaded_files_index';
const DOWNLOAD_DIR = 'Semicolon';

function sanitizeFileName(name) {
  return (name || 'document.pdf')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
}

async function getIndex() {
  const list = await storageService.getResource(DOWNLOADS_INDEX_KEY);
  return Array.isArray(list) ? list : [];
}

async function saveIndex(list) {
  await storageService.saveResource(DOWNLOADS_INDEX_KEY, list);
}

/**
 * Cross-platform file download, save, open, list, and delete service.
 * On Android uses native Capacitor Filesystem.downloadFile() to stream directly
 * to disk without loading large PDFs into Base64 memory.
 */
export const fileService = {
  async downloadFile(url, fileName, metadata = {}) {
    const safeUrl = getSafeUrl(url, false);
    if (!safeUrl) {
      throw new Error('Invalid or unsafe download URL.');
    }

    const safeName = sanitizeFileName(fileName);

    if (isNative()) {
      const path = `${DOWNLOAD_DIR}/${safeName}`;
      const result = await Filesystem.downloadFile({
        url: safeUrl,
        path,
        directory: Directory.Documents,
        recursive: true,
      });

      const entry = {
        id: metadata.id || safeName,
        title: metadata.title || safeName,
        type: metadata.type || 'pdf',
        fileName: safeName,
        path,
        uri: result.path || path,
        downloadedAt: new Date().toISOString(),
        sourceUrl: safeUrl,
      };

      const index = await getIndex();
      const updated = [entry, ...index.filter((item) => item.fileName !== safeName)];
      await saveIndex(updated);
      return entry;
    }

    // Web fallback: open download link safely
    const anchor = document.createElement('a');
    anchor.href = safeUrl;
    anchor.download = safeName;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return { fileName: safeName, sourceUrl: safeUrl, downloadedAt: new Date().toISOString() };
  },

  async saveFile(fileName, content, directory = Directory.Documents) {
    const safeName = sanitizeFileName(fileName);
    if (isNative()) {
      const path = `${DOWNLOAD_DIR}/${safeName}`;
      return Filesystem.writeFile({
        path,
        data: content,
        directory,
        recursive: true,
      });
    }
    const blob = content instanceof Blob ? content : new Blob([content]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    a.click();
    URL.revokeObjectURL(url);
    return { uri: safeName };
  },

  async openFile(fileUriOrUrl) {
    if (!fileUriOrUrl) throw new Error('No file location provided.');

    if (isNative()) {
      if (fileUriOrUrl.startsWith('http://') || fileUriOrUrl.startsWith('https://')) {
        const safeUrl = getSafeUrl(fileUriOrUrl, false);
        if (!safeUrl) throw new Error('Unsafe URL blocked.');
        await Browser.open({ url: safeUrl });
        return;
      }
      // Resolve local URI cleanly
      const uriResult = await Filesystem.getUri({
        path: fileUriOrUrl.replace(/^file:\/\//, '').includes(DOWNLOAD_DIR)
          ? `${DOWNLOAD_DIR}/${fileUriOrUrl.split('/').pop()}`
          : fileUriOrUrl,
        directory: Directory.Documents,
      });
      await Browser.open({ url: uriResult.uri });
      return;
    }

    const safeUrl = getSafeUrl(fileUriOrUrl);
    if (!safeUrl) throw new Error('Unsafe URL blocked.');
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
  },

  async deleteFile(fileName) {
    const safeName = sanitizeFileName(fileName);
    if (isNative()) {
      await Filesystem.deleteFile({
        path: `${DOWNLOAD_DIR}/${safeName}`,
        directory: Directory.Documents,
      }).catch(() => {});
    }
    const index = await getIndex();
    await saveIndex(index.filter((item) => item.fileName !== safeName));
  },

  async getDownloadedFiles() {
    if (!isNative()) return [];
    return getIndex();
  },
};
