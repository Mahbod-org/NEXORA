import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { MediaManager } from './media-manager';
import { mediaSrc, storageDriver } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/** Media library (uploads, previews, deletion). */
export default async function AdminMediaPage() {
  await requireUser(['ADMIN', 'EDITOR']);

  return (
    <>
      <AdminPageHeader
        title="Media library"
        description={`Storage driver: ${storageDriver().toUpperCase()} — configure S3-compatible storage with STORAGE_DRIVER=s3 in .env.`}
      />
      <MediaManager />
    </>
  );
}
