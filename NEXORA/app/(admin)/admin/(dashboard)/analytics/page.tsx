import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader, StatCard } from '@/components/admin/ui';
import { EmptyState } from '@/components/ui/empty-state';
import { getAnalyticsOverview } from '@/lib/analytics';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Privacy-conscious analytics: aggregates of events actually recorded. */
export default async function AdminAnalyticsPage() {
  await requireUser();

  const [overview, projects, posts] = await Promise.all([
    getAnalyticsOverview(30),
    prisma.project.findMany({
      orderBy: { viewCount: 'desc' },
      take: 10,
      include: { translations: true },
    }),
    prisma.blogPost.findMany({
      orderBy: { viewCount: 'desc' },
      take: 10,
      include: { translations: true },
    }),
  ]);

  const max = Math.max(...overview.series.map((day) => day.count), 1);
  const hasData = Object.values(overview.totals).some((total) => total > 0);

  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description="Last 30 days. No cookies, no IPs, no cross-site tracking — only aggregated, pseudonymous events."
      />

      {!hasData ? (
        <EmptyState
          title="No analytics data yet"
          description="Events appear here once visitors browse the public site. Nothing on this page is estimated or fabricated."
        />
      ) : (
        <>
          <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Page views" value={overview.totals.PAGE_VIEW} />
            <StatCard label="Project views" value={overview.totals.PROJECT_VIEW} />
            <StatCard label="Article views" value={overview.totals.BLOG_VIEW} />
            <StatCard label="Contact submissions" value={overview.totals.CONTACT_SUBMIT} />
          </div>

          <section className="mb-8 rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="mb-6 font-semibold text-foreground">Page views per day</h2>
            <div className="flex h-40 items-end gap-1">
              {overview.series.map((day) => (
                <div
                  key={day.date}
                  className="group relative flex-1"
                  title={`${day.date}: ${day.count}`}
                >
                  <div
                    className="w-full rounded-t bg-accent-gradient transition-opacity group-hover:opacity-100"
                    style={{
                      height: `${Math.max((day.count / max) * 100, day.count > 0 ? 4 : 1)}%`,
                      opacity: day.count > 0 ? 0.85 : 0.25,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted">
              <span>{overview.series[0]?.date}</span>
              <span>{overview.series[overview.series.length - 1]?.date}</span>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
              <h2 className="mb-4 font-semibold text-foreground">Top pages</h2>
              <ul className="space-y-2 text-sm">
                {overview.topPaths.map((row) => (
                  <li key={row.path} className="flex justify-between gap-3">
                    <span className="truncate font-mono text-xs text-muted">{row.path}</span>
                    <span className="font-medium text-foreground">{row.count}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
              <h2 className="mb-4 font-semibold text-foreground">Most viewed projects</h2>
              <ul className="space-y-2 text-sm">
                {projects.map((project) => (
                  <li key={project.id} className="flex justify-between gap-3">
                    <span className="truncate text-muted">
                      {project.translations.find((t) => t.locale === 'en')?.title ?? project.slug}
                    </span>
                    <span className="font-medium text-foreground">{project.viewCount}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
              <h2 className="mb-4 font-semibold text-foreground">Most viewed articles</h2>
              <ul className="space-y-2 text-sm">
                {posts.map((post) => (
                  <li key={post.id} className="flex justify-between gap-3">
                    <span className="truncate text-muted">
                      {post.translations.find((t) => t.locale === 'en')?.title ?? post.slug}
                    </span>
                    <span className="font-medium text-foreground">{post.viewCount}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  );
}
