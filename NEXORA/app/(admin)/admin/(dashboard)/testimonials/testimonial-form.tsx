'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { routing } from '@/lib/i18n/routing';
import { saveTestimonial } from './actions';

const general: AdminField[] = [
  { name: 'status', label: 'Status', type: 'select', required: true, options: [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'SCHEDULED', label: 'Scheduled' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'ARCHIVED', label: 'Archived' },
  ] },
  { name: 'featured', label: 'Featured first', type: 'checkbox' },
  { name: 'rating', label: 'Rating (1-5)', type: 'number' },
  { name: 'sortOrder', label: 'Sort order', type: 'number' },
  { name: 'avatarUrl', label: 'Avatar URL (optional)', type: 'url' },
  { name: 'publishedAt', label: 'Publish date', type: 'datetime' },
  { name: 'scheduledAt', label: 'Scheduled date', type: 'datetime' },
];

function translationFields(): AdminField[] {
  return [
    { name: 'authorName', label: 'Author name', type: 'text', required: true },
    { name: 'authorRole', label: 'Author role', type: 'text', required: true },
    { name: 'company', label: 'Company (optional)', type: 'text' },
    { name: 'quote', label: 'Quote', type: 'textarea', required: true, rows: 6 },
  ];
}

export function TestimonialForm({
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
      action={(values) => saveTestimonial(id, values)}
      submitLabel={id ? 'Update testimonial' : 'Create testimonial'}
    />
  );
}
