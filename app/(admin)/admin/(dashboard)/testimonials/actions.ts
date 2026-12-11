'use server';

import prisma from '@/lib/db';
import { testimonialInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageContent } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';
import { str, translationRows } from '@/lib/content-helpers';

type TestimonialTranslation = {
  authorName: string;
  authorRole: string;
  company?: string;
  quote: string;
};

export async function saveTestimonial(id: string | null, raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage testimonials.');
  }

  const parsed = testimonialInput.safeParse(raw);
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const translations = translationRows<TestimonialTranslation>(
    data.translations as Record<string, TestimonialTranslation | undefined>,
    'quote'
  ).map((row) => ({
    locale: row.locale,
    authorName: row.authorName,
    authorRole: row.authorRole,
    company: str(row.company),
    quote: row.quote,
  }));

  const base = {
    status: data.status,
    featured: data.featured,
    rating: data.rating ?? 5,
    sortOrder: data.sortOrder ?? 0,
    avatarUrl: data.avatarUrl ?? null,
    publishedAt: data.publishedAt ?? (data.status === 'PUBLISHED' ? new Date() : null),
    scheduledAt: data.scheduledAt ?? null,
  };

  try {
    const testimonial = id
      ? await prisma.testimonial.update({
          where: { id },
          data: { ...base, translations: { deleteMany: {}, createMany: { data: translations } } },
        })
      : await prisma.testimonial.create({
          data: { ...base, translations: { createMany: { data: translations } } },
        });

    await logActivity(user.id, id ? 'testimonial.update' : 'testimonial.create', {
      entityType: 'Testimonial',
      entityId: testimonial.id,
    });
    return ok(testimonial.id);
  } catch (error) {
    console.error('[testimonials] save failed', error);
    return fail('Could not save the testimonial. Please try again.');
  }
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageContent(user.role.name)) {
    return fail('You do not have permission to manage testimonials.');
  }
  try {
    await prisma.testimonial.delete({ where: { id } });
    await logActivity(user.id, 'testimonial.delete', {
      entityType: 'Testimonial',
      entityId: id,
    });
    return ok();
  } catch {
    return fail('Could not delete this testimonial.');
  }
}
