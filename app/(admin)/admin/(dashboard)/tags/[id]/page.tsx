import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { TagForm } from '../tag-form';
import { routing } from '@/lib/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function EditTagPage({ params }: { params: { id: string } }) {
  await requireUser(['ADMIN', 'EDITOR']);

  const tag = await prisma.tag.findUnique({
    where: { id: params.id },
    include: { translations: true },
  });
  if (!tag) notFound();

  const defaultValues = {
    slug: tag.slug,
    translations: Object.fromEntries(
      routing.locales.map((locale) => {
        const translation = tag.translations.find((t) => t.locale === locale);
        return [locale, translation ? { name: translation.name } : { name: '' }];
      })
    ),
  };

  return (
    <>
      <AdminPageHeader title={`Edit tag: ${defaultValues.translations.en?.name ?? tag.slug}`} />
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <TagForm id={tag.id} defaultValues={defaultValues} />
      </div>
    </>
  );
}
