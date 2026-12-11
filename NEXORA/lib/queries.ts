import prisma from '@/lib/db';
import { trackEvent } from '@/lib/analytics';
import { mediaSrc } from '@/lib/storage';

/**
 * Content is public when published and due, or scheduled with a due date
 * (scheduled content goes live automatically once scheduledAt passes).
 */
function publishedWhere() {
  const now = new Date();
  return {
    OR: [
      { status: 'PUBLISHED' as const, publishedAt: { lte: now } },
      { status: 'SCHEDULED' as const, scheduledAt: { lte: now } },
    ],
  };
}

/** Pick the translation for a locale (or the default-locale fallback). */
function tr<T extends { locale: string }>(translations: T[], locale: string): T | undefined {
  return translations.find((t) => t.locale === locale);
}

export type PublicService = {
  id: string;
  slug: string;
  icon: string | null;
  title: string;
  description: string;
  features: string[];
};

export async function getServices(locale: string): Promise<PublicService[]> {
  const rows = await prisma.service.findMany({
    where: publishedWhere(),
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: { translations: true },
  });
  return rows
    .map((row) => {
      const t = tr(row.translations, locale) ?? tr(row.translations, 'en');
      if (!t) return null;
      return {
        id: row.id,
        slug: row.slug,
        icon: row.icon,
        title: t.title,
        description: t.description,
        features: t.features,
      };
    })
    .filter((s): s is PublicService => s !== null);
}

export type PublicProject = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  technologies: string[];
  liveUrl: string | null;
  repositoryUrl: string | null;
  featured: boolean;
  createdAt: Date;
};

export async function getProjects(
  locale: string,
  opts: { featuredOnly?: boolean; limit?: number } = {}
): Promise<PublicProject[]> {
  const rows = await prisma.project.findMany({
    where: { ...publishedWhere(), ...(opts.featuredOnly ? { featured: true } : {}) },
    orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    ...(opts.limit ? { take: opts.limit } : {}),
    include: { translations: true, coverImage: true },
  });
  return rows
    .map((row) => {
      const t = tr(row.translations, locale) ?? tr(row.translations, 'en');
      if (!t) return null;
      return {
        id: row.id,
        slug: row.slug,
        title: t.title,
        excerpt: t.excerpt,
        coverUrl: row.coverImage ? mediaSrc(row.coverImage) : null,
        technologies: row.technologies,
        liveUrl: row.liveUrl,
        repositoryUrl: row.repositoryUrl,
        featured: row.featured,
        createdAt: row.createdAt,
      };
    })
    .filter((p): p is PublicProject => p !== null);
}

export async function getProjectBySlug(
  locale: string,
  slug: string
): Promise<
  | (PublicProject & {
      content: string;
      category: { slug: string; name: string } | null;
      tags: { slug: string; name: string }[];
    })
  | null
> {
  const row = await prisma.project.findUnique({
    where: { slug },
    include: {
      translations: true,
      coverImage: true,
      category: { include: { translations: true } },
      tags: { include: { translations: true } },
    },
  });
  if (!row) return null;
  const t = tr(row.translations, locale) ?? tr(row.translations, 'en');
  if (!t) return null;
  const isDue =
    row.status === 'PUBLISHED'
      ? (row.publishedAt ?? row.createdAt) <= new Date()
      : row.status === 'SCHEDULED' && (row.scheduledAt ?? new Date(0)) <= new Date();
  if (!isDue) return null;

  const category = row.category
    ? {
        slug: row.category.slug,
        name:
          tr(row.category.translations, locale)?.name ??
          tr(row.category.translations, 'en')?.name ??
          row.category.slug,
      }
    : null;

  return {
    id: row.id,
    slug: row.slug,
    title: t.title,
    excerpt: t.excerpt,
    content: t.content,
    coverUrl: row.coverImage ? mediaSrc(row.coverImage) : null,
    technologies: row.technologies,
    liveUrl: row.liveUrl,
    repositoryUrl: row.repositoryUrl,
    featured: row.featured,
    createdAt: row.createdAt,
    category,
    tags: row.tags.map((tag) => ({
      slug: tag.slug,
      name: tr(tag.translations, locale)?.name ?? tr(tag.translations, 'en')?.name ?? tag.slug,
    })),
  };
}

