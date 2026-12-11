import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Markdown } from '@/components/site/markdown';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { JsonLd, articleSchema, breadcrumbSchema } from '@/components/seo/json-ld';
import { buildMetadata } from '@/lib/seo';
import { getPostBySlug, registerPostView } from '@/lib/queries';
import { isLocale } from '@/lib/i18n/config';
import { Link } from '@/lib/i18n/navigation';
import { formatDate, siteUrl, truncate } from '@/lib/utils';

type PageProps = { params: { locale: string; slug: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = params;
  const post = await getPostBySlug(locale, slug);
  if (!post) {
    return buildMetadata({
      locale,
      title: 'Article',
      description: '',
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }
  return buildMetadata({
    locale,
    title: post.title,
    description: post.excerpt ?? truncate(post.content.replace(/[#*`>\-]/g, ''), 150),
    path: `/blog/${slug}`,
    type: 'article',
    image: post.coverUrl,
    publishedTime: (post.publishedAt ?? post.createdAt).toISOString(),
    modifiedTime: post.createdAt.toISOString(),
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const post = await getPostBySlug(locale, slug);
  if (!post) notFound();

  await registerPostView(post.id, `/${locale}/blog/${slug}`, locale);

  const t = await getTranslations({ locale, namespace: 'common' });
  const publishedAt = post.publishedAt ?? post.createdAt;

  return (
    <article className="section">
      <div className="container-x max-w-3xl">
        <Breadcrumbs
          items={[
            { label: t('breadcrumbHome'), href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: post.title },
          ]}
        />

        <header className="mt-6">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
            {post.title}
          </h1>
          {post.excerpt ? <p className="mt-4 text-lg leading-8 text-muted">{post.excerpt}</p> : null}
          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <time dateTime={publishedAt.toISOString()}>{formatDate(publishedAt, locale)}</time>
            </span>
            {post.authorName ? (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4" aria-hidden="true" />
                {t('by', { author: post.authorName })}
              </span>
            ) : null}
            {post.readingMinutes ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {t('readingTime', { minutes: post.readingMinutes })}
              </span>
            ) : null}
          </div>
        </header>

        {post.coverUrl ? (
          <div className="mt-8 overflow-hidden rounded-xl border border-border shadow-card">
            <div className="relative aspect-[16/8]">
              <Image
                src={post.coverUrl}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        <div className="mt-10">
          <Markdown text={post.content} />
        </div>

        {post.tags.length > 0 ? (
          <div className="mt-10 flex flex-wrap gap-2 border-t border-border/60 pt-6">
            {post.tags.map((tag) => (
              <Badge key={tag.slug} variant="default">
                #{tag.name}
              </Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-12 border-t border-border/60 pt-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            <ArrowLeft className="h-4 w-4 rtl:hidden" aria-hidden="true" />
            <ArrowLeft className="hidden h-4 w-4 -scale-x-100 rtl:block" aria-hidden="true" />
            {t('backToBlog')}
          </Link>
        </div>
      </div>

      <JsonLd
        data={articleSchema({
          siteUrl: siteUrl(),
          url: `${siteUrl()}/${locale}/blog/${slug}`,
          title: post.title,
          description: post.excerpt ?? '',
          publishedAt: publishedAt.toISOString(),
          modifiedAt: post.createdAt.toISOString(),
          authorName: post.authorName ?? 'NEXORA',
        })}
      />
      <JsonLd
        data={breadcrumbSchema({
          siteUrl: siteUrl(),
          items: [
            { name: t('breadcrumbHome'), path: `/${locale}` },
            { name: 'Blog', path: `/${locale}/blog` },
            { name: post.title, path: `/${locale}/blog/${slug}` },
          ],
        })}
      />
    </article>
  );
}
