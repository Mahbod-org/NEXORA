<<<<<<< HEAD
# NEXORA

Premium personal developer portfolio & software development services platform.

Built as a complete, production-ready full-stack application: a public multilingual website (English + Persian, LTR/RTL) with a dark and light theme, and a real admin dashboard where every piece of public content is managed and stored in PostgreSQL.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + CSS variables (dark/light) + Framer Motion |
| Database | PostgreSQL + Prisma ORM (migrations included) |
| Auth | Custom credentials auth: bcrypt hashing, DB-backed sessions, secure HttpOnly cookies, RBAC |
| i18n | next-intl (English + Persian, RTL/LTR, localized routes & metadata) |
| Forms | React Hook Form + Zod (client **and** server validation) |
| Media | Local disk storage or any S3-compatible object storage |
| Email | Optional nodemailer notifications (contact form works without SMTP) |
| Testing | Vitest + Testing Library (61 unit tests) · Playwright (14 e2e tests) |

## Feature overview

**Public website** — Home (hero with animated visuals, skills, services, featured projects, testimonials, latest articles, CTA, contact form), About, Services, Projects + project details, Blog + article pages, Contact, Privacy Policy, Terms of Service, custom localized 404.

**Premium UI** — dark (deep navy/near-black, gradients, glow accents) and light themes, persistent theme preference, smooth transitions, fully responsive, accessible navigation with keyboard support and skip link.

**Multilingual** — complete English + Persian interface (no untranslated labels — enforced by a test), localized routes (`/en/…`, `/fa/…`), RTL/LTR switching, localized metadata, DB content translated per locale, translation editor in the admin. Architect a third language in ~4 steps (see `documentation/I18N.md`).

**Admin dashboard** (`/admin`) — overview with real stats; CRUD for projects, blog, services, categories, tags, testimonials; contact inbox with statuses & internal notes; navigation menu builder; website & SEO settings; language management; translation editor; media library with uploads/previews/deletion; privacy-conscious analytics; user management with roles; activity logs. Draft / Published / **Scheduled** states: scheduled content goes live automatically at its scheduled time.

**Security** — hashed passwords (bcrypt, 12 rounds), server-side sessions (hashed tokens in DB, sliding expiry), HttpOnly/SameSite/Secure cookies, login rate limiting (per email and per pseudonymised IP), contact-form rate limiting + honeypot + time trap, strict server-side validation everywhere, path-traversal-safe media serving, upload MIME allow-list with magic-byte sniffing, security headers, admin area excluded from robots + `noindex`.

**SEO** — dynamic metadata per page, canonical URLs, hreflang alternates (incl. `x-default`), XML sitemap generated from published content, robots.txt, Open Graph & Twitter cards, JSON-LD (Person, WebSite, Article, BreadcrumbList, ItemList), breadcrumbs, semantic HTML with alt text.

## Quick start

Prerequisites: **Node.js ≥ 18.18** and a **PostgreSQL** database.

```bash
# 1. install dependencies
npm install

# 2. configure the environment
cp .env.example .env
#    -> set DATABASE_URL, AUTH_SECRET, ANALYTICS_SALT and the initial ADMIN_* values

# 3. create the database schema (migrations included)
npm run db:migrate

# 4. seed roles, the initial administrator, languages, menus and sample content
npm run db:seed

# 5. start
npm run dev          # development
npm run build && npm start   # production
```

The seed prints the administrator credentials **once** if `ADMIN_PASSWORD` is left empty (a strong random password is generated). Change the password after the first login (Users module).

Sign in at **`/admin`**.

> Full details: [documentation/SETUP.md](documentation/SETUP.md) · database: [documentation/DATABASE.md](documentation/DATABASE.md)

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (0 errors) |
| `npm run typecheck` | TypeScript strict check |
| `npm test` | Vitest unit tests (61) |
| `npm run test:e2e` | Playwright e2e tests (14) |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed / re-seed (idempotent) |
| `npm run db:dev` | Create a new migration from schema changes |
| `npm run db:studio` | Prisma Studio |

## Project structure

```
nexora/
├── app/
│   ├── (site)/[locale]/        # public website (localized, LTR/RTL)
│   ├── (admin)/admin/         # admin dashboard (login + modules)
│   ├── api/                   # contact/analytics/media/admin-media routes
│   ├── sitemap.ts · robots.ts # SEO endpoints
│   └── globals.css
├── components/
│   ├── site/                  # header, footer, hero, sections, theme toggle…
│   ├── admin/                 # sidebar, generic CRUD form, media picker…
│   ├── ui/                    # button, card, badge, fields…
│   └── seo/                   # JSON-LD
├── lib/                       # db, auth, i18n, seo, queries, storage, analytics…
├── prisma/                    # schema + migrations + seed
├── messages/                  # en.json, fa.json interface catalogs
├── tests/                     # unit (Vitest) + e2e (Playwright)
├── scripts/                   # dev-session helper (local testing)
├── documentation/             # setup, database, admin guide, i18n, deployment, testing, security
└── .env.example
```

## Features that need external credentials

| Feature | Without it |
| --- | --- |
| PostgreSQL (`DATABASE_URL`) | required — the app will not start |
| SMTP (`SMTP_*`, `CONTACT_NOTIFY_EMAIL`) | contact form still saves every message to the DB; only the notification email is skipped |
| S3-compatible storage (`S3_*`) | media is stored on the local disk instead (`STORAGE_DRIVER=local`) |
| `NEXT_PUBLIC_SITE_URL` | falls back to `http://localhost:3000` in canonical URLs |

## Deployment

See [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for a complete guide (Node/VPS, Docker container, S3 media, SMTP, reverse proxy, checklist). The essentials:

```bash
npm ci
npx prisma migrate deploy
npm run db:seed            # first deploy only
npm run build
npm start                  # PORT=3000
```

## License

MIT — see [LICENSE](LICENSE).
=======
# NEXORA
>>>>>>> ca673e8bdade2a2482486788db985ee1600be39c
