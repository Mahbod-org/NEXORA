import { cache } from 'react';
import prisma from '@/lib/db';

export type SiteSettings = {
  siteName: string;
  tagline: Record<string, string>;
  ownerName: string;
  email: string;
  phone: string;
  location: Record<string, string>;
  socials: {
    github: string;
    linkedin: string;
    twitter: string;
    telegram: string;
  };
};

export type SeoSettings = {
  defaultTitle: Record<string, string>;
  defaultDescription: Record<string, string>;
  ogImage: string;
  googleSiteVerification: string;
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'NEXORA',
  tagline: {
    en: 'Software development & engineering services',
    fa: 'خدمات توسعه نرم‌افزار و مهندسی',
  },
  ownerName: 'NEXORA Studio',
  email: 'hello@nexora.example',
  phone: '',
  location: { en: 'Remote · Worldwide', fa: 'از راه دور · در دسترس از سراسر جهان' },
  socials: { github: '', linkedin: '', twitter: '', telegram: '' },
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  defaultTitle: {
    en: 'NEXORA — Premium development services & portfolio',
    fa: 'Nکسورا — خدمات حرفه‌ای توسعه و نمونه کارها',
  },
  defaultDescription: {
    en: 'NEXORA builds premium web applications, dashboards, APIs and Telegram bots with a senior engineering mindset.',
    fa: 'نکسورا با رویکردی حرفه‌ای، داشبوردهای مدیریتی، APIها و ربات‌های تلگرام می‌سازد.',
  },
  ogImage: '',
  googleSiteVerification: '',
};

function mergeLocalized<T extends Record<string, unknown>>(
  base: T,
  patch?: Record<string, unknown> | null
): T {
  const out: Record<string, unknown> = { ...base };
  if (!patch) return out as T;
  for (const [key, value] of Object.entries(base)) {
    const patchValue = patch[key];
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      patchValue &&
      typeof patchValue === 'object' &&
      !Array.isArray(patchValue)
    ) {
      out[key] = mergeLocalized(
        value as Record<string, unknown>,
        patchValue as Record<string, unknown>
      );
    } else if (patchValue !== undefined) {
      out[key] = patchValue;
    }
  }
  return out as T;
}

/** Website settings (Setting key = "site"), merged over safe defaults. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const row = await prisma.setting
    .findUnique({ where: { key: 'site' } })
    .catch(() => null);
  return mergeLocalized(DEFAULT_SITE_SETTINGS, row?.value as Record<string, unknown> | null);
});

/** SEO settings (Setting key = "seo"), merged over safe defaults. */
export const getSeoSettings = cache(async (): Promise<SeoSettings> => {
  const row = await prisma.setting
    .findUnique({ where: { key: 'seo' } })
    .catch(() => null);
  return mergeLocalized(DEFAULT_SEO_SETTINGS, row?.value as Record<string, unknown> | null);
});

export async function saveSettings(key: 'site' | 'seo', value: unknown): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value: value as never },
    create: { key, value: value as never },
  });
}
