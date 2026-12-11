import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Pencil } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader, ContentStatusBadge } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { deletePost } from './actions';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminBlogPage() {
  const user = await requireUser();
  if (user.role.name === 'VIEWER') redirect('/admin?denied=1');

  const posts = await prisma.blogPost.findMany({
    orderBy: [{ updatedAt: 'desc' }],
    include: { translations: true },
    take: 200,
  });

  return (
    <>
      <AdminPageHeader
        title="Blog"
        description="Write, schedule and publish articles."
        action={{ href: '/admin/blog/new', label: 'New article' }}
      />

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-start text-xs uppercase tracking-wider text-muted">
              <th className="p-4 text-start">Title</th>
              <th className="p-4 text-start">Slug</th>
              <th className="p-4 text-start">Status</th>
              <th className="p-4 text-start">Views</th>
              <th className="p-4 text-start">Updated</th>
              <th className="p-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted">
                  No articles yet. Write the first one.
                </td>
              </tr>
            ) : (
              posts.map((post) => {
                const en = post.translations.find((t) => t.locale === 'en');
                const any = post.translations[0];
                return (
                  <tr
                    key={post.id}
                    className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                  >
                    <td className="p-4 font-medium text-foreground">
                      {en?.title ?? any?.title ?? post.slug}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted">{post.slug}</td>
                    <td className="p-4"><ContentStatusBadge status={post.status} /></td>
                    <td className="p-4 text-muted">{post.viewCount}</td>
                    <td className="p-4 text-muted">{formatDate(post.updatedAt, 'en')}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/blog/${post.id}`}
                          className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                        >
                          <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                        <DeleteButton action={deletePost} id={post.id} />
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
