'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { saveUser } from './actions';

type Option = { value: string; label: string };

function fields(roles: Option[], isNew: boolean): AdminField[] {
  return [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    {
      name: 'password',
      label: isNew ? 'Password' : 'New password (leave empty to keep)',
      type: 'password',
      required: isNew,
      hint: 'Minimum 10 characters with at least one letter and one number',
    },
    { name: 'roleId', label: 'Role', type: 'select', required: true, options: roles },
    { name: 'isActive', label: 'Active', type: 'checkbox' },
  ];
}

export function UserForm({
  id,
  defaultValues,
  roles,
}: {
  id: string | null;
  defaultValues: Record<string, unknown>;
  roles: Option[];
}) {
  const sections: FormSection[] = [{ title: 'Account', fields: fields(roles, id === null) }];

  return (
    <AdminForm
      sections={sections}
      defaultValues={defaultValues}
      action={(values) => saveUser(id, values)}
      submitLabel={id ? 'Update user' : 'Create user'}
    />
  );
}
