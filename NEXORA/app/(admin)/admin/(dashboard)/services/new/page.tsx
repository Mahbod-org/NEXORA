import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { ServiceForm } from '../service-form';
import { routing } from '@/lib/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function NewServicePage() {
  await requireUser(['ADMIN', 'EDITOR']);

  const defaultValues = {
    slug: '',
    status: 'DRAFT',
    featured: false,
    sortOrder: 0,
    icon: 'code',
    coverImageId: null,
    publishedAt: '',
    scheduledAt: '',
    translations: Object.fromEntries(
      routing.locales.map((locale) => [
        locale,
        { title: '', description: '', features: [] as string[], metaTitle: '', metaDescription: '' },
      ])
    ),
  };

  return (
    <>
      <AdminPageHeader
        title="New service"
        description="Describe what is offered in at least one language."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <ServiceForm id={null} defaultValues={defaultValues} />
      </div>
    </>
  );
}
