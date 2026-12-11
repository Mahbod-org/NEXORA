import { requireUser } from '@/lib/auth/session';
import prisma from '@/lib/db';
import { Sidebar } from '@/components/admin/sidebar';
import { AdminTopbar } from '@/components/admin/topbar';

export const dynamic = 'force-dynamic';

/** Authenticated shell for every admin page (DB-backed session check). */
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const unreadCount = await prisma.contactMessage
    .count({ where: { status: 'NEW' } })
    .catch(() => 0);

  return (
    <div className="min-h-dvh">
      <Sidebar unreadCount={unreadCount} isAdmin={user.role.name === 'ADMIN'} />
      <div className="md:ps-64">
        <AdminTopbar user={{ name: user.name, email: user.email, role: user.role.name }} />
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
