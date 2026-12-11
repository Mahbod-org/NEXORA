import Link from 'next/link';
import { Pencil, ShieldCheck } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { deleteUser } from './actions';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const currentUser = await requireUser(['ADMIN']);

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.role.findMany(),
  ]);
  void roles;

  return (
    <>
      <AdminPageHeader
        title="Users"
        description="Administrators, editors and read-only viewers with accounts on this site."
        action={{ href: '/admin/users/new', label: 'New user' }}
      />

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 text-start">Name</th>
              <th className="p-4 text-start">Email</th>
              <th className="p-4 text-start">Role</th>
              <th className="p-4 text-start">Status</th>
              <th className="p-4 text-start">Last login</th>
              <th className="p-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
              >
                <td className="p-4 font-medium text-foreground">
                  {user.name}
                  {user.id === currentUser.id ? (
                    <span className="ms-2 text-xs text-accent">(you)</span>
                  ) : null}
                </td>
                <td className="p-4 text-muted" dir="ltr">
                  {user.email}
                </td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1 text-muted">
                    {user.role.name === 'ADMIN' ? (
                      <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    ) : null}
                    {user.role.name}
                  </span>
                </td>
                <td className="p-4 text-muted">{user.isActive ? 'active' : 'disabled'}</td>
                <td className="p-4 text-muted">
                  {user.lastLoginAt ? formatDate(user.lastLoginAt, 'en') : '—'}
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/users/${user.id}`}
                      className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
                    >
                      <Pencil className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                    {user.id !== currentUser.id ? (
                      <DeleteButton action={deleteUser} id={user.id} />
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
