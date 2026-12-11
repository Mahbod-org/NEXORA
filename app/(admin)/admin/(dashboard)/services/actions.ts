'use server';

import prisma from '@/lib/db';
import { serviceInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';
import { str, translationRows } from '@/lib/content-helpers';

type ServiceTranslation = {
  title: string;
  description: string;
  features: string[];
  metaTitle?: string;
  metaDescription?: string;
};

export async function saveService(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage services.');
  }

  const parsed = serviceInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const translations = translationRows<ServiceTranslation>(
    data.translations as Record<string, ServiceTranslation | undefined>,
    'title'
  ).map((row) => ({
    locale: row.locale,
    title: row.title,
    description: row.description,
    features: row.features ?? [],
    metaTitle: str(row.metaTitle),
    metaDescription: str(row.metaDescription),
  }));

  const base = {
    slug: data.slug,
    status: data.status,
    featured: data.featured,
    sortOrder: data.sortOrder ?? 0,
    icon: data.icon ?? null,
    coverImageId: data.coverImageId || null,
    publishedAt: data.publishedAt ?? (data.status === 'PUBLISHED' ? new Date() : null),
    scheduledAt: data.scheduledAt ?? null,
  };

  try {
    const service = id
      ? await prisma.service.update({
          where: { id },
          data: { ...base, translations: { deleteMany: {}, createMany: { data: translations } } },
        })
      : await prisma.service.create({
          data: { ...base, translations: { createMany: { data: translations } } },
        });

    await logActivity(user.id, id ? 'service.update' : 'service.create', {
      entityType: 'Service',
      entityId: service.id,
      metadata: { slug: data.slug },
    });
    return ok(service.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This slug is already in use.', { slug: 'This slug is already in use.' });
    }
    console.error('[services] save failed', error);
    return fail('Could not save the service. Please try again.');
  }
}

export async function deleteService(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage services.');
  }
  try {
    await prisma.service.delete({ where: { id } });
    await logActivity(user.id, 'service.delete', {
      entityType: 'Service',
      entityId: id,
    });
    return ok();
  } catch {
    return fail('Could not delete this service.');
  }
}
