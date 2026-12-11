import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Clock } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { buildMetadata } from '@/lib/seo';
import { getPosts } from '@/lib/queries';
import { isLocale } from '@/lib/i18n/config';
import { Link } from '@/lib/i18n/navigation';
import { formatDate } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.blog' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/blog',
  });
}

export default async function BlogPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);

  const [posts, t, tCommon] = await Promise.all([
    getPosts(locale),
    getTranslations({ locale, namespace: 'blog' }),
    getTranslations({ locale, namespace: 'common' }),
  ]);

  return (
    <>
      <PageHeader namespace="blog" />
      <section className="section">
        <div className="container-x max-w-4xl">
          {posts.length === 0 ? (
            <EmptyState title={t('emptyTitle')} description={t('emptyDescription')} />
          ) : (
            <div className="space-y-6">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="group rounded-xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover md:p-8"
                >
                  <div className="mb-2 flex items-center gap-3 text-xs text-muted">
                    <time dateTime={post.publishedAt.toISOString()}>
                      {formatDate(post.publishedAt, locale)}
                    </time>
                    {post.readingMinutes ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {tCommon('readingTime', { minutes: post.readingMinutes })}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="text-xl font-semibold text-foreground transition-colors group-hover:text-primary md:text-2xl">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  {post.excerpt ? (
                    <p className="mt-2 leading-7 text-muted">{post.excerpt}</p>
                  ) : null}
                  <div className="mt-4">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-sm font-medium text-primary transition-colors hover:text-primary-hover"
                    >
                      {tCommon('readMore')} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
