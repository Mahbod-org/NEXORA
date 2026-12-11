# Security

## Authentication & sessions

- Passwords hashed with **bcrypt (12 rounds)**; minimum length 10 with letter+digit policy.
- **Server-side sessions**: random 256-bit tokens, only their SHA-256 hash is stored; sliding expiry (default 7 days, refreshed hourly).
- Cookie: `HttpOnly` + `SameSite=Lax` + `Secure` in production + `Path=/`; logout deletes both the DB row and the cookie.
- Expired sessions are purged on every login.
- Login responses are **generic** (no account enumeration); attempts are rate limited per email and per pseudonymised IP (default 5 fails / 15 min, DB-backed — survives restarts and works across instances).

## Authorization

- Route protection: middleware cookie gate + **database-backed session validation in the admin layout** on every request.
- Role-based access (`ADMIN` / `EDITOR` / `VIEWER`) enforced **inside every server action**, not just in the UI.
- The last active administrator cannot be demoted, disabled or deleted; you cannot delete yourself.

## Input validation & CSRF

- Every mutation is validated server-side with zod (the same schemas power the client forms).
- Contact form: honeypot field + minimum fill-time trap + per-IP rate limiting.
- Server Actions are protected by Next.js's built-in origin checks; API routes validate payload shapes and reject unknown values.

## Uploads & media

- MIME allow-list (JPEG/PNG/WebP/GIF/AVIF), extension cross-check, **magic-byte sniffing**, configurable size cap.
- Generated filenames (no user input in paths); the public serve route blocks path traversal (`..`, slashes) and sends `X-Content-Type-Options: nosniff` with immutable caching.

## Privacy

- **No raw IP addresses, user agents or tracking cookies are ever stored.** IPs are HMAC-hashed with a server-side salt; analytics uses a random per-session visitor id held only in `sessionStorage`.
- Admin area is `noindex` + disallowed in robots.txt.

## Headers

`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
(camera/microphone/geolocation denied) and `X-DNS-Prefetch-Control` are set in
`next.config.mjs` for every response.

## Auditing

Every administrative mutation (auth, content, media, settings, users) is
written to the activity log with actor, action, entity and pseudonymised IP —
viewable in **Admin → Activity logs**.
