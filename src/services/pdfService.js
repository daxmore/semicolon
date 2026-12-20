import { fileService } from '../platform';

/**
 * High-level PDF management helpers built on top of fileService.
 */
export const pdfService = {
  async downloadPdf({ url, title, id, type = 'book' }) {
    const fileName = `${type}-${id || 'doc'}-${(title || 'document').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60)}.pdf`;
    return fileService.downloadFile(url, fileName, { id, title, type });
  },

  async openPdf(uriOrUrl) {
    return fileService.openFile(uriOrUrl);
  },

  async deleteSavedPdf(fileName) {
    return fileService.deleteFile(fileName);
  },

  async listSavedPdfs() {
    return fileService.getDownloadedFiles();
  },
};
