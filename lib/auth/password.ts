import bcrypt from 'bcryptjs';

const ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Minimum password length enforced everywhere (seed, admin users, login). */
export const MIN_PASSWORD_LENGTH = 10;

export function isStrongEnough(password: string): boolean {
  return (
    password.length >= MIN_PASSWORD_LENGTH &&
    /[a-zA-Z]/.test(password) &&
    /[0-9]/.test(password)
  );
}
