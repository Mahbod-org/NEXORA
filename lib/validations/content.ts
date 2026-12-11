import { z } from 'zod';
import { datetimeSchema, localized, optionalUrl, slugSchema } from './common';

export const statusEnum = z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']);
export type ContentStatusInput = z.infer<typeof statusEnum>;

const metaTitle = z.string().trim().max(70, 'Meta title should be 70 characters or fewer').optional();
const metaDescription = z
  .string()
  .trim()
  .max(160, 'Meta description should be 160 characters or fewer')
  .optional();

// ── Projects ──────────────────────────────────────────────────

const projectTranslation = z.object({
  title: z.string().trim().min(2, 'Title is too short').max(200),
  excerpt: z.string().trim().max(400).optional().or(z.literal('')),
  content: z.string().min(1, 'Content is required'),
  metaTitle,
  metaDescription,
});

export const projectInput = z.object({
  slug: slugSchema,
  status: statusEnum,
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  liveUrl: optionalUrl,
  repositoryUrl: optionalUrl,
  technologies: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  categoryId: z.string().optional().or(z.literal('')).nullable(),
  tagIds: z.array(z.string()).max(20).default([]),
  coverImageId: z.string().optional().or(z.literal('')).nullable(),
  publishedAt: datetimeSchema,
  scheduledAt: datetimeSchema,
  translations: localized(projectTranslation),
});

export type ProjectInput = z.infer<typeof projectInput>;

// ── Blog posts ───────────────────────────────────────────────

const postTranslation = z.object({
  title: z.string().trim().min(2, 'Title is too short').max(200),
  excerpt: z.string().trim().max(400).optional().or(z.literal('')),
  content: z.string().min(1, 'Content is required'),
  metaTitle,
  metaDescription,
});

export const postInput = z.object({
  slug: slugSchema,
  status: statusEnum,
  featured: z.boolean().default(false),
  categoryId: z.string().optional().or(z.literal('')).nullable(),
  tagIds: z.array(z.string()).max(20).default([]),
  coverImageId: z.string().optional().or(z.literal('')).nullable(),
  authorId: z.string().optional().or(z.literal('')).nullable(),
  publishedAt: datetimeSchema,
  scheduledAt: datetimeSchema,
  translations: localized(postTranslation),
});

export type PostInput = z.infer<typeof postInput>;

// ── Services ─────────────────────────────────────────────────

const serviceTranslation = z.object({
  title: z.string().trim().min(2, 'Title is too short').max(120),
  description: z.string().trim().min(10, 'Description is too short').max(2000),
  features: z.array(z.string().trim().min(1).max(120)).max(12).default([]),
  metaTitle,
  metaDescription,
});

export const serviceInput = z.object({
  slug: slugSchema,
  status: statusEnum,
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  icon: z
    .string()
    .trim()
    .max(60)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v === '' ? undefined : v)),
  coverImageId: z.string().optional().or(z.literal('')).nullable(),
  publishedAt: datetimeSchema,
  scheduledAt: datetimeSchema,
  translations: localized(serviceTranslation),
});

export type ServiceInput = z.infer<typeof serviceInput>;

// ── Categories & tags ────────────────────────────────────────

export const categoryInput = z.object({
  slug: slugSchema,
  sortOrder: z.number().int().min(0).max(9999).default(0),
  translations: localized(
    z.object({
      name: z.string().trim().min(1, 'Name is required').max(120),
      description: z.string().trim().max(300).optional().or(z.literal('')),
    })
  ),
});

export type CategoryInput = z.infer<typeof categoryInput>;

export const tagInput = z.object({
  slug: slugSchema,
  translations: localized(
    z.object({
      name: z.string().trim().min(1, 'Name is required').max(80),
    })
  ),
});

export type TagInput = z.infer<typeof tagInput>;

// ── Testimonials ─────────────────────────────────────────────

export const testimonialInput = z.object({
  status: statusEnum,
  featured: z.boolean().default(false),
  rating: z.number().int().min(1).max(5).default(5),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  avatarUrl: optionalUrl,
  publishedAt: datetimeSchema,
  scheduledAt: datetimeSchema,
  translations: localized(
    z.object({
      authorName: z.string().trim().min(2).max(120),
      authorRole: z.string().trim().min(2).max(120),
      company: z.string().trim().max(120).optional().or(z.literal('')),
      quote: z.string().trim().min(10, 'Quote is too short').max(1000),
    })
  ),
});

export type TestimonialInput = z.infer<typeof testimonialInput>;

// ── Navigation ────────────────────────────────────────────────

export const navItemInput = z.object({
  id: z.string().optional(),
  label: z.object({
    en: z.string().trim().min(1).max(80),
    fa: z.string().trim().min(1).max(80).optional().or(z.literal('')),
  }),
  href: z.string().trim().min(1).max(300),
  sortOrder: z.number().int().min(0).max(9999),
  isActive: z.boolean().default(true),
  openInNewTab: z.boolean().default(false),
});

export type NavItemInput = z.infer<typeof navItemInput>;
