'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Delete button with a native confirm dialog that submits the given
 * server action and refreshes the list afterwards.
 */
export function DeleteButton({
  action,
  id,
  label = 'Delete',
  confirmMessage = 'Are you sure? This action cannot be undone.',
  className,
}: {
  action: (id: string) => Promise<unknown>;
  id: string;
  label?: string;
  confirmMessage?: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return;
        startTransition(async () => {
          await action(id);
          router.refresh();
        });
      }}
      className={
        className ??
        'inline-flex h-8 items-center rounded-lg border border-red-500/40 px-3 text-xs font-medium text-red-500 transition-colors hover:bg-red-500/10 disabled:opacity-60'
      }
    >
      {pending ? 'Deleting…' : label}
    </button>
  );
}
