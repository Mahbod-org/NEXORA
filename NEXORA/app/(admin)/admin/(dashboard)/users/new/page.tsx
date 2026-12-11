import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { UserForm } from '../user-form';

export const dynamic = 'force-dynamic';

export default async function NewUserPage() {
  await requireUser(['ADMIN']);

  const roles = await prisma.role.findMany({ orderBy: { name: 'asc' } });
  const roleOptions = roles.map((role) => ({
    value: role.id,
    label: `${role.name}${role.description ? ` — ${role.description}` : ''}`,
  }));

  const defaultValues = {
    name: '',
    email: '',
    password: '',
    roleId: roleOptions.find((role) => role.label.startsWith('ADMIN'))?.value ?? roleOptions[0]?.value ?? '',
    isActive: true,
  };

  return (
    <>
      <AdminPageHeader
        title="New user"
        description="Passwords are hashed with bcrypt before storage — never stored or logged in plain text."
      />
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-card md:p-8">
        <UserForm id={null} defaultValues={defaultValues} roles={roleOptions} />
      </div>
    </>
  );
}
