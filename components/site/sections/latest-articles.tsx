import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { SectionHeading } from './section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import type { PublicPost } from '@/lib/queries';
import { Link } from '@/lib/i18n/navigation';
import { formatDate } from '@/lib/utils';

/** Latest blog articles list fed by published posts from the database. */
export async function LatestArticles({
  posts,
  showAllLink = true,
}: {
  posts: PublicPost[];
  showAllLink?: boolean;
}) {
  const t = await getTranslations('sections.blog');
  const tCommon = await getTranslations('common');

  return (
    <section className="section border-t border-border/60" aria-labelledby="blog-title">
      <div className="container-x">
        <SectionHeading
          namespace="sections.blog"
          action={
            showAllLink ? (
              <Link href="/blog" className="text-sm text-primary">
                {t('viewAll')} →
              </Link>
            ) : undefined
          }
        />
        {posts.length === 0 ? (
          <EmptyState
            title={tCommon('emptyBlogTitle')}
            description={tCommon('emptyBlogDescription')}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <Link href={`/blog/${post.slug}`} aria-label={post.title}>
                  <div className="relative aspect-[16/9] overflow-hidden bg-elevated">
                    {post.coverUrl ? (
                      <Image
                        src={post.coverUrl}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-accent-gradient opacity-90 p-5 text-center font-mono text-sm text-white/90">
                        {post.title}
                      </div>
                    )}
                  </div>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2 flex items-center gap-2 text-xs text-muted">
                    <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>
                      {formatDate(post.publishedAt ?? post.createdAt, 'en')}
                    </time>
                    {post.readingMinutes ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{tCommon('readingTime', { minutes: post.readingMinutes })}</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="mb-2 text-lg font-semibold leading-7 text-foreground">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition-colors hover:text-primary"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  {post.excerpt ? (
                    <p className="line-clamp-3 text-sm leading-6 text-muted">{post.excerpt}</p>
                  ) : null}
                  <div className="mt-auto pt-4">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-sm font-medium text-primary transition-colors hover:text-primary-hover"
                    >
                      {tCommon('readMore')} →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
