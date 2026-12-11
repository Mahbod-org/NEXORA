'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { routing } from '@/lib/i18n/routing';
import { savePost } from './actions';

type Option = { value: string; label: string };

function generalFields(categories: Option[], tags: Option[]): AdminField[] {
  return [
    { name: 'slug', label: 'Slug', type: 'slug', required: true, placeholder: 'my-article', hint: 'Used in the URL: /blog/my-article' },
    { name: 'status', label: 'Status', type: 'select', required: true, options: [
      { value: 'DRAFT', label: 'Draft' },
      { value: 'SCHEDULED', label: 'Scheduled' },
      { value: 'PUBLISHED', label: 'Published' },
      { value: 'ARCHIVED', label: 'Archived' },
    ] },
    { name: 'featured', label: 'Featured', type: 'checkbox' },
    { name: 'categoryId', label: 'Category', type: 'select', options: [{ value: '', label: '— none —' }, ...categories] },
    { name: 'tagIds', label: 'Tags', type: 'multiselect', options: tags },
    { name: 'coverImageId', label: 'Cover image', type: 'media' },
    { name: 'publishedAt', label: 'Publish date', type: 'datetime' },
    { name: 'scheduledAt', label: 'Scheduled date', type: 'datetime', hint: 'When status is SCHEDULED, the article goes live at this time' },
  ];
}

function translationFields(): AdminField[] {
  return [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'excerpt', label: 'Excerpt', type: 'text' },
    { name: 'content', label: 'Content (Markdown)', type: 'textarea', required: true, rows: 16 },
    { name: 'metaTitle', label: 'SEO title', type: 'text', hint: 'Up to 70 characters' },
    { name: 'metaDescription', label: 'SEO description', type: 'textarea', rows: 2, hint: 'Up to 160 characters' },
  ];
}

export function PostForm({
  id,
  defaultValues,
  categories,
  tags,
}: {
  id: string | null;
  defaultValues: Record<string, unknown>;
  categories: Option[];
  tags: Option[];
}) {
  const sections: FormSection[] = [
    { title: 'General', fields: generalFields(categories, tags) },
    ...routing.locales.map((locale) => ({
      locale,
      fields: translationFields(),
    })),
  ];

  return (
    <AdminForm
      sections={sections}
      defaultValues={defaultValues}
      action={(values) => savePost(id, values)}
      submitLabel={id ? 'Update article' : 'Create article'}
    />
  );
}
