'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { saveMessageNotes, updateMessageStatus } from './actions';

const STATUS_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'READ', label: 'Read' },
  { value: 'REPLIED', label: 'Replied' },
  { value: 'ARCHIVED', label: 'Archived' },
];

/** Status switcher + internal notes editor for a contact message. */
export function MessageActions({
  id,
  status,
  notes,
}: {
  id: string;
  status: string;
  notes: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draftNotes, setDraftNotes] = useState(notes);
  const [savedNotes, setSavedNotes] = useState(false);

  function setStatus(next: string) {
    startTransition(async () => {
      await updateMessageStatus(id, next);
      router.refresh();
    });
  }

  async function submitNotes() {
    await saveMessageNotes(id, draftNotes);
    setSavedNotes(true);
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
      <h3 className="mb-3 text-sm font-semibold text-foreground">Status</h3>
      <div className="mb-5 flex flex-wrap gap-1.5">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={pending}
            onClick={() => setStatus(option.value)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              status === option.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted hover:border-primary/50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <h3 className="mb-2 text-sm font-semibold text-foreground">Internal notes</h3>
      <textarea
        rows={5}
        value={draftNotes}
        onChange={(event) => {
          setDraftNotes(event.target.value);
          setSavedNotes(false);
        }}
        className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none"
        placeholder="Not visible to the sender…"
      />
      <button
        type="button"
        onClick={submitNotes}
        className="mt-2 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-fg transition-colors hover:bg-primary-hover"
      >
        {savedNotes ? 'Saved ✓' : 'Save notes'}
      </button>
    </div>
  );
}
