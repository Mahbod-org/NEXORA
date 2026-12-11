import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { TestimonialForm } from '../testimonial-form';
import { routing } from '@/lib/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function NewTestimonialPage() {
  await requireUser(['ADMIN', 'EDITOR']);

  const defaultValues = {
    status: 'DRAFT',
    featured: false,
    rating: 5,
    sortOrder: 0,
    avatarUrl: '',
    publishedAt: '',
    scheduledAt: '',
    translations: Object.fromEntries(
      routing.locales.map((locale) => [
        locale,
        { authorName: '', authorRole: '', company: '', quote: '' },
      ])
    ),
  };

  return (
    <>
      <AdminPageHeader
        title="New testimonial"
        description="Prefer real client feedback - sample quotes are marked as sample content in the UI."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <TestimonialForm id={null} defaultValues={defaultValues} />
      </div>
    </>
  );
}