export type PublicPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  readingMinutes: number | null;
  publishedAt: Date;
  createdAt: Date;
};

export async function getPosts(
  locale: string,
  opts: { featuredOnly?: boolean; limit?: number } = {}
): Promise<PublicPost[]> {
  const rows = await prisma.blogPost.findMany({
    where: { ...publishedWhere(), ...(opts.featuredOnly ? { featured: true } : {}) },
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    ...(opts.limit ? { take: opts.limit } : {}),
    include: { translations: true, coverImage: true },
  });
  return rows
    .map((row) => {
      const t = tr(row.translations, locale) ?? tr(row.translations, 'en');
      if (!t) return null;
      return {
        id: row.id,
        slug: row.slug,
        title: t.title,
        excerpt: t.excerpt,
        coverUrl: row.coverImage ? mediaSrc(row.coverImage) : null,
        readingMinutes: row.readingMinutes,
        publishedAt: row.publishedAt ?? row.createdAt,
        createdAt: row.createdAt,
      };
    })
    .filter((p): p is PublicPost => p !== null);
}

export async function getPostBySlug(
  locale: string,
  slug: string
): Promise<
  | (PublicPost & {
      content: string;
      authorName: string | null;
      tags: { slug: string; name: string }[];
    })
  | null
> {
  const row = await prisma.blogPost.findUnique({
    where: { slug },
    include: {
      translations: true,
      coverImage: true,
      author: true,
      tags: { include: { translations: true } },
    },
  });
  if (!row) return null;
  const t = tr(row.translations, locale) ?? tr(row.translations, 'en');
  if (!t) return null;
  const isDue =
    row.status === 'PUBLISHED'
      ? (row.publishedAt ?? row.createdAt) <= new Date()
      : row.status === 'SCHEDULED' && (row.scheduledAt ?? new Date(0)) <= new Date();
  if (!isDue) return null;

  return {
    id: row.id,
    slug: row.slug,
    title: t.title,
    excerpt: t.excerpt,
    content: t.content,
    coverUrl: row.coverImage ? mediaSrc(row.coverImage) : null,
    readingMinutes: row.readingMinutes,
    publishedAt: row.publishedAt ?? row.createdAt,
    createdAt: row.createdAt,
    authorName: row.author?.name ?? null,
    tags: row.tags.map((tag) => ({
      slug: tag.slug,
      name: tr(tag.translations, locale)?.name ?? tr(tag.translations, 'en')?.name ?? tag.slug,
    })),
  };
}

export type PublicTestimonial = {
  id: string;
  authorName: string;
  authorRole: string;
  company: string | null;
  quote: string;
  rating: number;
  avatarUrl: string | null;
};

export async function getTestimonials(locale: string): Promise<PublicTestimonial[]> {
  const rows = await prisma.testimonial.findMany({
    where: publishedWhere(),
    orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }],
    include: { translations: true },
  });
  return rows
    .map((row) => {
      const t = tr(row.translations, locale) ?? tr(row.translations, 'en');
      if (!t) return null;
      return {
        id: row.id,
        authorName: t.authorName,
        authorRole: t.authorRole,
        company: t.company,
        quote: t.quote,
        rating: row.rating,
        avatarUrl: row.avatarUrl,
      };
    })
    .filter((t): t is PublicTestimonial => t !== null);
}

/** Fire-and-forget view counter + analytics event for a project. */
export async function registerProjectView(
  projectId: string,
  path: string,
  locale: string
): Promise<void> {
  void trackEvent({ type: 'PROJECT_VIEW', path, locale: locale || null, entityId: projectId });
  await prisma.project
    .update({ where: { id: projectId }, data: { viewCount: { increment: 1 } } })
    .catch(() => undefined);
}

/** Fire-and-forget view counter + analytics event for a blog post. */
export async function registerPostView(
  postId: string,
  path: string,
  locale: string
): Promise<void> {
  void trackEvent({ type: 'BLOG_VIEW', path, locale: locale || null, entityId: postId });
  await prisma.blogPost
    .update({ where: { id: postId }, data: { viewCount: { increment: 1 } } })
    .catch(() => undefined);
}
