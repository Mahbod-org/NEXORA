'use server';

import prisma from '@/lib/db';
import { projectInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';
import { str, translationRows } from '@/lib/content-helpers';

type ProjectTranslation = {
  title: string;
  excerpt?: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
};

export async function saveProject(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage projects.');
  }

  const parsed = projectInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const translations = translationRows<ProjectTranslation>(
    data.translations as Record<string, ProjectTranslation | undefined>,
    'title'
  ).map((row) => ({
    locale: row.locale,
    title: row.title,
    excerpt: str(row.excerpt),
    content: row.content,
    metaTitle: str(row.metaTitle),
    metaDescription: str(row.metaDescription),
  }));

  const base = {
    slug: data.slug,
    status: data.status,
    featured: data.featured,
    sortOrder: data.sortOrder ?? 0,
    liveUrl: data.liveUrl ?? null,
    repositoryUrl: data.repositoryUrl ?? null,
    technologies: data.technologies ?? [],
    categoryId: data.categoryId || null,
    coverImageId: data.coverImageId || null,
    publishedAt: data.publishedAt ?? (data.status === 'PUBLISHED' ? new Date() : null),
    scheduledAt: data.scheduledAt ?? null,
  };

  try {
    const project = id
      ? await prisma.project.update({
          where: { id },
          data: {
            ...base,
            tags: { set: (data.tagIds ?? []).map((tagId) => ({ id: tagId })) },
            translations: { deleteMany: {}, createMany: { data: translations } },
          },
        })
      : await prisma.project.create({
          data: {
            ...base,
            tags: { connect: (data.tagIds ?? []).map((tagId) => ({ id: tagId })) },
            translations: { createMany: { data: translations } },
          },
        });

    await logActivity(user.id, id ? 'project.update' : 'project.create', {
      entityType: 'Project',
      entityId: project.id,
      metadata: { slug: data.slug },
    });
    return ok(project.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This slug is already in use.', { slug: 'This slug is already in use.' });
    }
    console.error('[projects] save failed', error);
    return fail('Could not save the project. Please try again.');
  }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage projects.');
  }
  try {
    await prisma.project.delete({ where: { id } });
    await logActivity(user.id, 'project.delete', {
      entityType: 'Project',
      entityId: id,
    });
    return ok();
  } catch {
    return fail('Could not delete this project.');
  }
}
