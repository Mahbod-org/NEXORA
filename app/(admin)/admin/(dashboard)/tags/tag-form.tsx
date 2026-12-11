'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { routing } from '@/lib/i18n/routing';
import { saveTag } from './actions';

const general: AdminField[] = [
  { name: 'slug', label: 'Slug', type: 'slug', required: true, placeholder: 'nextjs' },
];

function translationFields(): AdminField[] {
  return [{ name: 'name', label: 'Name', type: 'text', required: true }];
}

export function TagForm({
  id,
  defaultValues,
}: {
  id: string | null;
  defaultValues: Record<string, unknown>;
}) {
  const sections: FormSection[] = [
    { title: 'General', fields: general },
    ...routing.locales.map((locale) => ({ locale, fields: translationFields() })),
  ];

  return (
    <AdminForm
      sections={sections}
      defaultValues={defaultValues}
      action={(values) => saveTag(id, values)}
      submitLabel={id ? 'Update tag' : 'Create tag'}
    />
  );
}
