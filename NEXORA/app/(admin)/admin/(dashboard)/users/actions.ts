'use server';

import prisma from '@/lib/db';
import { userCreateInput, userUpdateInput } from '@/lib/validations/auth';
import { requireUser } from '@/lib/auth/session';
import { canManageUsers } from '@/lib/auth/rbac';
import { hashPassword } from '@/lib/auth/password';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';

export async function saveUser(id: string | null, raw: unknown): Promise<ActionResult> {
  const actor = await requireUser();
  if (!canManageUsers(actor.role.name)) {
    return fail('Only administrators can manage users.');
  }

  // create vs update
  const parsed = id
    ? userUpdateInput.safeParse(raw)
    : userCreateInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  try {
    if (id) {
      const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
      if (!target) return fail('User not found.');
      // safety: never demote/deactivate the last active administrator
      if (target.role.name === 'ADMIN') {
        const admins = await prisma.user.count({
          where: { role: { name: 'ADMIN' }, isActive: true },
        });
        const stillAdmin = data.roleId === target.roleId && data.isActive;
        if (admins <= 1 && !stillAdmin) {
          return fail('Cannot demote or disable the last active administrator.');
        }
      }
      await prisma.user.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          roleId: data.roleId,
          isActive: data.isActive,
          ...(data.password ? { passwordHash: await hashPassword(data.password) } : {}),
        },
      });
      await logActivity(actor.id, 'user.update', { entityType: 'User', entityId: id });
      return ok(id);
    }

    const created = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        // in the create branch the password is required by userCreateInput
        passwordHash: await hashPassword(
          (data as { password: string }).password
        ),
        roleId: data.roleId,
        isActive: data.isActive,
      },
    });
    await logActivity(actor.id, 'user.create', {
      entityType: 'User',
      entityId: created.id,
      metadata: { email: created.email },
    });
    return ok(created.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This email is already registered.', { email: 'This email is already in use.' });
    }
    console.error('[users] save failed', error);
    return fail('Could not save the user.');
  }
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const actor = await requireUser();
  if (!canManageUsers(actor.role.name)) {
    return fail('Only administrators can manage users.');
  }
  if (actor.id === id) {
    return fail('You cannot delete your own account while signed in.');
  }
  try {
    const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (target?.role.name === 'ADMIN') {
      const admins = await prisma.user.count({
        where: { role: { name: 'ADMIN' }, isActive: true },
      });
      if (admins <= 1) return fail('Cannot delete the last active administrator.');
    }
    await prisma.user.delete({ where: { id } });
    await logActivity(actor.id, 'user.delete', { entityType: 'User', entityId: id });
    return ok();
  } catch {
    return fail('Could not delete this user.');
  }
}
