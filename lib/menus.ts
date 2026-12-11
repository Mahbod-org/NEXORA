import { cache } from 'react';
import prisma from '@/lib/db';

export type NavItem = {
  href: string;
  label: string;
  openInNewTab: boolean;
};

/**
 * Read a navigation menu from the database. Labels are stored as a JSON map
 * ({ en, fa, ... }); falls back to English then to the href itself.
 * Returns null when the menu has not been configured so the UI can render
 * its localized defaults from the message catalogs instead.
 */
export const getNavMenu = cache(
  async (location: 'HEADER' | 'FOOTER', locale: string): Promise<NavItem[] | null> => {
    const menu = await prisma.navigationMenu
      .findUnique({
        where: { location },
        include: {
          items: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
        },
      })
      .catch(() => null);

    const items = menu?.items ?? [];
    if (items.length === 0) return null;

    return items.map((item) => {
      const labels = (item.label ?? {}) as Record<string, string>;
      const label = labels[locale] ?? labels.en ?? item.href;
      return { href: item.href, label, openInNewTab: item.openInNewTab };
    });
  }
);
