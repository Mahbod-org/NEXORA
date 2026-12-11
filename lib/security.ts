import crypto from 'node:crypto';

/** SHA-256 hex digest of a string. */
export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/**
 * Keyed hash used to pseudonymise values (visitor ids, IP addresses).
 * Uses ANALYTICS_SALT when set, falling back to AUTH_SECRET.
 * Raw IPs are never persisted anywhere in the database.
 */
export function hmacHex(value: string): string {
  const secret = process.env.ANALYTICS_SALT || process.env.AUTH_SECRET || 'insecure-development-salt';
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}

/** Pseudonymised, truncated representation of an IP address. */
export function pseudonymizeIp(ip: string): string {
  return hmacHex(ip).slice(0, 32);
}

/** Cryptographically strong URL-safe random token. */
export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

/** Constant-time string comparison. */
export function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
