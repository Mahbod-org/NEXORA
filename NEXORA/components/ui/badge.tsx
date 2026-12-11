import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'muted';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-elevated text-foreground',
  accent: 'bg-accent/10 text-accent border border-accent/30',
  success: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30',
  warning: 'bg-amber-500/10 text-amber-500 border border-amber-500/30',
  muted: 'bg-elevated text-muted',
};

export function Badge({
  variant = 'default',
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
