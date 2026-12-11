'use server';

import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';

const STATUSES = ['NEW', 'READ', 'REPLIED', 'ARCHIVED'] as const;
type MessageStatus = (typeof STATUSES)[number];

export async function updateMessageStatus(id: string, status: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage messages.');
  }
  if (!STATUSES.includes(status as MessageStatus)) {
    return fail('Invalid status.');
  }
  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { status: status as MessageStatus },
    });
    await logActivity(user.id, 'message.status', {
      entityType: 'ContactMessage',
      entityId: id,
      metadata: { status },
    });
    return ok();
  } catch {
    return fail('Could not update the message.');
  }
}

export async function saveMessageNotes(id: string, notes: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage messages.');
  }
  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { adminNotes: notes.slice(0, 2000) || null },
    });
    return ok();
  } catch {
    return fail('Could not save the notes.');
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (user.role.name !== 'ADMIN' && user.role.name !== 'EDITOR') {
    return fail('You do not have permission to manage messages.');
  }
  try {
    await prisma.contactMessage.delete({ where: { id } });
    await logActivity(user.id, 'message.delete', {
      entityType: 'ContactMessage',
      entityId: id,
    });
    return ok();
  } catch {
    return fail('Could not delete the message.');
  }
}
