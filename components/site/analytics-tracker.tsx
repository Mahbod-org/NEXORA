'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

/** Random per-session visitor id — lives only in sessionStorage, never a cookie. */
function getVisitorId(): string {
  try {
    const KEY = 'nexora-vid';
    let id = window.sessionStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.sessionStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return 'anonymous';
  }
}

/**
 * Privacy-conscious page-view beacon. Sends a tiny JSON payload to
 * /api/analytics/track on every route change. No IP, no cookies, no PII.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const locale = useLocale();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || last.current === pathname) return;
    last.current = pathname;

    const payload = JSON.stringify({
      type: 'PAGE_VIEW',
      path: pathname,
      locale,
      visitorId: getVisitorId(),
      referrer: document.referrer || undefined,
    });

    function send() {
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/analytics/track', new Blob([payload], { type: 'application/json' }));
        } else {
          void fetch('/api/analytics/track', { method: 'POST', body: payload, keepalive: true });
        }
      } catch {
        // analytics must never break the page
      }
    }

    const timer = window.setTimeout(send, 600);
    return () => window.clearTimeout(timer);
  }, [pathname, locale]);

  return null;
}
