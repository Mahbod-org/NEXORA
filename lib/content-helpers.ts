/**
 * Helpers shared by the admin content actions: turn validated zod input
 * into Prisma-ready translation rows and normalize empty strings.
 */

/** undefined / null / whitespace-only -> undefined, otherwise the trimmed value. */
export function str(value: string | undefined | null): string | undefined {
  if (value === undefined || value === null) return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

/**
 * Convert a `localized()` translations object ({ en: {...}, fa: {...} })
 * into rows for Prisma's `createMany`, dropping locales without content.
 */
export function translationRows<T extends Record<string, unknown>>(
  translations: Record<string, T | undefined>,
  requiredKey: keyof T & string
): Array<{ locale: string } & T> {
  const rows: Array<{ locale: string } & T> = [];
  for (const [locale, value] of Object.entries(translations)) {
    if (!value || typeof value !== 'object') continue;
    if (str(value[requiredKey] as string | undefined) === undefined) continue;
    rows.push({ locale, ...value });
  }
  return rows;
}

/** Prune rows that are missing their required key (defensive helper). */
export function validRows(rows: Array<Record<string, unknown>>): boolean {
  return rows.length > 0;
}

/** Convert a Date (or null) to a datetime-local input value. */
export function toDatetimeLocal(date: Date | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
