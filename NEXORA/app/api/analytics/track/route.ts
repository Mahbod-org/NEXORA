import { NextRequest, NextResponse } from 'next/server';
import { trackEvent } from '@/lib/analytics';
import { memoryRateLimit } from '@/lib/auth/rate-limit';

const ALLOWED_TYPES = new Set(['PAGE_VIEW', 'PROJECT_VIEW', 'BLOG_VIEW', 'CONTACT_SUBMIT']);

/**
 * Privacy-conscious analytics beacon endpoint.
 * Accepts a tiny JSON payload; stores no IP or user agent.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      type?: string;
      path?: string;
      locale?: string;
      visitorId?: string;
      referrer?: string;
    };

    if (!body.type || !ALLOWED_TYPES.has(body.type) || typeof body.path !== 'string' || !body.path.startsWith('/')) {
      return new NextResponse(null, { status: 400 });
    }

    const visitorId = typeof body.visitorId === 'string' ? body.visitorId.slice(0, 64) : 'anon';
    if (!memoryRateLimit(`track:${visitorId}`, 60, 60_000)) {
      return new NextResponse(null, { status: 429 });
    }

    await trackEvent({
      type: body.type as 'PAGE_VIEW',
      path: body.path,
      locale: typeof body.locale === 'string' ? body.locale.slice(0, 8) : null,
      visitorId,
      referrer: typeof body.referrer === 'string' ? body.referrer.slice(0, 300) : null,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 400 });
  }
}
