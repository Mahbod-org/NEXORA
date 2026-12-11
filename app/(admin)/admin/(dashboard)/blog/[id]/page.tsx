import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { PostForm } from '../post-form';
import { routing } from '@/lib/i18n/routing';
import { toDatetimeLocal } from '@/lib/content-helpers';
import { mediaSrc } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function EditPostPage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser(['ADMIN', 'EDITOR']);

  const [post, categories, tags] = await Promise.all([
    prisma.blogPost.findUnique({
      where: { id: params.id },
      include: { translations: true, tags: true, coverImage: true },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { translations: true },
    }),
    prisma.tag.findMany({ include: { translations: true } }),
  ]);

  if (!post) notFound();

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label:
      category.translations.find((t) => t.locale === 'en')?.name ??
      category.translations[0]?.name ??
      category.slug,
  }));
  const tagOptions = tags.map((tag) => ({
    value: tag.id,
    label:
      tag.translations.find((t) => t.locale === 'en')?.name ??
      tag.translations[0]?.name ??
      tag.slug,
  }));

  const defaultValues = {
    slug: post.slug,
    status: post.status,
    featured: post.featured,
    categoryId: post.categoryId ?? '',
    tagIds: post.tags.map((tag) => tag.id),
    coverImageId: post.coverImage
      ? { id: post.coverImage.id, url: mediaSrc(post.coverImage) }
      : null,
    publishedAt: toDatetimeLocal(post.publishedAt),
    scheduledAt: toDatetimeLocal(post.scheduledAt),
    translations: Object.fromEntries(
      routing.locales.map((locale) => {
        const translation = post.translations.find((t) => t.locale === locale);
        return [
          locale,
          translation
            ? {
                title: translation.title,
                excerpt: translation.excerpt ?? '',
                content: translation.content,
                metaTitle: translation.metaTitle ?? '',
                metaDescription: translation.metaDescription ?? '',
              }
            : { title: '', excerpt: '', content: '', metaTitle: '', metaDescription: '' },
        ];
      })
    ),
  };

  return (
    <>
      <AdminPageHeader
        title={`Edit: ${defaultValues.translations.en?.title || post.slug}`}
        description="Changes are visible on the site immediately after saving."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <PostForm
          id={post.id}
          defaultValues={defaultValues}
          categories={categoryOptions}
          tags={tagOptions}
        />
      </div>
    </>
  );
}
