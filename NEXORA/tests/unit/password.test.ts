import { describe, expect, it } from 'vitest';
import { hashPassword, isStrongEnough, verifyPassword } from '@/lib/auth/password';

describe('password hashing', () => {
  it('round-trips a password', async () => {
    const hash = await hashPassword('correct horse battery 9');
    expect(hash).not.toContain('correct');
    expect(await verifyPassword('correct horse battery 9', hash)).toBe(true);
    expect(await verifyPassword('wrong password 9', hash)).toBe(false);
  });

  it('salts every hash uniquely', async () => {
    const a = await hashPassword('same password 1');
    const b = await hashPassword('same password 1');
    expect(a).not.toBe(b);
  });
});

describe('isStrongEnough', () => {
  it('accepts long mixed passwords', () => {
    expect(isStrongEnough('hunter2hunter2')).toBe(true);
  });

  it('rejects short or one-sided passwords', () => {
    expect(isStrongEnough('short1')).toBe(false);
    expect(isStrongEnough('onlylettershere')).toBe(false);
    expect(isStrongEnough('123456789012')).toBe(false);
  });
});
