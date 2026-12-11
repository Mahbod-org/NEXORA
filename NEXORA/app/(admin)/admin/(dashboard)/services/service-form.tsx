'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { routing } from '@/lib/i18n/routing';
import { saveService } from './actions';

const ICON_OPTIONS = [
  { value: 'code', label: 'Code' },
  { value: 'layout', label: 'Layout' },
  { value: 'server', label: 'Server' },
  { value: 'terminal', label: 'Terminal' },
  { value: 'bot', label: 'Bot' },
  { value: 'gauge', label: 'Gauge' },
  { value: 'boxes', label: 'Boxes' },
  { value: 'globe', label: 'Globe' },
];

const general: AdminField[] = [
  { name: 'slug', label: 'Slug', type: 'slug', required: true, placeholder: 'web-development' },
  { name: 'status', label: 'Status', type: 'select', required: true, options: [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'SCHEDULED', label: 'Scheduled' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'ARCHIVED', label: 'Archived' },
  ] },
  { name: 'featured', label: 'Featured', type: 'checkbox' },
  { name: 'sortOrder', label: 'Sort order', type: 'number' },
  { name: 'icon', label: 'Card icon', type: 'select', options: ICON_OPTIONS },
  { name: 'coverImageId', label: 'Cover image', type: 'media' },
  { name: 'publishedAt', label: 'Publish date', type: 'datetime' },
  { name: 'scheduledAt', label: 'Scheduled date', type: 'datetime', hint: 'When status is SCHEDULED, the service goes live at this time' },
];

function translationFields(): AdminField[] {
  return [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true, rows: 5 },
    { name: 'features', label: 'Features', type: 'tags', placeholder: 'Discovery, Design, Delivery', hint: 'Separate with commas' },
    { name: 'metaTitle', label: 'SEO title', type: 'text' },
    { name: 'metaDescription', label: 'SEO description', type: 'textarea', rows: 2 },
  ];
}

export function ServiceForm({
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
      action={(values) => saveService(id, values)}
      submitLabel={id ? 'Update service' : 'Create service'}
    />
  );
}
