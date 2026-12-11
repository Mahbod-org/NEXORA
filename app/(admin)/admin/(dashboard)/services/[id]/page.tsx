import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { ServiceForm } from '../service-form';
import { routing } from '@/lib/i18n/routing';
import { mediaSrc } from '@/lib/storage';
import { toDatetimeLocal } from '@/lib/content-helpers';

export const dynamic = 'force-dynamic';

export default async function EditServicePage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser(['ADMIN', 'EDITOR']);

  const service = await prisma.service.findUnique({
    where: { id: params.id },
    include: { translations: true, coverImage: true },
  });
  if (!service) notFound();

  const defaultValues = {
    slug: service.slug,
    status: service.status,
    featured: service.featured,
    sortOrder: service.sortOrder,
    icon: service.icon ?? 'code',
    coverImageId: service.coverImage
      ? { id: service.coverImage.id, url: mediaSrc(service.coverImage) }
      : null,
    publishedAt: toDatetimeLocal(service.publishedAt),
    scheduledAt: toDatetimeLocal(service.scheduledAt),
    translations: Object.fromEntries(
      routing.locales.map((locale) => {
        const translation = service.translations.find((t) => t.locale === locale);
        return [
          locale,
          translation
            ? {
                title: translation.title,
                description: translation.description,
                features: translation.features,
                metaTitle: translation.metaTitle ?? '',
                metaDescription: translation.metaDescription ?? '',
              }
            : {
                title: '',
                description: '',
                features: [] as string[],
                metaTitle: '',
                metaDescription: '',
              },
        ];
      })
    ),
  };

  return (
    <>
      <AdminPageHeader
        title={`Edit: ${defaultValues.translations.en?.title || service.slug}`}
        description="Changes are visible on the site immediately after saving."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <ServiceForm id={service.id} defaultValues={defaultValues} />
      </div>
    </>
  );
}
