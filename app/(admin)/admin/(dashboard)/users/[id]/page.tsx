import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { UserForm } from '../user-form';

export const dynamic = 'force-dynamic';

export default async function EditUserPage({ params }: { params: { id: string } }) {
  await requireUser(['ADMIN']);

  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id: params.id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: 'asc' } }),
  ]);
  if (!user) notFound();

  const roleOptions = roles.map((role) => ({
    value: role.id,
    label: `${role.name}${role.description ? ` — ${role.description}` : ''}`,
  }));

  const defaultValues = {
    name: user.name,
    email: user.email,
    password: '',
    roleId: user.roleId,
    isActive: user.isActive,
  };

  return (
    <>
      <AdminPageHeader
        title={`Edit user: ${user.name}`}
        description="Leave the password empty to keep the current one."
      />
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <UserForm id={user.id} defaultValues={defaultValues} roles={roleOptions} />
      </div>
    </>
  );
}
