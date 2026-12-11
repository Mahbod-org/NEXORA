import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { ContentStatus, MessageStatus } from '@prisma/client';

/** Standardized admin page heading with an optional primary action. */
export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-muted">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg shadow-glow-sm transition-all hover:bg-primary-hover active:scale-[0.98]"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

const contentVariants: Record<ContentStatus, 'success' | 'accent' | 'warning' | 'muted'> = {
  PUBLISHED: 'success',
  SCHEDULED: 'warning',
  DRAFT: 'muted',
  ARCHIVED: 'muted',
};

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return <Badge variant={contentVariants[status]}>{status}</Badge>;
}

const messageVariants: Record<MessageStatus, 'success' | 'accent' | 'warning' | 'muted'> = {
  NEW: 'accent',
  READ: 'muted',
  REPLIED: 'success',
  ARCHIVED: 'muted',
};

export function MessageStatusBadge({ status }: { status: MessageStatus }) {
  return <Badge variant={messageVariants[status]}>{status}</Badge>;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-card transition-all duration-300 hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        {icon ? <span className="text-accent">{icon}</span> : null}
      </div>
      <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
