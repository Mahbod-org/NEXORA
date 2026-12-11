'use server';

import prisma from '@/lib/db';
import { postInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';
import { str, translationRows } from '@/lib/content-helpers';
import { readingMinutes } from '@/lib/utils';

type PostTranslation = {
  title: string;
  excerpt?: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
};

export async function savePost(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage blog posts.');
  }

  const parsed = postInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const translationRowsInput = data.translations as Record<
    string,
    PostTranslation | undefined
  >;
  const translations = translationRows(translationRowsInput, 'title').map((row) => ({
    locale: row.locale,
    title: row.title,
    excerpt: str(row.excerpt),
    content: row.content,
    metaTitle: str(row.metaTitle),
    metaDescription: str(row.metaDescription),
  }));

  // Reading time is derived from the longest translation.
  const minutes = Math.max(
    ...translations.map((row) => readingMinutes(row.content)),
    1
  );

  const base = {
    slug: data.slug,
    status: data.status,
    featured: data.featured,
    categoryId: data.categoryId || null,
    coverImageId: data.coverImageId || null,
    authorId: data.authorId || user.id,
    readingMinutes: minutes,
    publishedAt: data.publishedAt ?? (data.status === 'PUBLISHED' ? new Date() : null),
    scheduledAt: data.scheduledAt ?? null,
  };

  try {
    const post = id
      ? await prisma.blogPost.update({
          where: { id },
          data: {
            ...base,
            tags: { set: (data.tagIds ?? []).map((tagId) => ({ id: tagId })) },
            translations: { deleteMany: {}, createMany: { data: translations } },
          },
        })
      : await prisma.blogPost.create({
          data: {
            ...base,
            tags: { connect: (data.tagIds ?? []).map((tagId) => ({ id: tagId })) },
            translations: { createMany: { data: translations } },
          },
        });

    await logActivity(user.id, id ? 'post.update' : 'post.create', {
      entityType: 'BlogPost',
      entityId: post.id,
      metadata: { slug: data.slug },
    });
    return ok(post.id);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'P2002') {
      return fail('This slug is already in use.', { slug: 'This slug is already in use.' });
    }
    console.error('[blog] save failed', error);
    return fail('Could not save the article. Please try again.');
  }
}

export async function deletePost(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage blog posts.');
  }
  try {
    await prisma.blogPost.delete({ where: { id } });
    await logActivity(user.id, 'post.delete', {
      entityType: 'BlogPost',
      entityId: id,
    });
    return ok();
  } catch {
    return fail('Could not delete this article.');
  }
}
