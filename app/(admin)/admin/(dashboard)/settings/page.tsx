import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { AdminForm, type FormSection } from '@/components/admin/form/admin-form';
import { getSiteSettings } from '@/lib/settings';
import { saveSiteSettings } from './actions';

export const dynamic = 'force-dynamic';

const fields: FormSection['fields'] = [
  { name: 'siteName', label: 'Site name', type: 'text', required: true },
  { name: 'ownerName', label: 'Owner name', type: 'text', required: true },
  { name: 'email', label: 'Contact email', type: 'email', required: true },
  { name: 'phone', label: 'Phone (optional)', type: 'text' },
  { name: 'tagline.en', label: 'Tagline (EN)', type: 'text' },
  { name: 'tagline.fa', label: 'Tagline (FA)', type: 'text' },
  { name: 'location.en', label: 'Location (EN)', type: 'text' },
  { name: 'location.fa', label: 'Location (FA)', type: 'text' },
  { name: 'socials.github', label: 'GitHub URL', type: 'url' },
  { name: 'socials.linkedin', label: 'LinkedIn URL', type: 'url' },
  { name: 'socials.twitter', label: 'Twitter / X URL', type: 'url' },
  { name: 'socials.telegram', label: 'Telegram URL', type: 'url' },
];

/** Website identity settings (name, owner, contact, socials). */
export default async function AdminSettingsPage() {
  await requireUser(['ADMIN']);
  const site = await getSiteSettings();

  const defaultValues = {
    siteName: site.siteName,
    ownerName: site.ownerName,
    email: site.email,
    phone: site.phone,
    'tagline.en': site.tagline.en,
    'tagline.fa': site.tagline.fa,
    'location.en': site.location.en,
    'location.fa': site.location.fa,
    'socials.github': site.socials.github,
    'socials.linkedin': site.socials.linkedin,
    'socials.twitter': site.socials.twitter,
    'socials.telegram': site.socials.telegram,
  };

  return (
    <>
      <AdminPageHeader
        title="Website settings"
        description="Identity and contact information shown across the site (header, footer, contact page)."
      />
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <AdminForm
          sections={[{ title: 'General', fields }]}
          defaultValues={defaultValues}
          action={saveSiteSettings}
          submitLabel="Save settings"
        />
      </div>
    </>
  );
}
