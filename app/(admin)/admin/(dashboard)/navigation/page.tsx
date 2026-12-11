import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { NavEditor, type EditableItem } from './nav-editor';

export const dynamic = 'force-dynamic';

/** Manage the HEADER and FOOTER navigation menus. */
export default async function AdminNavigationPage() {
  await requireUser(['ADMIN']);

  const menus = await prisma.navigationMenu.findMany({
    include: { items: { orderBy: { sortOrder: 'asc' } } },
  });

  function editableItems(location: 'HEADER' | 'FOOTER'): EditableItem[] {
    const menu = menus.find((menu) => menu.location === location);
    if (!menu) return [];
    return menu.items.map((item) => {
      const labels = (item.label ?? {}) as Record<string, string>;
      return {
        labelEn: labels.en ?? '',
        labelFa: labels.fa ?? '',
        href: item.href,
        isActive: item.isActive,
        openInNewTab: item.openInNewTab,
      };
    });
  }

  return (
    <>
      <AdminPageHeader
        title="Navigation"
        description="Links are stored per language (EN/FA). Internal hrefs are locale-prefixed automatically."
      />
      <div className="space-y-8">
        <NavEditor location="HEADER" initialItems={editableItems('HEADER')} />
        <NavEditor location="FOOTER" initialItems={editableItems('FOOTER')} />
      </div>
    </>
  );
}
