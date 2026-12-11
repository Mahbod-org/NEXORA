import prisma from '@/lib/db';
import { envInt } from '@/lib/utils';
import { pseudonymizeIp } from '@/lib/security';

/** Thrown when a login attempt is rate limited. */
export class RateLimitError extends Error {
  constructor(public retryAfterMinutes: number) {
    super('Too many attempts. Please try again later.');
    this.name = 'RateLimitError';
  }
}

function windowStart(minutes: number): Date {
  return new Date(Date.now() - minutes * 60_000);
}

/**
 * DB-backed login rate limiting: counts failed attempts per email AND per
 * (pseudonymised) IP inside the configured window.
 */
export async function assertLoginAllowed(email: string, ip: string | null): Promise<void> {
  const windowMinutes = envInt('LOGIN_RATE_LIMIT_MINUTES', 15);
  const max = envInt('LOGIN_RATE_LIMIT_MAX', 5);
  const since = windowStart(windowMinutes);
  const ipHash = ip ? pseudonymizeIp(ip) : null;

  const [byEmail, byIp] = await Promise.all([
    prisma.loginAttempt.count({
      where: { email, success: false, createdAt: { gte: since } },
    }),
    ipHash
      ? prisma.loginAttempt.count({
          where: { ipHash, success: false, createdAt: { gte: since } },
        })
      : Promise.resolve(0),
  ]);

  if (byEmail >= max || byIp >= max) {
    throw new RateLimitError(windowMinutes);
  }
}

export async function recordLoginAttempt(
  email: string,
  ip: string | null,
  success: boolean
): Promise<void> {
  const ipHash = ip ? pseudonymizeIp(ip) : null;
  await prisma.loginAttempt
    .create({ data: { email, ipHash, success } })
    .catch(() => undefined);
}

/**
 * Lightweight in-process sliding-window rate limiter for endpoints where a
 * DB round-trip is not worth it (contact form, analytics beacon).
 * Single-instance deployments: exact. Multi-instance: use a shared store such
 * as Redis (see documentation/DEPLOYMENT.md).
 */
const buckets = new Map<string, number[]>();

export function memoryRateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  // occasional cleanup to keep the map small
  if (buckets.size > 1000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return true;
}
