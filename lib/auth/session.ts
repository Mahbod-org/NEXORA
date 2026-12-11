import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { envInt } from '@/lib/utils';
import { randomToken, sha256Hex, pseudonymizeIp } from '@/lib/security';
import type { RoleName } from '@/lib/auth/rbac';

export const SESSION_COOKIE = 'nexora_session';

const DEFAULT_TTL_HOURS = 168; // 7 days
const RENEW_INTERVAL_MS = 60 * 60 * 1000; // refresh at most once per hour

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: { id: string; name: string; description: string | null };
};

function hashToken(token: string): string {
  return sha256Hex(token);
}

/** Best-effort client IP (behind a proxy in production). */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || null;
  return h.get('x-real-ip');
}

/** Create a server-side session row and set the session cookie. */
export async function createSession(userId: string): Promise<void> {
  const ttlHours = envInt('SESSION_TTL_HOURS', DEFAULT_TTL_HOURS);
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + ttlHours * 3600_000);

  const h = await headers();
  const ip = await clientIp();

  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      userAgent: h.get('user-agent')?.slice(0, 255) ?? null,
      ipHash: ip ? pseudonymizeIp(ip) : null,
      expiresAt,
    },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

/**
 * Resolve the current user from the session cookie.
 * Returns null for missing, expired or inactive sessions.
 */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const record = await prisma.session
    .findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: { include: { role: true } } },
    })
    .catch(() => null);

  if (!record) return null;
  if (record.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: record.id } }).catch(() => undefined);
    return null;
  }
  if (!record.user.isActive) return null;

  // Sliding expiration, refreshed at most once per hour to limit write load.
  if (Date.now() - record.lastUsedAt.getTime() > RENEW_INTERVAL_MS) {
    const ttlHours = envInt('SESSION_TTL_HOURS', DEFAULT_TTL_HOURS);
    await prisma.session
      .update({
        where: { id: record.id },
        data: {
          lastUsedAt: new Date(),
          expiresAt: new Date(Date.now() + ttlHours * 3600_000),
        },
      })
      .catch(() => undefined);
  }

  return {
    id: record.user.id,
    name: record.user.name,
    email: record.user.email,
    role: record.user.role,
  };
}

/** Destroy the current session (DB row + cookie). */
export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.delete({ where: { tokenHash: hashToken(token) } }).catch(() => undefined);
  }
  store.delete(SESSION_COOKIE);
}

/** Housekeeping: remove expired sessions (called on login). */
export async function purgeExpiredSessions(): Promise<void> {
  await prisma.session
    .deleteMany({ where: { expiresAt: { lt: new Date() } } })
    .catch(() => undefined);
}

/**
 * Guard for admin pages. Redirects to the login page when not signed in,
 * and to the dashboard when the role is insufficient.
 */
export async function requireUser(allowedRoles?: RoleName[]): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect('/admin/login');
  if (allowedRoles && !allowedRoles.includes(user.role.name as RoleName)) {
    redirect('/admin?denied=1');
  }
  return user;
}
