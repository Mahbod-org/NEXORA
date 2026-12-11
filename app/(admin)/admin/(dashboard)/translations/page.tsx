import { promises as fs } from 'node:fs';
import path from 'node:path';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { TranslationsEditor } from './translations-editor';

export const dynamic = 'force-dynamic';

/** Manage the interface translations stored in the message catalogs. */
export default async function AdminTranslationsPage() {
  await requireUser(['ADMIN']);

  const [en, fa] = await Promise.all([
    fs.readFile(path.join(process.cwd(), 'messages', 'en.json'), 'utf8'),
    fs.readFile(path.join(process.cwd(), 'messages', 'fa.json'), 'utf8'),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Translations"
        description="Interface labels for every language. Rows highlighted in amber are missing a Persian translation."
      />
      <TranslationsEditor
        en={JSON.parse(en) as Record<string, unknown>}
        fa={JSON.parse(fa) as Record<string, unknown>}
      />
    </>
  );
}
