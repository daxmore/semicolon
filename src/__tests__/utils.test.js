import { describe, it, expect } from 'vitest';
import { calculateLevel, generateSlug, getYoutubeId, isValidPasswordFormat } from '../lib/utils';

describe('calculateLevel', () => {
  it('computes RPG level from XP accurately', () => {
    expect(calculateLevel(-10)).toBe(1);
    expect(calculateLevel(0)).toBe(1);
    expect(calculateLevel(100)).toBe(2);
    expect(calculateLevel(400)).toBe(3);
    expect(calculateLevel(900)).toBe(4);
  });
});

describe('generateSlug', () => {
  it('normalizes text into a clean URL slug', () => {
    expect(generateSlug('Hello World! React 19')).toBe('hello-world-react-19');
  });
});

describe('getYoutubeId', () => {
  it('extracts IDs from watch, short, and embed URLs', () => {
    expect(getYoutubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(getYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(getYoutubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });
});

describe('isValidPasswordFormat', () => {
  it('requires 6+ chars, uppercase, digit, and symbol', () => {
    expect(isValidPasswordFormat('weak')).toBe(false);
    expect(isValidPasswordFormat('Weakpass')).toBe(false);
    expect(isValidPasswordFormat('Strong1!')).toBe(true);
  });
});
