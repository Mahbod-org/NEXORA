import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Pencil } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { CategoryForm } from './category-form';
import { deleteCategory } from './actions';
import { routing } from '@/lib/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const user = await requireUser();
  if (user.role.name === 'VIEWER') redirect('/admin?denied=1');

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { translations: true, _count: { select: { projects: true, posts: true } } },
  });

  const emptyDefault = {
    slug: '',
    sortOrder: 0,
    translations: Object.fromEntries(
      routing.locales.map((locale) => [locale, { name: '', description: '' }])
    ),
  };

  return (
    <>
      <AdminPageHeader
        title="Categories"
        description="Shared categories for projects and blog articles."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
                <th className="p-4 text-start">Name</th>
                <th className="p-4 text-start">Slug</th>
                <th className="p-4 text-start">Usage</th>
                <th className="p-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted">
                    No categories yet. Create the first one on the right.
                  </td>
                </tr>
              ) : (
                categories.map((category) => {
                  const en = category.translations.find((t) => t.locale === 'en');
                  const any = category.translations[0];
                  return (
                    <tr
                      key={category.id}
                      className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                    >
                      <td className="p-4 font-medium text-foreground">
                        {en?.name ?? any?.name ?? category.slug}
                      </td>
                      <td className="p-4 font-mono text-xs text-muted">{category.slug}</td>
                      <td className="p-4 text-muted">
                        {category._count.projects} projects · {category._count.posts} posts
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/categories/${category.id}`}
                            className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                          >
                            <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Link>
                          <DeleteButton action={deleteCategory} id={category.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="h-fit rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-wider text-muted">
            New category
          </h2>
          <CategoryForm id={null} defaultValues={emptyDefault} />
        </div>
      </div>
    </>
  );
}
