'use server';

import prisma from '@/lib/db';
import { siteSettingsInput, seoSettingsInput } from '@/lib/validations/settings';
import { requireUser } from '@/lib/auth/session';
import { canManageSettings } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { saveSettings } from '@/lib/settings';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';

function emptyToUndefined<T extends Record<string, unknown>>(value: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      out[key] = emptyToUndefined(item as Record<string, unknown>);
    } else {
      out[key] = item === '' ? undefined : item;
    }
  }
  return out as T;
}

export async function saveSiteSettings(raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageSettings(user.role.name)) {
    return fail('Only administrators can change website settings.');
  }

  const parsed = siteSettingsInput.safeParse(emptyToUndefined(raw as Record<string, unknown>));
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  try {
    await saveSettings('site', {
      siteName: data.siteName,
      tagline: { en: data.tagline.en, fa: data.tagline.fa || data.tagline.en },
      ownerName: data.ownerName,
      email: data.email,
      phone: data.phone ?? '',
      location: {
        en: data.location.en,
        fa: data.location.fa || data.location.en,
      },
      socials: {
        github: data.socials.github ?? '',
        linkedin: data.socials.linkedin ?? '',
        twitter: data.socials.twitter ?? '',
        telegram: data.socials.telegram ?? '',
      },
    });
    await logActivity(user.id, 'settings.update', {
      entityType: 'Setting',
      entityId: 'site',
    });
    return ok();
  } catch (error) {
    console.error('[settings] site save failed', error);
    return fail('Could not save the settings.');
  }
}

export async function saveSeoSettings(raw: unknown): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageSettings(user.role.name)) {
    return fail('Only administrators can change SEO settings.');
  }

  const parsed = seoSettingsInput.safeParse(emptyToUndefined(raw as Record<string, unknown>));
  if (!parsed.success) {
    return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  }
  const data = parsed.data;

  try {
    await saveSettings('seo', {
      defaultTitle: { en: data.defaultTitle.en, fa: data.defaultTitle.fa || data.defaultTitle.en },
      defaultDescription: {
        en: data.defaultDescription.en,
        fa: data.defaultDescription.fa || data.defaultDescription.en,
      },
      ogImage: data.ogImage ?? '',
      googleSiteVerification: data.googleSiteVerification ?? '',
    });
    await logActivity(user.id, 'settings.update', {
      entityType: 'Setting',
      entityId: 'seo',
    });
    return ok();
  } catch (error) {
    console.error('[settings] seo save failed', error);
    return fail('Could not save the settings.');
  }
}
