'use server';

import prisma from '@/lib/db';
import { z } from 'zod';
import { requireUser } from '@/lib/auth/session';
import { canManageSettings } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';

const languageInput = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Use an ISO 639-1 code such as en or fa'),
  name: z.string().trim().min(2).max(60),
  nativeName: z.string().trim().min(2).max(60),
  dir: z.enum(['ltr', 'rtl']),
  isActive: z.boolean().default(true),
  isDefault: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(99).default(0),
});

export async function saveLanguage(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageSettings(user.role.name)) {
    return fail('Only administrators can manage languages.');
  }

  const parsed = languageInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  try {
    if (data.isDefault) {
      await prisma.language.updateMany({ data: { isDefault: false } });
    }
    const language = id
      ? await prisma.language.update({ where: { id }, data })
      : await prisma.language.create({ data });

    await logActivity(user.id, id ? 'language.update' : 'language.create', {
      entityType: 'Language',
      entityId: language.id,
      metadata: { code: data.code },
    });
    return ok(language.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This language code already exists.', { code: 'This code already exists.' });
    }
    console.error('[languages] save failed', error);
    return fail('Could not save the language.');
  }
}

export async function deleteLanguage(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageSettings(user.role.name)) {
    return fail('Only administrators can manage languages.');
  }
  try {
    const language = await prisma.language.delete({ where: { id } });
    await logActivity(user.id, 'language.delete', {
      entityType: 'Language',
      entityId: id,
      metadata: { code: language.code },
    });
    return ok();
  } catch {
    return fail('Could not delete this language.');
  }
}
