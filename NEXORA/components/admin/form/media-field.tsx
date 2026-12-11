'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type MediaValue = { id: string; url: string } | null;

type MediaItem = {
  id: string;
  filename: string;
  url: string;
  originalName: string;
};

/** Image picker: choose from the media library or upload a new file. */
export function MediaField({
  value,
  onChange,
}: {
  value: MediaValue;
  onChange: (value: MediaValue) => void;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    fetch('/api/admin/media')
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => {
        if (!cancelled) setItems(data.items ?? []);
      })
      .catch(() => setItems([]))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function upload(file: File) {
    setUploadError(null);
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/admin/media', { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setUploadError(data.error ?? 'Upload failed.');
      return;
    }
    setItems((prev) => [
      { id: data.id, filename: data.filename, url: data.url, originalName: file.name },
      ...prev,
    ]);
    onChange({ id: data.id, url: data.url });
    setOpen(false);
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = '';
        }}
      />

      {value?.url ? (
        <div className="group relative w-fit overflow-hidden rounded-lg border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt="" className="h-32 w-auto object-cover" />
          <button
            type="button"
            aria-label="Remove image"
            onClick={() => onChange(null)}
            className="absolute end-2 top-2 rounded-lg bg-black/60 p-1.5 text-white transition-colors hover:bg-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          {value ? 'Change image' : 'Select image'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload
        </Button>
      </div>

      {uploadError ? <p className="text-xs text-red-500">{uploadError}</p> : null}

      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-4 top-[8%] mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Media library</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-muted" />
              </button>
            </div>
            {loading ? (
              <p className="py-10 text-center text-sm text-muted">Loading…</p>
            ) : items.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">
                No media yet — upload the first image with the Upload button.
              </p>
            ) : (
              <div className="grid max-h-[50vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-5">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange({ id: item.id, url: item.url });
                      setOpen(false);
                    }}
                    className="group overflow-hidden rounded-lg border border-border transition-all hover:border-primary"
                    title={item.originalName}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt=""
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
