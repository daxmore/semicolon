import DOMPurify from 'dompurify';

/**
 * Sanitize untrusted SVG markup from the database before rendering via
 * dangerouslySetInnerHTML. Strips scripts, event handlers, foreignObject, etc.
 */
export function sanitizeSvg(svgHtml) {
  if (!svgHtml || typeof svgHtml !== 'string') return '';
  return DOMPurify.sanitize(svgHtml, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  });
}

/**
 * Validate that a URL uses an allowed protocol (https, http, or relative path).
 * Prevents javascript:, data:, or file: URL injection.
 */
export function getSafeUrl(url, allowRelative = true) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Escape PostgREST filter special characters used inside `or=(...)` clauses.
 */
export function escapePostgrestFilter(value) {
  if (!value || typeof value !== 'string') return '';
  return value.replace(/[(),.*]/g, ' ').trim();
}
