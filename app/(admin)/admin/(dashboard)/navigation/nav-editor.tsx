'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { saveMenu } from './actions';

export type EditableItem = {
  labelEn: string;
  labelFa: string;
  href: string;
  isActive: boolean;
  openInNewTab: boolean;
};

/** Sortable, editable menu builder for one navigation location. */
export function NavEditor({
  location,
  initialItems,
}: {
  location: 'HEADER' | 'FOOTER';
  initialItems: EditableItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<EditableItem[]>(initialItems);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function update(index: number, patch: Partial<EditableItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, direction: -1 | 1) {
    setItems((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function save() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveMenu(
        location,
        items.map((item) => ({
          label: { en: item.labelEn, fa: item.labelFa },
          href: item.href,
          isActive: item.isActive,
          openInNewTab: item.openInNewTab,
        }))
      );
      setMessage(result.ok ? 'Saved.' : result.error);
      if (result.ok) router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-foreground">{location} menu</h2>
        <button
          type="button"
          onClick={() =>
            setItems((prev) => [
              ...prev,
              { labelEn: '', labelFa: '', href: '/', isActive: true, openInNewTab: false },
            ])
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add item
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="rounded-lg bg-elevated p-4 text-sm text-muted">
            Empty menu — the site falls back to its localized default links.
          </p>
        ) : (
          items.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-[auto_1fr_1fr] items-center gap-3 rounded-lg border border-border bg-background p-3 md:grid-cols-[auto_1fr_1fr_1fr_auto]"
            >
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  aria-label="Move up"
                  onClick={() => move(index, -1)}
                  className="rounded p-0.5 text-muted hover:text-primary"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  onClick={() => move(index, 1)}
                  className="rounded p-0.5 text-muted hover:text-primary"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>

              <input
                type="text"
                value={item.labelEn}
                onChange={(event) => update(index, { labelEn: event.target.value })}
                placeholder="Label (EN)"
                className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
              />
              <input
                type="text"
                value={item.labelFa}
                onChange={(event) => update(index, { labelFa: event.target.value })}
                placeholder="Label (FA)"
                dir="rtl"
                className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
              />
              <input
                type="text"
                value={item.href}
                onChange={(event) => update(index, { href: event.target.value })}
                placeholder="/projects"
                className="col-span-2 h-9 rounded-lg border border-border bg-surface px-3 font-mono text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none md:col-span-1"
              />

              <div className="col-span-3 flex items-center justify-between gap-3 md:col-span-1">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={item.isActive}
                    onChange={(event) => update(index, { isActive: event.target.checked })}
                    className="h-3.5 w-3.5 accent-[rgb(var(--c-primary))]"
                  />
                  active
                </label>
                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                  className="rounded p-1 text-muted transition-colors hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save menu'}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    </div>
  );
}
