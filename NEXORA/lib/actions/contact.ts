'use server';

import { headers } from 'next/headers';
import prisma from '@/lib/db';
import { contactInput, CONTACT_MIN_FILL_MS } from '@/lib/validations/contact';
import { memoryRateLimit } from '@/lib/auth/rate-limit';
import { pseudonymizeIp } from '@/lib/security';
import { trackEvent } from '@/lib/analytics';
import { sendContactNotification } from '@/lib/email';
import { envInt } from '@/lib/utils';

export type ContactResult =
  | { ok: true }
  | { ok: false; error: 'validation' | 'rate_limited' | 'server' };

/**
 * Public contact form submission:
 * server-side validation (zod) -> spam protection (honeypot + minimum fill
 * time) -> rate limiting -> PostgreSQL persistence -> optional email.
 * The message is ALWAYS stored even when SMTP credentials are missing.
 */
export async function submitContact(raw: unknown): Promise<ContactResult> {
  let ipHash = 'unknown';
  try {
    const parsed = contactInput.safeParse(raw);
    if (!parsed.success) return { ok: false, error: 'validation' };
    const data = parsed.data;

    // Honeypot: bots filling the hidden field get a fake success response.
    if (data.website) return { ok: true };

    // Time trap: submissions faster than any human typed are dropped silently.
    if (!data.startedAt || Date.now() - Number(data.startedAt) < CONTACT_MIN_FILL_MS) {
      return { ok: true };
    }

    const h = await headers();
    const forwarded = h.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || h.get('x-real-ip');
    ipHash = ip ? pseudonymizeIp(ip) : 'unknown';

    const max = envInt('CONTACT_RATE_LIMIT_MAX', 5);
    const windowMs = envInt('CONTACT_RATE_LIMIT_MAX_HOURS', 24) * 3600_000;
    if (!memoryRateLimit(`contact:${ipHash}`, max, windowMs)) {
      return { ok: false, error: 'rate_limited' };
    }

    const message = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        locale: data.locale,
        ipHash,
        userAgent: h.get('user-agent')?.slice(0, 255) ?? null,
      },
    });

    await trackEvent({
      type: 'CONTACT_SUBMIT',
      path: '/contact',
      locale: data.locale,
      visitorId: ipHash,
    });

    // Optional email notification - failures are logged, never fatal.
    void sendContactNotification(message);

    return { ok: true };
  } catch (error) {
    console.error('[contact] submission failed', error);
    return { ok: false, error: 'server' };
  }
}
