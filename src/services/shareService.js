import { sharingService } from '../platform';

/**
 * High-level native sharing helpers for Semicolon resources and posts.
 */
export const shareService = {
  async shareResource({ title, type = 'book', id, url }) {
    const targetUrl =
      url || `${window.location.origin}/${type === 'paper' ? 'papers' : type === 'video' ? 'videos' : 'books'}/${id}`;
    return sharingService.shareLink({
      title,
      text: `Check out "${title}" on Semicolon`,
      url: targetUrl,
    });
  },

  async sharePost({ title, id }) {
    const url = `${window.location.origin}/community/post/${id}`;
    return sharingService.shareLink({
      title,
      text: `Discussion on Semicolon: ${title}`,
      url,
    });
  },

  async sharePdfFile({ title, fileUri }) {
    return sharingService.shareFile({
      title,
      text: `Sharing "${title}" from Semicolon`,
      fileUri,
    });
  },
};
