import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/** Activity log: who did what, when (IP addresses are pseudonymised). */
export default async function AdminLogsPage() {
  await requireUser();

  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="Activity logs"
        description="Most recent 100 events (authentication, content changes, uploads, settings)."
      />

      {logs.length === 0 ? (
        <EmptyState title="No activity yet" description="Actions will be logged here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
                <th className="p-4 text-start">When</th>
                <th className="p-4 text-start">User</th>
                <th className="p-4 text-start">Action</th>
                <th className="p-4 text-start">Entity</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                >
                  <td className="p-4 text-muted">
                    {formatDate(log.createdAt, 'en')}{' '}
                    <span className="text-xs">
                      {log.createdAt.toISOString().slice(11, 16)} UTC
                    </span>
                  </td>
                  <td className="p-4 text-foreground">{log.user?.name ?? 'system'}</td>
                  <td className="p-4 font-mono text-xs text-accent">{log.action}</td>
                  <td className="p-4 text-muted">
                    {log.entityType ? `${log.entityType} · ${(log.entityId ?? '').slice(0, 8)}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
