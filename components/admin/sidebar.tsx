'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Navigation as NavigationIcon,
  PanelLeftClose,
  Puzzle,
  Settings,
  Tags,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { logoutAction } from '@/app/(admin)/admin/login/actions';
import { Logo } from '@/components/site/logo';
import { cn } from '@/lib/utils';

type NavGroup = {
  label: string;
  items: { href: string; label: string; icon: typeof LayoutDashboard; badge?: number }[];
};

const GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { href: '/admin/blog', label: 'Blog', icon: FileText },
      { href: '/admin/services', label: 'Services', icon: Wrench },
      { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    ],
  },
  {
    label: 'Taxonomy',
    items: [
      { href: '/admin/categories', label: 'Categories', icon: Puzzle },
      { href: '/admin/tags', label: 'Tags', icon: Tags },
    ],
  },
  {
    label: 'Inbox',
    items: [{ href: '/admin/messages', label: 'Messages', icon: Inbox }],
  },
  {
    label: 'Site',
    items: [
      { href: '/admin/navigation', label: 'Navigation', icon: NavigationIcon },
      { href: '/admin/media', label: 'Media library', icon: ImageIcon },
      { href: '/admin/translations', label: 'Translations', icon: Languages },
      { href: '/admin/languages', label: 'Languages', icon: Globe },
    ],
  },
  {
    label: 'Configuration',
    items: [
      { href: '/admin/settings', label: 'Website settings', icon: Settings },
      { href: '/admin/users', label: 'Users', icon: Users },
    ],
  },
  {
    label: 'Insights',
    items: [
      { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/admin/logs', label: 'Activity logs', icon: Activity },
    ],
  },
];

export function Sidebar({
  unreadCount,
  isAdmin,
}: {
  unreadCount: number;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const groups = isAdmin
    ? GROUPS
    : GROUPS.map((group) => ({
        ...group,
        items: group.items.filter(
          (item) => !['/admin/users', '/admin/settings', '/admin/languages'].includes(item.href)
        ),
      }));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/admin" aria-label="NEXORA Admin">
          <Logo />
        </Link>
        <button
          type="button"
          className="md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        >
          <X className="h-5 w-5 text-muted" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Admin">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/70">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted hover:bg-elevated hover:text-foreground'
                      )}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {item.href === '/admin/messages' && unreadCount > 0 ? (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-background">
                          {unreadCount}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-foreground"
        >
          <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          View website
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 end-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-fg shadow-glow md:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 border-e border-border bg-surface md:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/60"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 w-72 border-e border-border bg-surface">
            {sidebar}
          </div>
        </div>
      ) : null}
    </>
  );
}
