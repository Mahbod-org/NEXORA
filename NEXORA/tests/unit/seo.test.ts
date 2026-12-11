import { describe, expect, it } from 'vitest';
import { buildMetadata } from '@/lib/seo';
import { directionOf, isLocale, ogLocaleOf } from '@/lib/i18n/config';

describe('buildMetadata', () => {
  it('builds a canonical URL with the locale prefix', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://nexora.example';
    const metadata = buildMetadata({
      locale: 'en',
      title: 'Services',
      description: 'Everything we build',
      path: '/services',
    });
    expect(metadata.alternates?.canonical).toBe('https://nexora.example/en/services');
  });

  it('adds hreflang alternates for every locale plus x-default', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://nexora.example';
    const metadata = buildMetadata({
      locale: 'fa',
      title: 'خدمات',
      description: 'همه چیز',
      path: '/services',
    });
    const languages = metadata.alternates?.languages as Record<string, string>;
    expect(languages.en).toBe('https://nexora.example/en/services');
    expect(languages.fa).toBe('https://nexora.example/fa/services');
    expect(languages['x-default']).toBe('https://nexora.example/en/services');
  });

  it('maps locales to OpenGraph locales', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://nexora.example';
    const metadata = buildMetadata({
      locale: 'fa',
      title: 't',
      description: 'd',
      path: '/',
    });
    expect(metadata.openGraph?.locale).toBe('fa_IR');
  });

  it('supports noindex for private pages', () => {
    const metadata = buildMetadata({
      locale: 'en',
      title: 't',
      description: 'd',
      path: '/x',
      noIndex: true,
    });
    const robots = metadata.robots as { index?: boolean } | undefined;
    expect(robots?.index).toBe(false);
  });
});

describe('directionOf', () => {
  it('maps fa to rtl and en to ltr', () => {
    expect(directionOf('fa')).toBe('rtl');
    expect(directionOf('en')).toBe('ltr');
    expect(directionOf('de')).toBe('ltr'); // safe default
    expect(directionOf(null)).toBe('ltr');
  });
});

describe('isLocale', () => {
  it('accepts configured locales only', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('fa')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('ogLocaleOf', () => {
  it('maps to underscored locales', () => {
    expect(ogLocaleOf('en')).toBe('en_US');
    expect(ogLocaleOf('fa')).toBe('fa_IR');
  });
});
