import { locales } from './routing';

/** Directions supported by the UI, keyed with locale code. */
export const localeDirections: Record<string, 'ltr' | 'rtl'> = {
  en: 'ltr',
  fa: 'rtl',
};

/** Human-readable labels for the language switcher, keyed with locale code. */
export const localeLabels: Record<string, { name: string; nativeName: string }> = {
  en: { name: 'English', nativeName: 'English' },
  fa: { name: 'Persian', nativeName: 'فارسی' },
};

/** True when the given value is one of the configured locales. */
export function isLocale(value: string | undefined | null): value is (typeof locales)[number] {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Direction (`ltr` or `rtl`) for a locale, defaulting to `ltr`. */
export function directionOf(locale: string | undefined | null): 'ltr' | 'rtl' {
  return (locale && localeDirections[locale]) || 'ltr';
}

/** Map a locale to an OpenGraph locale identifier. */
export function ogLocaleOf(locale: string): string {
  const map: Record<string, string> = {
    en: 'en_US',
    fa: 'fa_IR',
  };
  return map[locale] ?? 'en_US';
}
