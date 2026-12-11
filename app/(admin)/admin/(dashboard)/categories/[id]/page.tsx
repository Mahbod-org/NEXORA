import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { CategoryForm } from '../category-form';
import { routing } from '@/lib/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function EditCategoryPage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser(['ADMIN', 'EDITOR']);

  const category = await prisma.category.findUnique({
    where: { id: params.id },
    include: { translations: true },
  });
  if (!category) notFound();

  const defaultValues = {
    slug: category.slug,
    sortOrder: category.sortOrder,
    translations: Object.fromEntries(
      routing.locales.map((locale) => {
        const translation = category.translations.find((t) => t.locale === locale);
        return [
          locale,
          translation
            ? { name: translation.name, description: translation.description ?? '' }
            : { name: '', description: '' },
        ];
      })
    ),
  };

  return (
    <>
      <AdminPageHeader
        title={`Edit: ${defaultValues.translations.en?.name ?? category.slug}`}
        description="Categories are shared between projects and blog posts."
      />
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <CategoryForm id={category.id} defaultValues={defaultValues} />
      </div>
    </>
  );
}
