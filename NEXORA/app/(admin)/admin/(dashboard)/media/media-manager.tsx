'use client';

import { useEffect, useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { DeleteButton } from '@/components/admin/delete-button';
import { deleteMedia } from './actions';

type MediaItem = {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Media library grid with upload and delete. */
export function MediaManager() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/media');
      const data = await res.json();
      setItems(res.ok ? data.items ?? [] : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function upload(files: FileList) {
    setError(null);
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/media', { method: 'POST', body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(`${file.name}: ${data.error ?? 'upload failed'}`);
      }
    }
    await load();
  }

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(event) => {
            if (event.target.files?.length) void upload(event.target.files);
            event.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg shadow-glow-sm transition-all hover:bg-primary-hover"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload images
        </button>
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
      </div>

      {loading ? (
        <p className="p-10 text-center text-sm text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center text-sm text-muted">
          The media library is empty — upload the first image.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <figure
              key={item.id}
              className="group overflow-hidden rounded-xl border border-border bg-surface shadow-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.originalName}
                className="aspect-square w-full object-cover"
              />
              <figcaption className="space-y-1 p-3">
                <p className="truncate text-xs font-medium text-foreground" title={item.originalName}>
                  {item.originalName}
                </p>
                <p className="text-[11px] text-muted">{formatSize(item.size)}</p>
                <div className="flex justify-end">
                  <DeleteButton
                    action={deleteMedia}
                    id={item.id}
                    label={<Trash2 className="h-3.5 w-3.5" /> as unknown as string}
                    confirmMessage={`Delete "${item.originalName}"? References in content will be cleared.`}
                    className="inline-flex h-7 items-center rounded-lg border border-red-500/40 px-2 text-red-500 transition-colors hover:bg-red-500/10"
                  />
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
