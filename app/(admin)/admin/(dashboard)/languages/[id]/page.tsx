import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { LanguageForm } from '../language-form';

export const dynamic = 'force-dynamic';

export default async function EditLanguagePage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser(['ADMIN']);

  const language = await prisma.language.findUnique({ where: { id: params.id } });
  if (!language) notFound();

  const defaultValues = {
    code: language.code,
    name: language.name,
    nativeName: language.nativeName,
    dir: language.dir,
    sortOrder: language.sortOrder,
    isActive: language.isActive,
    isDefault: language.isDefault,
  };

  return (
    <>
      <AdminPageHeader title={`Edit language: ${language.name}`} />
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <LanguageForm id={language.id} defaultValues={defaultValues} />
      </div>
    </>
  );
}
