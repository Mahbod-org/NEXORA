import { ChevronLeft } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';

export type Crumb = { label: string; href?: string };

/** Accessible breadcrumb trail (RTL aware via logical properties). */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? (
                <ChevronLeft
                  className="h-3.5 w-3.5 shrink-0 text-muted/60 rtl:hidden"
                  aria-hidden="true"
                />
              ) : null}
              {index > 0 ? (
                <ChevronLeft
                  className="hidden h-3.5 w-3.5 shrink-0 text-muted/60 ltr:block"
                  aria-hidden="true"
                />
              ) : null}
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className="text-foreground">
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="transition-colors hover:text-primary">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
