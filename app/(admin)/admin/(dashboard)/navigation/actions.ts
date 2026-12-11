'use server';

import prisma from '@/lib/db';
import { navItemInput } from '@/lib/validations/content';
import { requireUser } from '@/lib/auth/session';
import { canManageSettings } from '@/lib/auth/rbac';
import { logActivity } from '@/lib/activity';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { zodFieldErrors } from '@/lib/zod-errors';

export type NavItemPayload = {
  label: { en: string; fa?: string };
  href: string;
  sortOrder: number;
  isActive: boolean;
  openInNewTab: boolean;
};

/** Replace all items of a navigation menu (HEADER | FOOTER) atomically. */
export async function saveMenu(
  location: 'HEADER' | 'FOOTER',
  rawItems: unknown
): Promise<ActionResult> {
  const user = await requireUser();
  if (!canManageSettings(user.role.name)) {
    return fail('Only administrators can manage navigation menus.');
  }

  if (!Array.isArray(rawItems)) {
    return fail('Invalid menu payload.');
  }

  const items: Array<{
    label: Record<string, string>;
    href: string;
    sortOrder: number;
    isActive: boolean;
    openInNewTab: boolean;
  }> = [];

  for (const [index, raw] of rawItems.entries()) {
    const parsed = navItemInput.safeParse({ sortOrder: index, isActive: true, openInNewTab: false, ...raw });
    if (!parsed.success) {
      return fail(`Item ${index + 1} is invalid.`, zodFieldErrors(parsed.error));
    }
    const { label, href, sortOrder, isActive, openInNewTab } = parsed.data;
    const labels: Record<string, string> = { en: label.en };
    if (label.fa) labels.fa = label.fa;
    items.push({ label: labels, href, sortOrder, isActive, openInNewTab });
  }

  if (items.length > 30) {
    return fail('A menu can hold at most 30 items.');
  }

  try {
    const menu = await prisma.navigationMenu.upsert({
      where: { location },
      update: {},
      create: { location },
    });
    await prisma.$transaction([
      prisma.navigationItem.deleteMany({ where: { menuId: menu.id } }),
      prisma.navigationItem.createMany({
        data: items.map((item) => ({
          menuId: menu.id,
          label: item.label as never,
          href: item.href,
          sortOrder: item.sortOrder,
          isActive: item.isActive,
          openInNewTab: item.openInNewTab,
        })),
      }),
    ]);
    await logActivity(user.id, 'menu.update', {
      entityType: 'NavigationMenu',
      entityId: menu.id,
      metadata: { location, count: items.length },
    });
    return ok(menu.id);
  } catch (error) {
    console.error('[navigation] save failed', error);
    return fail('Could not save the menu.');
  }
}
