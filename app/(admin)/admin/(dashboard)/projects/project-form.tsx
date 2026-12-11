'use client';

import { AdminForm, type AdminField, type FormSection } from '@/components/admin/form/admin-form';
import { routing } from '@/lib/i18n/routing';
import { saveProject } from './actions';

type Option = { value: string; label: string };

function generalFields(categories: Option[], tags: Option[]): AdminField[] {
  return [
    { name: 'slug', label: 'Slug', type: 'slug', required: true, placeholder: 'my-project', hint: 'Used in the URL: /projects/my-project' },
    { name: 'status', label: 'Status', type: 'select', required: true, options: [
      { value: 'DRAFT', label: 'Draft' },
      { value: 'SCHEDULED', label: 'Scheduled' },
      { value: 'PUBLISHED', label: 'Published' },
      { value: 'ARCHIVED', label: 'Archived' },
    ] },
    { name: 'featured', label: 'Featured on the homepage', type: 'checkbox' },
    { name: 'sortOrder', label: 'Sort order', type: 'number', hint: 'Lower numbers appear first' },
    { name: 'categoryId', label: 'Category', type: 'select', options: [{ value: '', label: '— none —' }, ...categories] },
    { name: 'technologies', label: 'Technologies', type: 'tags', placeholder: 'React, PostgreSQL, Redis', hint: 'Separate with commas' },
    { name: 'tagIds', label: 'Tags', type: 'multiselect', options: tags },
    { name: 'coverImageId', label: 'Cover image', type: 'media' },
    { name: 'liveUrl', label: 'Live URL', type: 'url', placeholder: 'https://…' },
    { name: 'repositoryUrl', label: 'Repository URL', type: 'url', placeholder: 'https://github.com/…' },
    { name: 'publishedAt', label: 'Publish date', type: 'datetime' },
    { name: 'scheduledAt', label: 'Scheduled date', type: 'datetime', hint: 'When status is SCHEDULED, the project goes live at this time' },
  ];
}

function translationFields(): AdminField[] {
  return [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'excerpt', label: 'Excerpt', type: 'text', hint: 'Short summary shown in cards' },
    { name: 'content', label: 'Content (Markdown)', type: 'textarea', required: true, rows: 12 },
    { name: 'metaTitle', label: 'SEO title', type: 'text', hint: 'Up to 70 characters' },
    { name: 'metaDescription', label: 'SEO description', type: 'textarea', rows: 2, hint: 'Up to 160 characters' },
  ];
}

export function ProjectForm({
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
      action={(values) => saveProject(id, values)}
      submitLabel={id ? 'Update project' : 'Create project'}
    />
  );
}
