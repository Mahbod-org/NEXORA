import { z } from 'zod';
import { locales } from '@/lib/i18n/routing';

/**
 * Contact form input. `website` is a honeypot field that must stay empty
 * (hidden from real users, attractive to naive spam bots) and `startedAt`
 * is the render timestamp used as a minimum fill-time check.
 */
export const contactInput = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(200),
  subject: z.string().trim().min(3, 'Please enter a subject').max(150),
  message: z
    .string()
    .trim()
    .min(10, 'Your message should be at least 10 characters long')
    .max(5000),
  locale: z.enum(locales),
  website: z.string().max(0).optional(), // honeypot - must be empty
  startedAt: z.string().optional(), // set by the form on mount
});

export type ContactInput = z.infer<typeof contactInput>;

/** Minimum time (ms) a human is expected to need to fill in the form. */
export const CONTACT_MIN_FILL_MS = 2000;
