# Deployment

## 1. Environment

Production `.env` (see `.env.example` for the full list):

```
DATABASE_URL=postgresql://…            # required
AUTH_SECRET=$(openssl rand -base64 48) # required
ANALYTICS_SALT=$(openssl rand -hex 16) # required
NEXT_PUBLIC_SITE_URL=https://your-domain.com
STORAGE_DRIVER=s3                      # recommended in production
S3_ENDPOINT=…  S3_BUCKET=…  S3_REGION=…  S3_ACCESS_KEY_ID=…  S3_SECRET_ACCESS_KEY=…
SMTP_HOST=…    CONTACT_NOTIFY_EMAIL=you@your-domain.com   # optional
```

## 2. Deploy steps (Node / VPS)

```bash
npm ci
npx prisma migrate deploy   # apply migrations only (never `db push` in prod)
npm run db:seed             # first deploy only; prints admin credentials once
npm run build
npm start                   # binds PORT (default 3000)
```

Run behind a reverse proxy (nginx/Caddy) that terminates TLS and forwards
`X-Forwarded-For` (the app pseudonymises IPs from that header for rate
limiting and logs). A systemd unit example:

```ini
[Unit]
Description=NEXORA
After=network.target postgresql.service

[Service]
WorkingDirectory=/srv/nexora
Environment=NODE_ENV=production
EnvironmentFile=/srv/nexora/.env
ExecStart=/usr/bin/npm start
Restart=always

[Install]
WantedBy=multi-user.target
```

## 3. Docker (optional)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
```

Mount a volume for `./storage` when using the local media driver. Note the
**Translations** admin editor writes to `messages/*.json` — mount that
directory (or edit the catalogs in git and redeploy on read-only platforms).

## 4. Media storage

- **Local** (`STORAGE_DRIVER=local`): files in `./storage/uploads`, served by
  `/api/media/f/<filename>` with immutable cache headers and traversal
  protection. Point a CDN at that path via `PUBLIC_STORAGE_BASE_URL` if needed.
- **S3-compatible** (`STORAGE_DRIVER=s3`): AWS S3, MinIO, Cloudflare R2,
  Backblaze B2… Set the `S3_*` variables (`S3_FORCE_PATH_STYLE=true` for
  MinIO/R2-style endpoints). Uploads are validated (MIME allow-list + magic
  bytes + size cap) before being written.

## 5. Email (optional)

With `SMTP_*` configured, every contact submission additionally sends a
notification to `CONTACT_NOTIFY_EMAIL`. Without SMTP — or if the SMTP server
fails — **nothing is lost**: the message is already stored in PostgreSQL and
the failure is only logged.

## 6. Production checklist

- [ ] `NEXT_PUBLIC_SITE_URL` set to the real https origin (drives canonical URLs, sitemap, hreflang)
- [ ] `AUTH_SECRET` / `ANALYTICS_SALT` are strong, unique values
- [ ] Admin password changed from the seeded one
- [ ] Sample content (projects, testimonials, posts) replaced with real content
- [ ] `npx prisma migrate deploy` part of the release routine
- [ ] Database backups scheduled
- [ ] Reverse proxy forwards `X-Forwarded-For`
- [ ] TLS enabled (cookies switch to `Secure` automatically with `NODE_ENV=production`)
- [ ] `/admin` reachable but not indexed (robots.txt + noindex are already in place)

## 7. Multi-instance notes

- Sessions live in PostgreSQL — sign-in works across instances.
- The in-memory rate limiter (contact form + analytics beacon) is per-instance;
  switch to Redis or a similar shared store if you run many instances.
- Analytics writes are fire-and-forget and cannot break page renders.
