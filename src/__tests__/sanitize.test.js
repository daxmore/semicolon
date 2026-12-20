import { describe, it, expect } from 'vitest';
import { sanitizeSvg, getSafeUrl, escapePostgrestFilter } from '../lib/sanitize';

describe('sanitizeSvg', () => {
  it('strips script tags and inline event handlers', () => {
    const dirty = '<svg onload="alert(1)"><script>alert(2)</script><circle cx="10" cy="10" r="5" /></svg>';
    const clean = sanitizeSvg(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onload');
    expect(clean).toContain('<circle');
  });

  it('returns empty string for invalid input', () => {
    expect(sanitizeSvg(null)).toBe('');
    expect(sanitizeSvg('')).toBe('');
  });
});

describe('getSafeUrl', () => {
  it('allows https, http, and single-slash relative URLs', () => {
    expect(getSafeUrl('https://example.com/book.pdf')).toBe('https://example.com/book.pdf');
    expect(getSafeUrl('http://example.com/paper.pdf')).toBe('http://example.com/paper.pdf');
    expect(getSafeUrl('/community/post/12')).toBe('/community/post/12');
  });

  it('blocks javascript:, data:, and protocol-relative URLs', () => {
    expect(getSafeUrl('javascript:alert(1)')).toBeNull();
    expect(getSafeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(getSafeUrl('//evil.com/path')).toBeNull();
  });
});

describe('escapePostgrestFilter', () => {
  it('removes PostgREST filter operator characters', () => {
    expect(escapePostgrestFilter('react,id.eq.1)')).toBe('react id eq 1');
  });
});
