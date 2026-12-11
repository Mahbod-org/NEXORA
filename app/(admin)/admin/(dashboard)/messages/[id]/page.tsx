import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import prisma from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { AdminPageHeader } from '@/components/admin/ui';
import { DeleteButton } from '@/components/admin/delete-button';
import { MessageActions } from '../message-actions';
import { deleteMessage } from '../actions';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function MessageDetailPage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser();

  const message = await prisma.contactMessage.findUnique({ where: { id: params.id } });
  if (!message) notFound();

  return (
    <>
      <Link
        href="/admin/messages"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to messages
      </Link>

      <AdminPageHeader
        title={message.subject}
        description={`${message.name} · ${message.email} · ${formatDate(message.createdAt, 'en')}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <article className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <p className="whitespace-pre-wrap leading-8 text-foreground/90">{message.message}</p>
        </article>

        <aside className="space-y-5">
          <MessageActions
            id={message.id}
            status={message.status}
            notes={message.adminNotes ?? ''}
          />
          <div className="rounded-xl border border-border bg-surface p-5 text-sm shadow-card">
            <h3 className="mb-2 font-semibold text-foreground">Metadata</h3>
            <dl className="space-y-1.5 text-muted">
              <div className="flex justify-between gap-2">
                <dt>Locale</dt>
                <dd>{message.locale.toUpperCase()}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>User agent</dt>
                <dd className="truncate text-xs" title={message.userAgent ?? ''}>
                  {message.userAgent?.slice(0, 40) ?? '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>IP (hashed)</dt>
                <dd className="font-mono text-xs">{message.ipHash?.slice(0, 12) ?? '—'}…</dd>
              </div>
            </dl>
          </div>
          <DeleteButton
            action={deleteMessage}
            id={message.id}
            label="Delete message"
            className="w-full rounded-lg border border-red-500/40 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
          />
        </aside>
      </div>
    </>
  );
}
