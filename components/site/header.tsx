'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, X } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { Logo } from '@/components/site/logo';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { LanguageSwitcher } from '@/components/site/language-switcher';
import { buttonClasses } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type HeaderItem = { href: string; label: string; openInNewTab: boolean };

/** Responsive site header with accessible keyboard navigation. */
export function Header({ items }: { items: HeaderItem[] }) {
  const t = useTranslations('nav');
  const tCommon = useTranslations('common');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={t('home')} className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          <a href="/admin" className={buttonClasses('secondary', 'sm')}>
            {t('admin')}
          </a>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? tCommon('close') : tCommon('menu')}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-primary hover:text-primary"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          'overflow-hidden border-border bg-background transition-[max-height] duration-300 ease-in-out md:hidden',
          open ? 'max-h-96 border-t' : 'max-h-0'
        )}
      >
        <nav aria-label="Mobile" className="container-x flex flex-col gap-1 py-4">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-elevated"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="/admin"
            className="rounded-lg px-3 py-2.5 text-base font-medium text-primary transition-colors hover:bg-elevated"
          >
            {t('admin')}
          </a>
        </nav>
      </div>
    </header>
  );
}
