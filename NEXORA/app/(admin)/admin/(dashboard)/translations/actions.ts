'use server';

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { requireUser } from '@/lib/auth/session';
import { canManageSettings } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { routing } from '@/lib/i18n/routing';

const MESSAGES_DIR = path.join(process.cwd(), 'messages');

function setByPath(target: Record<string, unknown>, key: string, value: string) {
  const parts = key.split('.');
  let node = target;
  for (const part of parts.slice(0, -1)) {
    if (typeof node[part] !== 'object' || node[part] === null) node[part] = {};
    node = node[part] as Record<string, unknown>;
  }
  node[parts[parts.length - 1]] = value;
}

/**
 * Translation management: apply flat `{ "section.key": "value" }` updates to
 * the message catalogs on disk (messages/en.json, messages/fa.json, ...).
 * Works wherever the deployment filesystem is writable (self-hosted, VPS,
 * containers with a mounted volume). On read-only serverless platforms,
 * edit the catalogs in the repository and redeploy.
 */
export async function saveTranslations(
  locale: string,
  updates: Record<string, string>
): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageSettings(user.role.name)) {
    return fail('Only administrators can manage translations.');
  }
  if (!(routing.locales as readonly string[]).includes(locale)) {
    return fail('Unknown locale.');
  }
  const cleaned = Object.fromEntries(
    Object.entries(updates)
      .map(([key, value]) => [key.trim(), String(value ?? '').trim()] as const)
      .filter(([key, value]) => key.length > 0 && value.length > 0 && value.length <= 2000)
  );
  if (Object.keys(cleaned).length === 0) {
    return fail('Nothing to save.');
  }

  const file = path.join(MESSAGES_DIR, `${locale}.json`);
  try {
    const current = JSON.parse(await fs.readFile(file, 'utf8')) as Record<string, unknown>;
    const next = structuredClone(current);
    for (const [key, value] of Object.entries(cleaned)) {
      setByPath(next, key, value);
    }
    await fs.writeFile(file, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
    await logActivity(user.id, 'translations.update', {
      entityType: 'Messages',
      entityId: locale,
      metadata: { count: Object.keys(cleaned).length },
    });
    return ok();
  } catch (error) {
    console.error('[translations] save failed', error);
    return fail('Could not write the message catalog (is the filesystem writable?).');
  }
}
