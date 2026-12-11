'use server';

import prisma from '@/lib/db';
import { categoryInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';
import { str, translationRows } from '@/lib/content-helpers';

type CategoryTranslation = { name: string; description?: string };

export async function saveCategory(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage categories.');
  }

  const parsed = categoryInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const translations = translationRows<CategoryTranslation>(
    data.translations as Record<string, CategoryTranslation | undefined>,
    'name'
  ).map((row) => ({
    locale: row.locale,
    name: row.name,
    description: str(row.description),
  }));

  const base = { slug: data.slug, sortOrder: data.sortOrder ?? 0 };

  try {
    const category = id
      ? await prisma.category.update({
          where: { id },
          data: { ...base, translations: { deleteMany: {}, createMany: { data: translations } } },
        })
      : await prisma.category.create({
          data: { ...base, translations: { createMany: { data: translations } } },
        });

    await logActivity(user.id, id ? 'category.update' : 'category.create', {
      entityType: 'Category',
      entityId: category.id,
      metadata: { slug: data.slug },
    });
    return ok(category.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This slug is already in use.', { slug: 'This slug is already in use.' });
    }
    console.error('[categories] save failed', error);
    return fail('Could not save the category.');
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage categories.');
  }
  try {
    await prisma.category.delete({ where: { id } });
    await logActivity(user.id, 'category.delete', {
      entityType: 'Category',
      entityId: id,
    });
    return ok();
  } catch {
    return fail('Could not delete this category (it may still be referenced).');
  }
}
