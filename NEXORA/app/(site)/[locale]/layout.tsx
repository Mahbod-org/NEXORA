import type { Metadata, Viewport } from 'next';
import { Inter, Vazirmatn } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/lib/i18n/routing';
import { directionOf, isLocale } from '@/lib/i18n/config';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { Header } from '@/components/site/header';
import { Footer } from '@/components/site/footer';
import { SkipLink } from '@/components/site/skip-link';
import { AnalyticsTracker } from '@/components/site/analytics-tracker';
import { buildMetadata } from '@/lib/seo';
import { getNavMenu } from '@/lib/menus';
import '@/app/globals.css';

// Public pages read live content from PostgreSQL on every request.
export const dynamic = 'force-dynamic';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const vazir = Vazirmatn({
  subsets: ['arabic'],
  variable: '--font-vazir',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#050816' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.home' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/',
  });
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const { locale } = params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const [tNav, menu, messages] = await Promise.all([
    getTranslations({ locale, namespace: 'nav' }),
    getNavMenu('HEADER', locale),
    getMessages({ locale }),
  ]);

  const items =
    menu ??
    [
      { href: '/', key: 'home' },
      { href: '/about', key: 'about' },
      { href: '/services', key: 'services' },
      { href: '/projects', key: 'projects' },
      { href: '/blog', key: 'blog' },
      { href: '/contact', key: 'contact' },
    ].map(({ href, key }) => ({
      href,
      label: tNav(key),
      openInNewTab: false,
    }));

  return (
    <html
      lang={locale}
      dir={directionOf(locale)}
      className={`${inter.variable} ${vazir.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-background font-sans">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <NextIntlClientProvider messages={messages}>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-fg"
            >
              <SkipLink />
            </a>
            <Header items={items} />
            <main id="main-content" className="relative">
              {children}
            </main>
            <Footer locale={locale} />
          </NextIntlClientProvider>
        </ThemeProvider>
        <AnalyticsTracker />
      </body>
    </html>
  );
}
