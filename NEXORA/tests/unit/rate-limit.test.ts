import { describe, expect, it } from 'vitest';
import { memoryRateLimit } from '@/lib/auth/rate-limit';

describe('memoryRateLimit', () => {
  it('allows up to max hits per window', () => {
    expect(memoryRateLimit('max-key', 2, 1000)).toBe(true);
    expect(memoryRateLimit('max-key', 2, 1000)).toBe(true);
    expect(memoryRateLimit('max-key', 2, 1000)).toBe(false);
  });

  it('frees the window after it slides', async () => {
    expect(memoryRateLimit('slide-key', 1, 80)).toBe(true);
    expect(memoryRateLimit('slide-key', 1, 80)).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(memoryRateLimit('slide-key', 1, 80)).toBe(true);
  });

  it('tracks keys independently', () => {
    expect(memoryRateLimit('independent-a', 1, 1000)).toBe(true);
    expect(memoryRateLimit('independent-b', 1, 1000)).toBe(true);
    expect(memoryRateLimit('independent-a', 1, 1000)).toBe(false);
  });
});
