import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Pencil } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader, ContentStatusBadge } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { deleteService } from './actions';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const user = await requireUser();
  if (user.role.name === 'VIEWER') redirect('/admin?denied=1');

  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
    include: { translations: true },
  });

  return (
    <>
      <AdminPageHeader
        title="Services"
        description="The services shown on the homepage and services page."
        action={{ href: '/admin/services/new', label: 'New service' }}
      />

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 text-start">Title</th>
              <th className="p-4 text-start">Slug</th>
              <th className="p-4 text-start">Status</th>
              <th className="p-4 text-start">Order</th>
              <th className="p-4 text-start">Updated</th>
              <th className="p-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted">
                  No services yet. Create the first one.
                </td>
              </tr>
            ) : (
              services.map((service) => {
                const en = service.translations.find((t) => t.locale === 'en');
                const any = service.translations[0];
                return (
                  <tr
                    key={service.id}
                    className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                  >
                    <td className="p-4 font-medium text-foreground">
                      {en?.title ?? any?.title ?? service.slug}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted">{service.slug}</td>
                    <td className="p-4"><ContentStatusBadge status={service.status} /></td>
                    <td className="p-4 text-muted">{service.sortOrder}</td>
                    <td className="p-4 text-muted">{formatDate(service.updatedAt, 'en')}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/services/${service.id}`}
                          className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                        >
                          <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                        <DeleteButton action={deleteService} id={service.id} />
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
