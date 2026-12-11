import Link from 'next/link';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader, MessageStatusBadge } from '@/components/admin/ui';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'NEW', label: 'New' },
  { value: 'READ', label: 'Read' },
  { value: 'REPLIED', label: 'Replied' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  await requireUser();
  const status = STATUS_TABS.some((tab) => tab.value === (searchParams.status ?? ''))
    ? (searchParams.status ?? '')
    : '';

  const [messages, counts] = await Promise.all([
    prisma.contactMessage.findMany({
      where: status ? { status: status as 'NEW' } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.contactMessage.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  const countByStatus = Object.fromEntries(
    counts.map((row) => [row.status, row._count._all])
  );

  return (
    <>
      <AdminPageHeader
        title="Contact messages"
        description="Every contact form submission is persisted here, even when email notifications are disabled."
      />

      <div className="mb-5 flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.value;
          const count =
            tab.value === ''
              ? Object.values(countByStatus).reduce((sum, value) => sum + value, 0)
              : countByStatus[tab.value] ?? 0;
          return (
            <Link
              key={tab.value || 'all'}
              href={tab.value ? `/admin/messages?status=${tab.value}` : '/admin/messages'}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted hover:border-primary/50'
              }`}
            >
              {tab.label} ({count})
            </Link>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="p-4 text-start">Name</th>
              <th className="p-4 text-start">Subject</th>
              <th className="p-4 text-start">Locale</th>
              <th className="p-4 text-start">Status</th>
              <th className="p-4 text-start">Received</th>
            </tr>
          </thead>
          <tbody>
            {messages.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted">
                  No messages in this view yet.
                </td>
              </tr>
            ) : (
              messages.map((message) => (
                <tr
                  key={message.id}
                  className="border-b border-border/60 last:border-0 hover:bg-elevated/50"
                >
                  <td className="p-4">
                    <Link
                      href={`/admin/messages/${message.id}`}
                      className="font-medium text-foreground transition-colors hover:text-primary"
                    >
                      {message.name}
                    </Link>
                    <span className="block text-xs text-muted" dir="ltr">
                      {message.email}
                    </span>
                  </td>
                  <td className="max-w-xs truncate p-4 text-muted">
                    <Link href={`/admin/messages/${message.id}`} className="hover:text-primary">
                      {message.subject}
                    </Link>
                  </td>
                  <td className="p-4 text-muted">{message.locale.toUpperCase()}</td>
                  <td className="p-4"><MessageStatusBadge status={message.status} /></td>
                  <td className="p-4 text-muted">{formatDate(message.createdAt, 'en')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
