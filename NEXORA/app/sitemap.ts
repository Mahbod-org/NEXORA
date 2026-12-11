import type { MetadataRoute } from 'next';
import prisma from '@/lib/db';
import { routing } from '@/lib/i18n/routing';
import { siteUrl } from '@/lib/utils';

// Read published content from the database on every request.
export const dynamic = 'force-dynamic';

type SitemapEntry = MetadataRoute.Sitemap[number];

function entry(path: string, lastModified: Date): SitemapEntry {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = `${siteUrl()}/${locale}${path}`;
  }
  return {
    url: languages[routing.defaultLocale],
    lastModified,
    alternates: { languages },
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  };
}

/** XML sitemap with hreflang alternates for every localized URL. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    '',
    '/about',
    '/services',
    '/projects',
    '/blog',
    '/contact',
    '/privacy',
    '/terms',
  ].map((path) => entry(path, now));

  try {
    const [projects, posts] = await Promise.all([
      prisma.project.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
    ]);
    for (const project of projects) {
      entries.push(entry(`/projects/${project.slug}`, project.updatedAt));
    }
    for (const post of posts) {
      entries.push(entry(`/blog/${post.slug}`, post.updatedAt));
    }
  } catch {
    // Database unavailable: still serve the static routes above.
  }

  return entries;
}
