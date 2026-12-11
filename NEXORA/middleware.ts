import { NextRequest, NextResponse } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from '@/lib/i18n/routing';

const intlMiddleware = createIntlMiddleware(routing);

const SESSION_COOKIE = 'nexora_session';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The admin area is not localized. The middleware performs a cheap
  // cookie-presence check; the authoritative database-backed session
  // validation happens in the admin dashboard layout (server component).
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (pathname !== '/admin/login' && !request.cookies.get(SESSION_COOKIE)) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  // Skip API routes, Next internals and all files that contain a dot
  // (favicon.ico, images, robots.txt, sitemap.xml, ...).
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
