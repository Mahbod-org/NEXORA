import Link from 'next/link';
import { Pencil } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { AdminPageHeader, ContentStatusBadge } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { deleteProject } from './actions';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const user = await requireUser();
  if (user.role.name === 'VIEWER') redirect('/admin?denied=1');

  const projects = await prisma.project.findMany({
    orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { updatedAt: 'desc' }],
    include: { translations: true, category: { include: { translations: true } } },
    take: 200,
  });

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Create, edit and publish portfolio projects."
        action={{ href: '/admin/projects/new', label: 'New project' }}
      />

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-start text-xs uppercase tracking-wider text-muted">
              <th className="p-4 text-start">Title</th>
              <th className="p-4 text-start">Slug</th>
              <th className="p-4 text-start">Status</th>
              <th className="p-4 text-start">Featured</th>
              <th className="p-4 text-start">Updated</th>
              <th className="p-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted">
                  No projects yet. Create the first one.
                </td>
              </tr>
            ) : (
              projects.map((project) => {
                const en = project.translations.find((t) => t.locale === 'en');
                const any = project.translations[0];
                return (
                  <tr key={project.id} className="border-b border-border/60 last:border-0 hover:bg-elevated/50">
                    <td className="p-4 font-medium text-foreground">
                      {en?.title ?? any?.title ?? project.slug}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted">{project.slug}</td>
                    <td className="p-4"><ContentStatusBadge status={project.status} /></td>
                    <td className="p-4">{project.featured ? '★' : '—'}</td>
                    <td className="p-4 text-muted">{formatDate(project.updatedAt, 'en')}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                        >
                          <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                        <DeleteButton action={deleteProject} id={project.id} />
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
