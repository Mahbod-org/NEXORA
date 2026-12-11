import { defineRouting } from 'next-intl/routing';

/**
 * Locales are declared here (single source of truth for routing).
 * To add a language:
 *   1. add its code to `locales`,
 *   2. create `messages/<locale>.json` (start from messages/en.json),
 *   3. register its direction/label in lib/i18n/index.ts,
 *   4. add the row in the admin panel (Languages) or the seed script.
 */
export const locales = ['en', 'fa'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
});
