import { z } from 'zod';

const localizedText = z.object({
  en: z.string().trim().max(200),
  fa: z.string().trim().max(200).optional().or(z.literal('')),
});

export const siteSettingsInput = z.object({
  siteName: z.string().trim().min(2).max(60),
  tagline: localizedText,
  ownerName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  location: localizedText,
  socials: z.object({
    github: z.string().trim().max(200).optional().or(z.literal('')),
    linkedin: z.string().trim().max(200).optional().or(z.literal('')),
    twitter: z.string().trim().max(200).optional().or(z.literal('')),
    telegram: z.string().trim().max(200).optional().or(z.literal('')),
  }),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsInput>;

export const seoSettingsInput = z.object({
  defaultTitle: localizedText,
  defaultDescription: z.object({
    en: z.string().trim().min(10).max(300),
    fa: z.string().trim().min(10).max(300).optional().or(z.literal('')),
  }),
  ogImage: z.string().trim().max(500).optional().or(z.literal('')),
  googleSiteVerification: z.string().trim().max(200).optional().or(z.literal('')),
});

export type SeoSettingsInput = z.infer<typeof seoSettingsInput>;
