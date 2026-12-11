import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { ProjectForm } from '../project-form';
import { routing } from '@/lib/i18n/routing';
import { toDatetimeLocal } from '@/lib/content-helpers';
import { mediaSrc } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser(['ADMIN', 'EDITOR']);

  const [project, categories, tags] = await Promise.all([
    prisma.project.findUnique({
      where: { id: params.id },
      include: { translations: true, tags: true, coverImage: true },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { translations: true },
    }),
    prisma.tag.findMany({ include: { translations: true } }),
  ]);

  if (!project) notFound();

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
    slug: project.slug,
    status: project.status,
    featured: project.featured,
    sortOrder: project.sortOrder,
    liveUrl: project.liveUrl ?? '',
    repositoryUrl: project.repositoryUrl ?? '',
    technologies: project.technologies,
    categoryId: project.categoryId ?? '',
    tagIds: project.tags.map((tag) => tag.id),
    coverImageId: project.coverImage
      ? { id: project.coverImage.id, url: mediaSrc(project.coverImage) }
      : null,
    publishedAt: toDatetimeLocal(project.publishedAt),
    scheduledAt: toDatetimeLocal(project.scheduledAt),
    translations: Object.fromEntries(
      routing.locales.map((locale) => {
        const translation = project.translations.find((t) => t.locale === locale);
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
        title={`Edit: ${defaultValues.translations.en?.title || project.slug}`}
        description="Changes are visible on the site immediately after saving."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <ProjectForm
          id={project.id}
          defaultValues={defaultValues}
          categories={categoryOptions}
          tags={tagOptions}
        />
      </div>
    </>
  );
}
