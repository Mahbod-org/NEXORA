import type { AnalyticsEventType } from '@prisma/client';
import prisma from '@/lib/db';
import { hmacHex } from '@/lib/security';

export type TrackEventInput = {
  type: AnalyticsEventType;
  path: string;
  locale?: string | null;
  entityId?: string | null;
  visitorId?: string | null;
  referrer?: string | null;
};

/**
 * Record a privacy-conscious analytics event. No raw IP addresses or user
 * agents are stored: the visitor is represented by a salted hash of a
 * random per-session id held only in the browser's sessionStorage.
 * Analytics failures must never break the page.
 */
export async function trackEvent(input: TrackEventInput): Promise<void> {
  const visitorHash = input.visitorId ? hmacHex(input.visitorId).slice(0, 32) : null;
  try {
    await prisma.analyticsEvent.create({
      data: {
        type: input.type,
        path: input.path.slice(0, 300),
        locale: input.locale ?? null,
        entityId: input.entityId ?? null,
        visitorHash,
        referrer: input.referrer?.slice(0, 300) ?? null,
      },
    });
  } catch {
    // intentionally swallowed
  }
}

export type AnalyticsOverview = {
  totals: Record<AnalyticsEventType, number>;
  series: { date: string; count: number }[];
  topPaths: { path: string; count: number }[];
};

/** Aggregated, real analytics data for the admin dashboard. */
export async function getAnalyticsOverview(days = 30): Promise<AnalyticsOverview> {
  const since = new Date(Date.now() - days * 24 * 3600_000);

  const [grouped, byDay, byPath] = await Promise.all([
    prisma.analyticsEvent.groupBy({
      by: ['type'],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: since }, type: 'PAGE_VIEW' },
      select: { createdAt: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['path'],
      where: { createdAt: { gte: since }, type: 'PAGE_VIEW' },
      _count: { _all: true },
      orderBy: { _count: { path: 'desc' } },
      take: 10,
    }),
  ]);

  const totals: Record<AnalyticsEventType, number> = {
    PAGE_VIEW: 0,
    PROJECT_VIEW: 0,
    BLOG_VIEW: 0,
    CONTACT_SUBMIT: 0,
  };
  for (const row of grouped) {
    totals[row.type] = row._count._all;
  }

  // build a continuous day series (no fabricated numbers - missing days are 0)
  const dayMap = new Map<string, number>();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 24 * 3600_000);
    dayMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const event of byDay) {
    const key = event.createdAt.toISOString().slice(0, 10);
    const current = dayMap.get(key);
    if (current !== undefined) dayMap.set(key, current + 1);
  }

  return {
    totals,
    series: [...dayMap.entries()].map(([date, count]) => ({ date, count })),
    topPaths: byPath.map((row) => ({ path: row.path, count: row._count._all })),
  };
}
