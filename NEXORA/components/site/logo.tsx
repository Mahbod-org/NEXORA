import { cn } from '@/lib/utils';

/** NEXORA wordmark with an animated pulse accent. */
export function Logo({ className, label = 'NEXORA' }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-gradient shadow-glow-sm">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" aria-hidden="true">
          <path
            d="M5 19V5l14 14V5"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-widest text-foreground">
        {label.toUpperCase()}
      </span>
    </span>
  );
}
