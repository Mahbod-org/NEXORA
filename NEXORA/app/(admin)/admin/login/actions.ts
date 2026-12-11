'use server';

import { prisma } from '@/lib/db';
import { loginInput } from '@/lib/validations/auth';
import { verifyPassword } from '@/lib/auth/password';
import {
  assertLoginAllowed,
  recordLoginAttempt,
  RateLimitError,
} from '@/lib/auth/rate-limit';
import { clientIp, createSession, purgeExpiredSessions } from '@/lib/auth/session';
import { pseudonymizeIp } from '@/lib/security';
import { logActivity } from '@/lib/activity';
import type { ActionResult } from '@/lib/action-result';

const GENERIC_ERROR = 'Invalid email or password.';

/**
 * Administrator login. Rate limited per email and per (pseudonymised) IP;
 * responses are intentionally generic to prevent account enumeration.
 */
export async function loginAction(raw: unknown): Promise<ActionResult> {
  let email = '';

  try {
    const parsed = loginInput.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: 'Please enter a valid email and password.' };
    }
    email = parsed.data.email.toLowerCase();

    const ip = await clientIp();
    await assertLoginAllowed(email, ip);

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    const passwordValid =
      user !== null &&
      user.isActive &&
      (await verifyPassword(parsed.data.password, user.passwordHash));

    await recordLoginAttempt(email, ip, passwordValid);

    if (!passwordValid || !user) {
      return { ok: false, error: GENERIC_ERROR };
    }

    await createSession(user.id);
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    void purgeExpiredSessions();
    await logActivity(user.id, 'auth.login', {
      ipHash: ip ? pseudonymizeIp(ip) : null,
    });

    return { ok: true };
  } catch (error) {
    if (error instanceof RateLimitError) {
      return {
        ok: false,
        error: `Too many failed attempts. Please try again in ${error.retryAfterMinutes} minutes.`,
      };
    }
    console.error('[auth] login failed', error);
    return { ok: false, error: 'Login failed. Please try again.' };
  }
}

/** Destroy the current session. */
export async function logoutAction(): Promise<void> {
  const { destroySession } = await import('@/lib/auth/session');
  await destroySession();
}
