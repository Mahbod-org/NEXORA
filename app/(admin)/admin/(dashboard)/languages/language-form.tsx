'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { saveLanguage } from './actions';

const fields: AdminField[] = [
  { name: 'code', label: 'Code (ISO 639-1)', type: 'text', required: true, placeholder: 'en' },
  { name: 'name', label: 'Name (English)', type: 'text', required: true, placeholder: 'English' },
  { name: 'nativeName', label: 'Native name', type: 'text', required: true, placeholder: 'English' },
  { name: 'dir', label: 'Direction', type: 'select', required: true, options: [
    { value: 'ltr', label: 'Left-to-right' },
    { value: 'rtl', label: 'Right-to-left' },
  ] },
  { name: 'sortOrder', label: 'Sort order', type: 'number' },
  { name: 'isActive', label: 'Active', type: 'checkbox' },
  { name: 'isDefault', label: 'Default language', type: 'checkbox' },
];

export function LanguageForm({
  id,
  defaultValues,
}: {
  id: string | null;
  defaultValues?: Record<string, unknown>;
}) {
  const sections: FormSection[] = [{ title: 'General', fields }];

  const values = defaultValues ?? {
    code: '',
    name: '',
    nativeName: '',
    dir: 'ltr',
    sortOrder: 0,
    isActive: true,
    isDefault: false,
  };

  return (
    <AdminForm
      sections={sections}
      defaultValues={values}
      action={(formValues) => saveLanguage(id, formValues)}
      submitLabel={id ? 'Update language' : 'Create language'}
    />
  );
}
