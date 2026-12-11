import type { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { ogLocaleOf } from '@/lib/i18n';
import { siteUrl } from '@/lib/utils';

export type BuildMetadataOptions = {
  locale: string;
  title: string;
  description: string;
  /** Route path AFTER the locale segment, e.g. "/projects" */
  path: string;
  type?: 'website' | 'article';
  image?: string | null;
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
};

/**
 * Build fully localized page metadata: canonical URL, hreflang alternates,
 * OpenGraph/Twitter cards and JSON-LD friendly structure.
 */
export function buildMetadata(opts: BuildMetadataOptions): Metadata {
  const base = siteUrl();
  const cleanPath = opts.path === '/' ? '' : opts.path;
  const canonical = `${base}/${opts.locale}${cleanPath}`;

  const languages: Record<string, string> = {
    'x-default': `${base}/${routing.defaultLocale}${cleanPath}`,
  };
  for (const locale of routing.locales) {
    languages[locale] = `${base}/${locale}${cleanPath}`;
  }

  const metadata: Metadata = {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical,
      languages,
    },
    ...(opts.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: canonical,
      siteName: 'NEXORA',
      locale: ogLocaleOf(opts.locale),
      type: opts.type === 'article' ? 'article' : 'website',
      ...(opts.image ? { images: [opts.image] } : {}),
      ...(opts.type === 'article'
        ? {
        publishedTime: opts.publishedTime,
        modifiedTime: opts.modifiedTime,
      }
    : {}),
    },
    twitter: {
      card: opts.image ? 'summary_large_image' : 'summary',
      title: opts.title,
      description: opts.description,
      ...(opts.image ? { images: [opts.image] } : {}),
    },
  };

  return metadata;
}
