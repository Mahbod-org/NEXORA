'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { routing } from '@/lib/i18n/routing';
import { saveCategory } from './actions';

const general: AdminField[] = [
  { name: 'slug', label: 'Slug', type: 'slug', required: true, placeholder: 'web-applications' },
  { name: 'sortOrder', label: 'Sort order', type: 'number' },
];

function translationFields(): AdminField[] {
  return [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'description', label: 'Description (optional)', type: 'text' },
  ];
}

export function CategoryForm({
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
      action={(values) => saveCategory(id, values)}
      submitLabel={id ? 'Update category' : 'Create category'}
    />
  );
}
