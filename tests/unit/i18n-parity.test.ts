import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

type Json = Record<string, unknown>;

function loadCatalog(locale: string): Json {
  return JSON.parse(
    readFileSync(path.join(process.cwd(), 'messages', `${locale}.json`), 'utf8')
  ) as Json;
}

/** Recursively collect every key path of a nested object. */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return prefix ? [prefix] : [];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key)
  );
}

describe('message catalogs', () => {
  const locales = ['en', 'fa'];

  it.each(locales)('%s.json parses as valid JSON with content', (locale) => {
    const keys = keyPaths(loadCatalog(locale));
    expect(keys.length).toBeGreaterThan(100);
  });

  it('fa.json mirrors en.json exactly (no untranslated label structure)', () => {
    const en = keyPaths(loadCatalog('en')).sort();
    const fa = keyPaths(loadCatalog('fa')).sort();
    expect(fa).toEqual(en);
  });

  it('has no empty translation values', () => {
    for (const locale of locales) {
      walkValues(loadCatalog(locale), '', (key, value) => {
        expect(value.trim().length, `${locale}:${key} is empty`).toBeGreaterThan(0);
      });
    }
  });
});

function walkValues(value: unknown, prefix: string, visit: (key: string, value: string) => void) {
  if (typeof value === 'string') {
    visit(prefix, value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => walkValues(item, prefix, visit));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      walkValues(child, prefix ? `${prefix}.${key}` : key, visit);
    }
  }
}
