'use client';

import { UserCircle2 } from 'lucide-react';

export function AdminTopbar({
  user,
}: {
  user: { name: string; email: string; role: string };
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-end gap-4 px-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="text-end">
            <p className="text-sm font-medium text-foreground">{user.name}</p>
            <p className="text-xs text-muted">{user.role}</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
            <UserCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>
      </div>
    </header>
  );
}
