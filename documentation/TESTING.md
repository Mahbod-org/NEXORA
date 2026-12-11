# Testing

All of the following were executed in this repository during development and
pass: **TypeScript strict**, **ESLint**, **production build**, **61 Vitest unit
tests** and **14 Playwright e2e tests**.

## Unit tests (Vitest + Testing Library)

```bash
npm test          # single run
npm run test:watch
```

Coverage:

- `utils.test.ts` — slugify (incl. Persian), truncate, reading time, env parsing, date formatting
- `security.test.ts` — SHA-256/HMAC hashing, IP pseudonymisation, constant-time comparison, token uniqueness
- `password.test.ts` — bcrypt round-trip, unique salts, strength policy
- `i18n-parity.test.ts` — **en.json and fa.json have identical key trees and no empty values** (untranslated-label guard)
- `seo.test.ts` — canonical URLs, hreflang alternates + x-default, OpenGraph locale mapping, noindex
- `validations.test.ts` — zod schemas for contact (honeypot, email, locale), projects, login, slugs, passwords
- `rate-limit.test.ts` — sliding-window limiter (window slide, key isolation)
- `markdown.test.tsx` — renderer output (headings, lists, inline code, XSS-safe)
- `theme-toggle.test.tsx` — translated aria-label + theme switching

## End-to-end tests (Playwright)

Prerequisites: a running PostgreSQL instance with the migrations applied and
the seed executed, plus the Chromium browser:

```bash
npx playwright install chromium
npm run test:e2e          # builds and starts the production server itself
# or against an already running server:
E2E_BASE_URL=http://localhost:3000 npx playwright test
```

Credentials are configurable: `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`
(defaults `admin@example.com` / `changeme-admin-1`).

Journeys covered (14 tests):

- Homepage renders hero, navigation and footer; header navigation works
- Language switch preserves the route and flips to `dir="rtl"` + `lang="fa"`
- Custom localized 404 for unknown routes
- Canonical + hreflang alternates present in `<head>`
- Theme toggle persists across reloads (localStorage)
- Contact form: validation feedback and a real successful submission persisted to PostgreSQL
- Admin area: unauthenticated redirect, generic invalid-login error, real sign-in, sign-out
- Admin CRUD: create a category through the real form, see it listed, delete it again

> Rate limiting is real: repeated failed e2e logins can lock the test account
> for `LOGIN_RATE_LIMIT_MINUTES` (default 15). Clear the `LoginAttempt` table
> or wait between suites.

## Helper: dev session for scripting

`scripts/dev-session.mjs` creates a real session row for the seeded admin and
prints the token — handy for curl-testing admin routes locally:

```bash
TOKEN=$(node scripts/dev-session.mjs)
curl -b "nexora_session=$TOKEN" http://localhost:3000/api/admin/media
```

## Static checks

```bash
npm run typecheck   # tsc --noEmit (strict)
npm run lint        # next lint (core-web-vitals)
npm run build       # production build
```
