# Database

PostgreSQL via Prisma. Schema: [`prisma/schema.prisma`](../prisma/schema.prisma) · Migrations: `prisma/migrations/` · Seed: [`prisma/seed.ts`](../prisma/seed.ts)

## Schema overview

| Table | Purpose |
| --- | --- |
| `Role` / `User` / `Session` / `LoginAttempt` | Auth: roles (ADMIN/EDITOR/VIEWER), users, hashed session tokens, login rate limiting |
| `ActivityLog` | Audit trail: who did what, when (pseudonymised IP) |
| `Language` | Active languages, direction (ltr/rtl), default locale |
| `Category` + `CategoryTranslation` | Shared taxonomy for projects & posts |
| `Tag` + `TagTranslation` | Taggable taxonomy |
| `Project` + `ProjectTranslation` | Portfolio projects (status, featured, ordering, technologies, cover, links, tags) |
| `BlogPost` + `BlogTranslation` | Articles (author, reading time, view counter) |
| `Service` + `ServiceTranslation` | Offered services (icon, features) |
| `Testimonial` + `TestimonialTranslation` | Client quotes (rating, sample-flagged) |
| `ContactMessage` | Contact form submissions (status, internal notes, pseudonymised IP) |
| `Media` | Uploaded images (local or S3) |
| `Setting` | JSON settings groups: `site`, `seo` |
| `NavigationMenu` / `NavigationItem` | Header/footer menus, labels per locale (JSON) |
| `AnalyticsEvent` | Privacy-conscious events (PAGE_VIEW, PROJECT_VIEW, BLOG_VIEW, CONTACT_SUBMIT) |

**Localized content model** — content rows hold language-independent data; every
translatable field lives in a `*Translation` child row keyed by `(parentId, locale)`
with a unique constraint. Public pages read the requested locale with an
English fallback.

**Statuses** — `ContentStatus`: `DRAFT`, `SCHEDULED`, `PUBLISHED`, `ARCHIVED`.
Public queries include rows that are `PUBLISHED` with `publishedAt <= now()`
**or** `SCHEDULED` with `scheduledAt <= now()` — so scheduled content goes live
automatically without a cron job.

## Common operations

```bash
npm run db:migrate   # apply migrations (production-safe: prisma migrate deploy)
npm run db:seed      # idempotent seed (roles, admin, languages, menus, samples)
npm run db:dev       # after editing schema.prisma: create + apply a new migration
npm run db:push      # schema sync without a migration (prototyping only)
npm run db:studio    # Prisma Studio
```

## Conventions

- IDs are `cuid`.
- All timestamps are `DateTime` with Prisma-managed `updatedAt`.
- Deleting a parent cascades to its translations; deleting media sets the
  referencing content's cover to `NULL`.
- Indexes cover status+publish-date, featured, sort order, locale pairs,
  analytics (type, createdAt) and (path).
- Raw IPs are **never** stored — `LoginAttempt.ipHash`, `Session.ipHash`,
  `ContactMessage.ipHash` and `AnalyticsEvent.visitorHash` hold salted hashes.
