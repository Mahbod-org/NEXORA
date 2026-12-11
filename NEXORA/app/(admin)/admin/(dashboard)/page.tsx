import Link from 'next/link';
import { Activity, Eye, FileText, FolderKanban, Inbox, MessageSquare } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader, MessageStatusBadge, StatCard } from '@/components/admin/ui';
import { getAnalyticsOverview } from '@/lib/analytics';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/** Dashboard overview with real counts and recent activity. */
export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: { denied?: string };
}) {
  const user = await requireUser();

  const [
    projectCount,
    publishedProjects,
    postCount,
    publishedPosts,
    newMessages,
    mediaCount,
    userCount,
    recentMessages,
    recentActivity,
    analytics,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: 'PUBLISHED' } }),
    prisma.blogPost.count(),
    prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.media.count(),
    prisma.user.count(),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { user: { select: { name: true } } },
    }),
    getAnalyticsOverview(7),
  ]);

  const last7Days = analytics.series.reduce((sum, day) => sum + day.count, 0);

  return (
    <>
      <AdminPageHeader
        title={`Welcome, ${user.name}`}
        description="Live numbers from the database — nothing on this page is estimated."
      />

      {searchParams.denied ? (
        <p className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-500">
          You do not have permission to open that section.
        </p>
      ) : null}

      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Published projects"
          value={`${publishedProjects} / ${projectCount}`}
          hint="published / total"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="Published articles"
          value={`${publishedPosts} / ${postCount}`}
          hint="published / total"
          icon={<FileText className="h-5 w-5" />}
        />
        <StatCard
          label="New messages"
          value={newMessages}
          hint="unread contact submissions"
          icon={<Inbox className="h-5 w-5" />}
        />
        <StatCard
          label="Page views (7 days)"
          value={last7Days}
          hint={`${analytics.totals.PROJECT_VIEW} project · ${analytics.totals.BLOG_VIEW} blog views`}
          icon={<Eye className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="mb-4 font-semibold text-foreground">Recent messages</h2>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-muted">No contact messages yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentMessages.map((message) => (
                <li key={message.id} className="flex items-center gap-3">
                  <Link
                    href={`/admin/messages/${message.id}`}
                    className="min-w-0 flex-1 transition-colors hover:text-primary"
                  >
                    <p className="truncate text-sm font-medium text-foreground">
                      {message.subject}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {message.name} · {formatDate(message.createdAt, 'en')}
                    </p>
                  </Link>
                  <MessageStatusBadge status={message.status} />
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/admin/messages"
            className="mt-4 inline-block text-sm text-primary transition-colors hover:text-primary-hover"
          >
            All messages →
          </Link>
        </section>

        <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-foreground">
            <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
            Recent activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-muted">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recentActivity.map((log) => (
                <li key={log.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="font-mono text-xs text-accent">{log.action}</span>
                    <span className="ms-2 text-muted">
                      {log.user?.name ?? 'system'}
                      {log.entityType ? ` · ${log.entityType}` : ''}
                    </span>
                  </span>
                  <time className="shrink-0 text-xs text-muted">
                    {formatDate(log.createdAt, 'en')}
                  </time>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/admin/logs"
            className="mt-4 inline-block text-sm text-primary transition-colors hover:text-primary-hover"
          >
            Full log →
          </Link>
        </section>
      </div>
    </>
  );
}
