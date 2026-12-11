import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { TestimonialForm } from '../testimonial-form';
import { toDatetimeLocal } from '@/lib/content-helpers';
import { routing } from '@/lib/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function EditTestimonialPage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser(['ADMIN', 'EDITOR']);

  const testimonial = await prisma.testimonial.findUnique({
    where: { id: params.id },
    include: { translations: true },
  });
  if (!testimonial) notFound();

  const defaultValues = {
    status: testimonial.status,
    featured: testimonial.featured,
    rating: testimonial.rating,
    sortOrder: testimonial.sortOrder,
    avatarUrl: testimonial.avatarUrl ?? '',
    publishedAt: toDatetimeLocal(testimonial.publishedAt),
    scheduledAt: toDatetimeLocal(testimonial.scheduledAt),
    translations: Object.fromEntries(
      routing.locales.map((locale) => {
        const translation = testimonial.translations.find((t) => t.locale === locale);
        return [
          locale,
          translation
            ? {
                authorName: translation.authorName,
                authorRole: translation.authorRole,
                company: translation.company ?? '',
                quote: translation.quote,
              }
            : { authorName: '', authorRole: '', company: '', quote: '' },
        ];
      })
    ),
  };

  return (
    <>
      <AdminPageHeader
        title={`Edit: ${defaultValues.translations.en?.authorName ?? 'testimonial'}`}
        description="Changes are visible on the site immediately after saving."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <TestimonialForm id={testimonial.id} defaultValues={defaultValues} />
      </div>
    </>
  );
}
