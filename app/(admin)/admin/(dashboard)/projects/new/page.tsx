import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { ProjectForm } from '../project-form';
import { routing } from '@/lib/i18n/routing';
import { toDatetimeLocal } from '@/lib/content-helpers';

export const dynamic = 'force-dynamic';

export default async function NewProjectPage() {
  await requireUser(['ADMIN', 'EDITOR']);

  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { translations: true },
    }),
    prisma.tag.findMany({ include: { translations: true } }),
  ]);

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
    slug: '',
    status: 'DRAFT',
    featured: false,
    sortOrder: 0,
    liveUrl: '',
    repositoryUrl: '',
    technologies: [] as string[],
    categoryId: '',
    tagIds: [] as string[],
    coverImageId: null,
    publishedAt: '',
    scheduledAt: '',
    translations: Object.fromEntries(
      routing.locales.map((locale) => [
        locale,
        { title: '', excerpt: '', content: '', metaTitle: '', metaDescription: '' },
      ])
    ),
  };

  return (
    <>
      <AdminPageHeader
        title="New project"
        description="Fill in the general settings and at least one language version."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <ProjectForm
          id={null}
          defaultValues={defaultValues}
          categories={categoryOptions}
          tags={tagOptions}
        />
      </div>
    </>
  );
}
