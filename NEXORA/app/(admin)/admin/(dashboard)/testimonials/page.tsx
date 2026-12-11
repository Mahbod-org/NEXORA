import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Pencil, Star } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader, ContentStatusBadge } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { deleteTestimonial } from './actions';

export const dynamic = 'force-dynamic';

export default async function AdminTestimonialsPage() {
  const user = await requireUser();
  if (user.role.name === 'VIEWER') redirect('/admin?denied=1');

  const testimonials = await prisma.testimonial.findMany({
    orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }],
    include: { translations: true },
  });

  return (
    <>
      <AdminPageHeader
        title="Testimonials"
        description="Client quotes displayed on the homepage."
        action={{ href: '/admin/testimonials/new', label: 'New testimonial' }}
      />

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 text-start">Author</th>
              <th className="p-4 text-start">Quote</th>
              <th className="p-4 text-start">Rating</th>
              <th className="p-4 text-start">Status</th>
              <th className="p-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {testimonials.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted">
                  No testimonials yet. Create the first one.
                </td>
              </tr>
            ) : (
              testimonials.map((testimonial) => {
                const en = testimonial.translations.find((t) => t.locale === 'en');
                const any = testimonial.translations[0];
                return (
                  <tr
                    key={testimonial.id}
                    className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                  >
                    <td className="p-4 font-medium text-foreground">
                      {en?.authorName ?? any?.authorName ?? '—'}
                      <span className="block text-xs font-normal text-muted">
                        {en?.authorRole ?? any?.authorRole}
                      </span>
                    </td>
                    <td className="max-w-sm truncate p-4 text-muted">
                      “{en?.quote ?? any?.quote ?? '—'}”
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: testimonial.rating }).map((_, index) => (
                          <Star key={index} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </span>
                    </td>
                    <td className="p-4"><ContentStatusBadge status={testimonial.status} /></td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/testimonials/${testimonial.id}`}
                          className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                        >
                          <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                        <DeleteButton action={deleteTestimonial} id={testimonial.id} />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
