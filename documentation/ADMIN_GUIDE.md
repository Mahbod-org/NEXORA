# Admin guide

Sign in at `/admin`. The dashboard reads live data from PostgreSQL — nothing on
it is estimated or fabricated.

## Modules

| Module | What you can do |
| --- | --- |
| **Dashboard** | Real counters (published projects/articles, new messages, 7-day page views), latest messages and the activity feed |
| **Projects** | Full CRUD with per-locale content (title/excerpt/markdown/SEO), cover image from the media library, category, tags, technologies, live & repository links, featured flag, sort order |
| **Blog** | Like projects plus automatic reading-time calculation; author is recorded |
| **Services** | Cards shown on the homepage/services page: icon, description, feature list, per-locale text |
| **Testimonials** | Quotes with author, role, company, 1–5 rating, avatar URL — seeded samples are clearly marked |
| **Categories / Tags** | Shared taxonomy with usage counters; create inline, edit on a sub-page |
| **Messages** | Contact inbox: filter by status (New/Read/Replied/Archived), internal notes, delete. Every submission is persisted even without SMTP |
| **Navigation** | Header & footer menu builder — bilingual labels, ordering, active toggle. Empty menus fall back to localized defaults |
| **Media library** | Upload images (JPEG/PNG/WebP/GIF/AVIF, size-capped), preview grid, delete (references are cleared safely) |
| **Translations** | Side-by-side editor for every interface key (EN ↔ FA) with a missing-translation highlighter |
| **Languages** | Activate/deactivate languages, set the default, direction (ltr/rtl) |
| **Website settings** | Site name, tagline, owner, contact email, location, social links |
| **SEO settings** | Default titles/descriptions per language, OpenGraph image, Google site verification |
| **Analytics** | Last 30 days: totals per event type, per-day page views, top pages, most-viewed projects & articles |
| **Users** | Create admins/editors/viewers, reset passwords, deactivate. The last active admin is protected |
| **Activity logs** | The most recent 100 recorded actions (logins, content changes, uploads, settings) |

## Content workflow

1. **Draft** — write content in one or both languages; the public site never shows it.
2. **Scheduled** — set a *scheduled date* and status `SCHEDULED`; the content goes live automatically once the time passes.
3. **Published** — visible immediately (`publishedAt` is stamped automatically if you don't set it).
4. **Archived** — hidden from the site, kept in the database.

At least one language version is required per content item; empty language tabs
are dropped automatically on save.

## Roles

- `ADMIN` — everything (sidebar hides settings/users/languages for others)
- `EDITOR` — all content modules, media and messages
- `VIEWER` — read-only

## Notes

- Every mutation is validated server-side with zod and logged to the activity log.
- Deleting content is confirm-guarded; translation children cascade with their parent.
- The **Translations** editor writes to `messages/<locale>.json` on disk — this
  works wherever the deployment filesystem is writable (VPS, container with a
  mounted volume). On read-only serverless platforms, edit the catalogs in the
  repository and redeploy.
