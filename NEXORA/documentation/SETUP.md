# Setup guide

## 1. Prerequisites

- Node.js **≥ 18.18** (Node 20 LTS or newer recommended)
- A **PostgreSQL 14+** database (local install, Docker, or any managed provider: Neon, Supabase, Railway, RDS…)

## 2. Install

```bash
npm install
```

The install also generates the Prisma client (`npx prisma generate` is part of the flow if needed manually).

## 3. Environment configuration

```bash
cp .env.example .env
```

Required values:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `postgresql://USER:PASSWORD@HOST:5432/nexora` |
| `AUTH_SECRET` | Secret for session/visitor hashing — `openssl rand -base64 48` |
| `ANALYTICS_SALT` | Salt for pseudonymising IPs — `openssl rand -hex 16` |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (no trailing slash), e.g. `https://nexora.example` |

Administrator bootstrap (used **only** by `npm run db:seed`):

| Variable | Description |
| --- | --- |
| `ADMIN_NAME` | Display name (default: `Administrator`) |
| `ADMIN_EMAIL` | Login email (default: `admin@example.com`) |
| `ADMIN_PASSWORD` | Initial password. **If left empty, a strong random password is generated and printed once during seeding.** |

Optional: SMTP (`SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASSWORD`/`SMTP_SECURE`/`CONTACT_NOTIFY_EMAIL`), S3 media (`STORAGE_DRIVER=s3` + `S3_*`), upload size (`MAX_UPLOAD_MB`), rate limits (`LOGIN_RATE_LIMIT_*`, `CONTACT_RATE_LIMIT_*`), session lifetime (`SESSION_TTL_HOURS`).

> Never commit `.env`. All secrets stay server-side; nothing sensitive is exposed to the frontend bundle.

## 4. Database setup

```bash
# create the schema (applies prisma/migrations/*.sql)
npm run db:migrate

# seed roles, the initial administrator, languages, menus and sample content
npm run db:seed
```

The seed is **idempotent** (upserts keyed by natural keys) and never overwrites an existing administrator.

Details about every table: [DATABASE.md](DATABASE.md)

## 5. Administrator setup

1. Set `ADMIN_EMAIL`/`ADMIN_PASSWORD` in `.env` (or leave the password empty and copy the generated one from the seed output).
2. Run `npm run db:seed`.
3. Open `http://localhost:3000/admin` and sign in.
4. **Change the password immediately** (Admin → Users → your account → New password).
5. Review the seeded sample content and replace it with your real content (all of it is managed from the dashboard).

### Roles

| Role | Permissions |
| --- | --- |
| `ADMIN` | Everything, including users, settings, languages and translations |
| `EDITOR` | All content modules (projects, blog, services, taxonomy, messages, media) |
| `VIEWER` | Read-only dashboard access |

Additional users are created in **Admin → Users** (passwords are bcrypt-hashed with 12 rounds before storage; the last active administrator can never be demoted, disabled or deleted).

## 6. Run

```bash
npm run dev                 # development (http://localhost:3000)
npm run build && npm start  # production
```

Visit:

- `/en` (or `/fa`) — public website (visiting `/` redirects to the default locale)
- `/admin` — dashboard

## 7. Local media storage

With `STORAGE_DRIVER=local` uploads land in `./storage/uploads` and are served
through `/api/media/f/<filename>`. The directory is created automatically.
For production prefer `STORAGE_DRIVER=s3` (see [DEPLOYMENT.md](DEPLOYMENT.md)).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Environment variable not found: DATABASE_URL` | Create `.env` from `.env.example`; note `npm run db:seed` loads `.env`, plain `tsx`/`node` scripts do not |
| `P1001 Can't reach database` | Check `DATABASE_URL`, host, port and firewall |
| Login says "Too many failed attempts" | Rate limit (default 5 fails / 15 min per email and IP) — wait or clear `LoginAttempt` rows |
| Emails not arriving | SMTP is optional; messages are always stored in the DB (`ContactMessage` table) |
