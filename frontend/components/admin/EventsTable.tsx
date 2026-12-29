'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, CalendarDays } from 'lucide-react';
import { formatEventDate, formatPrice, cn } from '@/lib/utils';
import { toggleFeatured } from '@/lib/api/events';
import { StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { EventActions } from '@/components/admin/EventActions';
import type { EventItem } from '@/types';

export function EventsTable({
  events, token, onChange, onRemove, filter, onFilterChange,
}: { events: EventItem[]; token: string; onChange: (updated: EventItem) => void; filter: string; onFilterChange: (f: string) => void; onRemove: (id: number) => void }) {
  const [busyId, setBusyId] = useState<number | null>(null);

  async function handleToggleFeatured(event: EventItem) {
    setBusyId(event.id);
    try {
      const res = await toggleFeatured(event.id, token);
      onChange({ ...event, is_featured: res.data.is_featured });
    } finally {
      setBusyId(null);
    }
  }

  const filtered = filter === 'all' ? events : events.filter((e) => e.status === filter);

  const FeatureBtn = ({ event }: { event: EventItem }) => (
    <button
      onClick={() => handleToggleFeatured(event)}
      disabled={busyId === event.id || event.status !== 'approved'}
      title={event.status !== 'approved' ? 'Only approved events can be featured' : event.is_featured ? 'Remove from featured' : 'Feature this event'}
      aria-label={event.is_featured ? 'Unfeature event' : 'Feature event'}
      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-bg disabled:opacity-30"
    >
      <Star className={`h-5 w-5 ${event.is_featured ? 'fill-warning text-warning' : 'text-ink-faint'}`} />
    </button>
  );

  return (
    <div>
      <Link href="/events/submit" className="btn-primary mb-4 inline-flex">New event</Link>
      <div className="mb-5 ml-3 inline-flex gap-1 overflow-x-auto rounded-lg bg-subtle p-1 scrollbar-none">
        {['all', 'approved', 'pending', 'rejected'].map((f) => (
          <button
            key={f}
            onClick={() => onFilterChange(f)}
            aria-pressed={filter === f}
            className={cn(
              'whitespace-nowrap rounded-md px-3 py-1.5 text-[12px] font-medium capitalize transition-colors',
              filter === f ? 'bg-surface text-navy-900 shadow-card' : 'text-ink-muted hover:text-navy-900'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No events match this filter" description="Choose another filter to see more events." />
      ) : (
        <>
          <ul className="space-y-3 md:hidden">
            {filtered.map((event) => (
              <li key={event.id} className="card flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-navy-900">{event.title}</p>
                  <p className="tabular-nums mt-0.5 text-[12px] text-ink-muted">{event.category?.name} · {formatEventDate(event.date_time)} · {formatPrice(event.ticket_price)}</p>
                  <div className="mt-2"><StatusBadge status={event.status} /></div>
                </div>
                <FeatureBtn event={event} />
                <EventActions event={event} token={token} onChange={onChange} onRemove={onRemove} />
              </li>
            ))}
          </ul>

          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead className="border-b border-border bg-subtle/50 text-[12px] font-medium text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Event</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 font-medium text-right">Price</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium text-right">Featured / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((event) => (
                  <tr key={event.id} className="transition-colors hover:bg-subtle/40">
                    <td className="px-4 py-3 font-medium text-navy-900"><Link href={`/events/${event.slug}`} className="hover:text-brand">{event.title}</Link></td>
                    <td className="px-4 py-3 text-ink-muted">{event.category?.name}</td>
                    <td className="tabular-nums px-4 py-3 text-ink-muted">{formatEventDate(event.date_time)}</td>
                    <td className="tabular-nums px-4 py-3 text-right text-ink">{formatPrice(event.ticket_price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={event.status} /></td>
                    <td className="px-4 py-3"><div className="flex justify-end"><FeatureBtn event={event} /><EventActions event={event} token={token} onChange={onChange} onRemove={onRemove} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
