'use server';

import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { deleteStoredFile } from '@/lib/storage';
import { fail, ok, type ActionResult } from '@/lib/action-result';

export async function deleteMedia(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage media.');
  }
  try {
    const media = await prisma.media.delete({ where: { id } });
    await deleteStoredFile(media.storage, media.path);
    await logActivity(user.id, 'media.delete', {
      entityType: 'Media',
      entityId: id,
      metadata: { filename: media.filename },
    });
    return ok();
  } catch {
    return fail('Could not delete this file.');
  }
}
