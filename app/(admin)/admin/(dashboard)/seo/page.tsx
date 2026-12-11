import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { AdminForm, type FormSection } from '@/components/admin/form/admin-form';
import { getSeoSettings } from '@/lib/settings';
import { saveSeoSettings } from '../settings/actions';

export const dynamic = 'force-dynamic';

const fields: FormSection['fields'] = [
  { name: 'defaultTitle.en', label: 'Default title (EN)', type: 'text', required: true, hint: 'Used as fallback when a page has no dedicated title' },
  { name: 'defaultTitle.fa', label: 'Default title (FA)', type: 'text' },
  {
    name: 'defaultDescription.en',
    label: 'Default description (EN)',
    type: 'textarea',
    rows: 3,
    required: true,
    hint: 'Up to 160 characters',
  },
  { name: 'defaultDescription.fa', label: 'Default description (FA)', type: 'textarea', rows: 3 },
  { name: 'ogImage', label: 'Default OpenGraph image URL', type: 'url', hint: 'Upload an image in the media library and paste its URL' },
  { name: 'googleSiteVerification', label: 'Google site verification code', type: 'text' },
];

/** SEO defaults (titles, descriptions, OpenGraph, verification). */
export default async function AdminSeoPage() {
  await requireUser(['ADMIN']);
  const seo = await getSeoSettings();

  const defaultValues = {
    'defaultTitle.en': seo.defaultTitle.en,
    'defaultTitle.fa': seo.defaultTitle.fa,
    'defaultDescription.en': seo.defaultDescription.en,
    'defaultDescription.fa': seo.defaultDescription.fa,
    ogImage: seo.ogImage,
    googleSiteVerification: seo.googleSiteVerification,
  };

  return (
    <>
      <AdminPageHeader
        title="SEO settings"
        description="Default metadata, OpenGraph and search-engine verification."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <AdminForm
          sections={[{ title: 'Defaults', fields }]}
          defaultValues={defaultValues}
          action={saveSeoSettings}
          submitLabel="Save SEO settings"
        />
      </div>
    </>
  );
}
