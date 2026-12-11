import { z } from 'zod';
import { locales } from '@/lib/i18n/routing';

export const slugSchema = z
  .string()
  .trim()
  .min(1, 'Slug is required')
  .max(120, 'Slug is too long')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug can only contain lowercase letters, numbers and hyphens'
  );

export const optionalUrl = z
  .string()
  .trim()
  .url('Enter a valid URL (including https://)')
  .max(500, 'URL is too long')
  .optional()
  .or(z.literal(''))
  .transform((v) => (v === '' || v === undefined ? undefined : v));

/** datetime-local input, e.g. "2026-01-05T14:30" */
export const datetimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, 'Invalid date/time')
  .optional()
  .or(z.literal(''))
  .transform((v) => (v === '' || v === undefined ? undefined : new Date(v)));

export const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address')
  .max(200);

export const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters long')
  .max(200, 'Password is too long')
  .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

/**
 * Wraps a per-locale schema: every locale is optional, but at least one
 * must be provided. Adding a new locale to routing automatically extends
 * this shape.
 */
export const localized = <T extends z.ZodTypeAny>(item: T) =>
  z
    .object(
      Object.fromEntries(locales.map((locale) => [locale, item.optional()])) as Record<
        string,
        z.ZodOptional<T>
      >
    )
    .refine((value) => Object.values(value).some(Boolean), {
      message: 'Provide content for at least one language',
    });
