'use server';

import prisma from '@/lib/db';
import { tagInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';
import { translationRows } from '@/lib/content-helpers';

type TagTranslation = { name: string };

export async function saveTag(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage tags.');
  }

  const parsed = tagInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const translations = translationRows<TagTranslation>(
    data.translations as Record<string, TagTranslation | undefined>,
    'name'
  ).map((row) => ({ locale: row.locale, name: row.name }));

  const base = { slug: data.slug };

  try {
    const tag = id
      ? await prisma.tag.update({
          where: { id },
          data: { ...base, translations: { deleteMany: {}, createMany: { data: translations } } },
        })
      : await prisma.tag.create({
          data: { ...base, translations: { createMany: { data: translations } } },
        });

    await logActivity(user.id, id ? 'tag.update' : 'tag.create', {
      entityType: 'Tag',
      entityId: tag.id,
      metadata: { slug: data.slug },
    });
    return ok(tag.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This slug is already in use.', { slug: 'This slug is already in use.' });
    }
    console.error('[tags] save failed', error);
    return fail('Could not save the tag.');
  }
}

export async function deleteTag(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage tags.');
  }
  try {
    await prisma.tag.delete({ where: { id } });
    await logActivity(user.id, 'tag.delete', { entityType: 'Tag', entityId: id });
    return ok();
  } catch {
    return fail('Could not delete this tag.');
  }
}
