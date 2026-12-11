# Architecture

```
Browser ── middleware.ts ──┬─ /(site)/[locale]/*   public pages (RSC, read published DB content)
                           ├─ /admin/*             dashboard (RSC + server actions)
                           └─ /api/*              analytics beacon · media serve · admin media API
                                     │
                          Server actions ("use server") ── zod validation ── RBAC ── Prisma ── PostgreSQL
```

## Layers

- **Routing** — two route groups with separate root layouts:
  `(site)/[locale]` (localized html/dir per locale) and `(admin)/admin`
  (English tool UI). `middleware.ts` combines locale routing (next-intl) with
  a cheap cookie gate for `/admin`; the authoritative session check happens
  server-side in the dashboard layout.
- **Data access** — `lib/queries.ts` reads *published* content for public
  pages (locale with English fallback); admin pages query Prisma directly.
- **Mutations** — one `actions.ts` per admin module ("use server"). Shared
  pattern: `requireUser()` → role check → zod parse (`safeParse` + flattened
  field errors) → Prisma write → activity log → `ActionResult`
  (`{ok:true}` | `{ok:false, error, fieldErrors}`).
- **Admin forms** — a generic `AdminForm` driven by field definitions:
  plain sections + per-locale tabs, media picker, tag inputs, multi-selects.
  It maps media objects to ids and drops empty locale tabs before submitting.
- **Theming** — CSS variables (`--c-*`) switched by a `class` strategy via
  next-themes; both palettes defined in `app/globals.css`.
- **i18n** — see [I18N.md](I18N.md).
- **Analytics** — client beacon → `/api/analytics/track` (sendBeacon) →
  `AnalyticsEvent` rows; aggregated in `lib/analytics.ts`. No IPs, no cookies.

## Request lifecycle (public page)

1. Middleware assigns/validates the locale and rewrites.
2. RSC layout renders html/dir, header/footer menus (DB, with localized
   fallback) and the analytics tracker mount.
3. Page components run `lib/queries.ts` reads and stream the result
   (`force-dynamic`: always fresh, no build-time DB requirement).

## Conventions

- `ActionResult` uniform return type for every server action.
- Server-side validation is the single source of truth; client validation
  mirrors it for UX only.
- Failures in analytics/activity logging are swallowed by design —
  observability must never break a user action.
