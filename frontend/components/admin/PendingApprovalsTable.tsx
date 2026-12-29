'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, X, Loader2, ClipboardCheck } from 'lucide-react';
import { formatEventDate } from '@/lib/utils';
import { approveEvent, rejectEvent } from '@/lib/api/events';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { EventItem } from '@/types';

export function PendingApprovalsTable({ events, token, onChange }: { events: EventItem[]; token: string; onChange: (updated: EventItem) => void }) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [rejecting, setRejecting] = useState<EventItem | null>(null);
  const [reason, setReason] = useState('');

  async function run(event: EventItem, fn: () => Promise<{ data: EventItem }>) {
    setBusyId(event.id);
    setError(null);
    try {
      const res = await fn();
      onChange(res.data);
    } catch (e) {
      setError((e as Error).message || 'Action failed.');
    } finally {
      setBusyId(null);
    }
  }

  // Hide the row at once; it comes back if the server refuses.
  const hide = (id: number, on: boolean) =>
    setHidden((prev) => (on ? [...prev, id] : prev.filter((x) => x !== id)));
  const handleApprove = async (event: EventItem) => {
    hide(event.id, true);
    await run(event, () => approveEvent(event.id, token));
    hide(event.id, false);
  };
  const handleReject = (event: EventItem) => {
    setReason('');
    setRejecting(event);
  };

  const visible = events.filter((e) => !hidden.includes(e.id));

  if (visible.length === 0 && !rejecting) {
    return <EmptyState icon={ClipboardCheck} title="All caught up" description="There are no pending events waiting for review." />;
  }

  const Actions = ({ event }: { event: EventItem }) => (
    <div className="flex gap-2">
      <button onClick={() => handleApprove(event)} disabled={busyId === event.id} className="btn btn-sm gap-1 bg-success-bg text-success hover:opacity-80">
        {busyId === event.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve
      </button>
      <button onClick={() => handleReject(event)} disabled={busyId === event.id} className="btn btn-sm gap-1 bg-danger-bg text-danger hover:opacity-80">
        <X className="h-3.5 w-3.5" /> Reject
      </button>
    </div>
  );

  return (
    <div>
      {error && <p role="alert" className="mb-3 rounded-control bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>}

      <ConfirmDialog
        open={!!rejecting}
        title="Reject this event?"
        confirmLabel="Reject event"
        danger
        onClose={() => setRejecting(null)}
        onConfirm={async () => {
          if (!rejecting) return;
          const res = await rejectEvent(rejecting.id, token, reason.trim() || undefined);
          onChange(res.data);
        }}
      >
        <p>&quot;{rejecting?.title}&quot; will be hidden from the public site and the submitter will see it as rejected.</p>
        <div>
          <label htmlFor="reject-reason" className="label">Reason (optional, shown to the submitter)</label>
          <textarea id="reject-reason" rows={3} maxLength={500} className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Missing venue details" />
        </div>
      </ConfirmDialog>
      <ul className="space-y-3 md:hidden">
        {visible.map((event) => (
          <li key={event.id} className="card p-4">
            <p className="font-semibold text-navy-900">{event.title}</p>
            <p className="mt-1 text-xs text-ink-muted">{event.category?.name} &middot; {formatEventDate(event.date_time)}</p>
            <p className="mt-0.5 truncate text-xs text-ink-muted">By {event.submitted_by?.email || event.submitted_by?.username || '—'}</p>
            <div className="mt-3"><Actions event={event} /></div>
          </li>
        ))}
      </ul>

      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left text-[13px]">
          <thead className="border-b border-border bg-subtle/50 text-[12px] font-medium text-ink-muted">
            <tr>
              <th className="px-4 py-2.5 font-medium">Event</th>
              <th className="px-4 py-2.5 font-medium">Category</th>
              <th className="px-4 py-2.5 font-medium">Submitted by</th>
              <th className="px-4 py-2.5 font-medium">Date</th>
              <th className="px-4 py-2.5 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visible.map((event) => (
              <tr key={event.id} className="transition-colors hover:bg-subtle/40">
                <td className="px-4 py-3 font-medium text-navy-900">
                  <Link href={`/events/${event.slug}`} className="hover:text-brand">{event.title}</Link>
                </td>
                <td className="px-4 py-3 text-ink-muted">{event.category?.name}</td>
                <td className="px-4 py-3 text-ink-muted">{event.submitted_by?.email || event.submitted_by?.username || '—'}</td>
                <td className="tabular-nums px-4 py-3 text-ink-muted">{formatEventDate(event.date_time)}</td>
                <td className="px-4 py-3"><Actions event={event} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
