import { describe, expect, it } from 'vitest';
import {
  cn,
  envInt,
  formatDate,
  readingMinutes,
  siteUrl,
  slugify,
  truncate,
} from '@/lib/utils';

describe('slugify', () => {
  it('creates URL-safe slugs from titles', () => {
    expect(slugify('My Awesome Project!')).toBe('my-awesome-project');
  });

  it('keeps unicode letters (needed for Persian input)', () => {
    expect(slugify('داشبورد مدیریت')).toBe('داشبورد-مدیریت');
  });

  it('collapses separators and trims them', () => {
    expect(slugify('  hello --   world  ')).toBe('hello-world');
  });
});

describe('truncate', () => {
  it('shortens long text on a word boundary', () => {
    const result = truncate('one two three four five six', 12);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(13);
  });

  it('keeps short text untouched', () => {
    expect(truncate('hello', 20)).toBe('hello');
  });
});

describe('readingMinutes', () => {
  it('estimates based on ~200 words per minute', () => {
    const words = Array.from({ length: 400 }, (_, i) => `w${i}`).join(' ');
    expect(readingMinutes(words)).toBe(2);
  });

  it('has a minimum of one minute', () => {
    expect(readingMinutes('short text')).toBe(1);
  });
});

describe('envInt', () => {
  it('falls back when the variable is missing', () => {
    delete process.env.TEST_ENV_INT;
    expect(envInt('TEST_ENV_INT', 42)).toBe(42);
  });

  it('parses valid positive integers', () => {
    process.env.TEST_ENV_INT = '7';
    expect(envInt('TEST_ENV_INT', 42)).toBe(7);
    delete process.env.TEST_ENV_INT;
  });

  it('rejects non-positive values', () => {
    process.env.TEST_ENV_INT = '-3';
    expect(envInt('TEST_ENV_INT', 42)).toBe(42);
    delete process.env.TEST_ENV_INT;
  });
});

describe('formatDate', () => {
  it('formats for English', () => {
    expect(formatDate(new Date('2026-01-05T00:00:00Z'), 'en')).toContain('2026');
  });

  it('formats for Persian with fa-IR locale', () => {
    const result = formatDate(new Date('2026-01-05T00:00:00Z'), 'fa');
    expect(result).toMatch(/[\u0600-\u06FF]/);
  });
});

describe('cn', () => {
  it('merges tailwind classes with the last one winning', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
});

describe('siteUrl', () => {
  it('trims trailing slashes from the env value', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com/';
    expect(siteUrl()).toBe('https://example.com');
    delete process.env.NEXT_PUBLIC_SITE_URL;
  });
});
