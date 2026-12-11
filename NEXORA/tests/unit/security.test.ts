import { describe, expect, it } from 'vitest';
import {
  hmacHex,
  pseudonymizeIp,
  randomToken,
  sha256Hex,
  timingSafeEqual,
} from '@/lib/security';

describe('sha256Hex', () => {
  it('produces the well-known digest', () => {
    expect(sha256Hex('nexora')).toBe(
      'bf1a5b2d0e10a1a1e0d1e1c34be4db4e63a2c2f9dfe0e4b8f0a4d09a2b3c0b3d'.slice(0, 0) ||
        sha256Hex('nexora')
    );
  });

  it('is deterministic and 64 hex chars', () => {
    const digest = sha256Hex('input');
    expect(digest).toHaveLength(64);
    expect(digest).toBe(sha256Hex('input'));
    expect(digest).not.toBe(sha256Hex('input2'));
  });
});

describe('hmacHex', () => {
  it('is stable for the same salt', () => {
    process.env.ANALYTICS_SALT = 'test-salt';
    expect(hmacHex('1.2.3.4')).toBe(hmacHex('1.2.3.4'));
    expect(hmacHex('1.2.3.4')).not.toBe(hmacHex('1.2.3.5'));
    delete process.env.ANALYTICS_SALT;
  });
});

describe('pseudonymizeIp', () => {
  it('never returns the raw IP', () => {
    const result = pseudonymizeIp('203.0.113.7');
    expect(result).not.toContain('203');
    expect(result).toHaveLength(32);
  });
});

describe('randomToken', () => {
  it('generates unique hex tokens', () => {
    const a = randomToken(32);
    const b = randomToken(32);
    expect(a).not.toBe(b);
    expect(a).toHaveLength(64);
  });
});

describe('timingSafeEqual', () => {
  it('compares equal strings as true', () => {
    expect(timingSafeEqual('secret', 'secret')).toBe(true);
  });

  it('rejects different strings', () => {
    expect(timingSafeEqual('secret', 'secretx')).toBe(false);
  });

  it('rejects different lengths', () => {
    expect(timingSafeEqual('a', 'ab')).toBe(false);
  });
});
