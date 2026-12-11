'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { saveTranslations } from './actions';

type Row = { key: string; en: string; fa: string };

function flatten(
  source: Record<string, unknown>,
  prefix = ''
): { key: string; value: string }[] {
  const rows: { key: string; value: string }[] = [];
  for (const [key, value] of Object.entries(source)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      rows.push(...flatten(value as Record<string, unknown>, fullKey));
    } else if (typeof value === 'string') {
      rows.push({ key: fullKey, value });
    }
  }
  return rows;
}

/**
 * Side-by-side translation editor for the message catalogs.
 * Editing a value saves it to BOTH catalogs for that locale.
 */
export function TranslationsEditor({
  en,
  fa,
}: {
  en: Record<string, unknown>;
  fa: Record<string, unknown>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});

  const rows: Row[] = useMemo(() => {
    const enRows = flatten(en);
    const faMap = new Map(flatten(fa).map((row) => [row.key, row.value]));
    return enRows.map((row) => ({
      key: row.key,
      en: row.value,
      fa: faMap.get(row.key) ?? '',
    }));
  }, [en, fa]);

  const filtered = query
    ? rows.filter((row) => row.key.toLowerCase().includes(query.toLowerCase()))
    : rows;

  const missingCount = rows.filter((row) => row.fa.trim() === '').length;

  function saveLocale(locale: 'en' | 'fa') {
    const updates: Record<string, string> = {};
    for (const row of rows) {
      const current = locale === 'en' ? row.en : row.fa;
      const edited = values[`${locale}:${row.key}`];
      if (edited !== undefined && edited.trim() !== '' && edited !== current) {
        updates[row.key] = edited.trim();
      }
    }
    if (Object.keys(updates).length === 0) {
      setMessage('No changes to save.');
      return;
    }
    startTransition(async () => {
      const result = await saveTranslations(locale, updates);
      setMessage(result.ok ? `Saved ${Object.keys(updates).length} keys.` : result.error);
      if (result.ok) router.refresh();
    });
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search
            className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter keys…"
            className="h-10 w-64 rounded-lg border border-border bg-background ps-9 pe-3 text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
          />
        </div>
        <p className="text-sm text-muted">
          {rows.length} keys ·{' '}
          <span className={missingCount > 0 ? 'text-amber-500' : 'text-emerald-500'}>
            {missingCount} missing FA translations
          </span>
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-3 text-start">Key</th>
              <th className="p-3 text-start">English</th>
              <th className="p-3 text-start">فارسی</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.key} className="border-b border-border/50 last:border-0">
                <td className="p-3 font-mono text-xs text-muted">{row.key}</td>
                <td className="p-2">
                  <input
                    type="text"
                    defaultValue={row.en}
                    onChange={(event) =>
                      setValues((prev) => ({ ...prev, [`en:${row.key}`]: event.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </td>
                <td className={`p-2 ${row.fa.trim() === '' ? 'bg-amber-500/5' : ''}`}>
                  <input
                    type="text"
                    dir="rtl"
                    defaultValue={row.fa}
                    onChange={(event) =>
                      setValues((prev) => ({ ...prev, [`fa:${row.key}`]: event.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => saveLocale('en')}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          Save EN changes
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => saveLocale('fa')}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          Save FA changes
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    </div>
  );
}
