import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Pencil, Plus } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { LanguageForm } from './language-form';
import { deleteLanguage } from './actions';

export const dynamic = 'force-dynamic';

/**
 * Language management. NOTE: routing locales are defined in
 * lib/i18n/routing.ts (plus a messages/<locale>.json catalog); this table
 * controls which of the configured languages are active/default and how
 * they appear in the admin overview.
 */
export default async function AdminLanguagesPage() {
  const user = await requireUser();
  if (user.role.name !== 'ADMIN') redirect('/admin?denied=1');

  const languages = await prisma.language.findMany({ orderBy: { sortOrder: 'asc' } });

  return (
    <>
      <AdminPageHeader
        title="Languages"
        description="Active languages of the website. Routing locales are defined in lib/i18n/routing.ts and messages/<locale>.json."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
                <th className="p-4 text-start">Code</th>
                <th className="p-4 text-start">Name</th>
                <th className="p-4 text-start">Direction</th>
                <th className="p-4 text-start">Status</th>
                <th className="p-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {languages.map((language) => (
                <tr
                  key={language.id}
                  className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                >
                  <td className="p-4 font-mono text-foreground">{language.code}</td>
                  <td className="p-4 text-foreground">
                    {language.name} · <span className="text-muted">{language.nativeName}</span>
                  </td>
                  <td className="p-4 uppercase text-muted">{language.dir}</td>
                  <td className="p-4">
                    {language.isDefault ? (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-500">
                        default
                      </span>
                    ) : null}{' '}
                    <span className="text-xs text-muted">
                      {language.isActive ? 'active' : 'inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/languages/${language.id}`}
                        className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                      >
                        <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Link>
                      <DeleteButton action={deleteLanguage} id={language.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="h-fit rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New language
          </h2>
          <LanguageForm id={null} />
        </div>
      </div>
    </>
  );
}
