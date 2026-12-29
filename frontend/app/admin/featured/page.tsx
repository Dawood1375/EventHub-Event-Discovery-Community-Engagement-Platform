'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Star } from 'lucide-react';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatEventDate } from '@/lib/utils';
import { getAllEventsAdmin, toggleFeatured } from '@/lib/api/events';
import type { EventItem } from '@/types';

export default function AdminFeaturedPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.strapiToken as string | undefined;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    getAllEventsAdmin(token, 'approved')
      .then((res) => setEvents(res.data))
      .finally(() => setLoading(false));
  }, [status, token]);

  async function handleToggle(event: EventItem) {
    if (!token) return;
    setBusyId(event.id);
    try {
      const res = await toggleFeatured(event.id, token);
      setEvents((prev) => prev.map((e) => (e.id === event.id ? { ...e, is_featured: res.data.is_featured } : e)));
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <PageSkeleton variant="table" label="Loading approved events" />;

  const featured = events.filter((e) => e.is_featured);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy-900">Featured events</h1>
      <p className="mt-1 text-ink-muted">
        Toggle which approved events appear in the homepage&apos;s Featured Events section ({featured.length} currently featured).
      </p>

      <div className="mt-6">
        {events.length === 0 ? (
          <EmptyState icon={Star} title="No approved events yet" description="Approve events from the Pending Events tab first." />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {events.map((event) => (
              <div key={event.id} className="card flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-navy-900">{event.title}</p>
                  <p className="text-xs text-ink-muted">
                    {event.category?.name} &middot; {formatEventDate(event.date_time)}
                  </p>
                </div>
                <button
                  onClick={() => handleToggle(event)}
                  disabled={busyId === event.id}
                  className={`shrink-0 rounded-control px-3 py-2 text-xs font-semibold ${
                    event.is_featured ? 'bg-warning-bg text-warning' : 'bg-bg text-ink-muted hover:bg-border'
                  }`}
                >
                  <Star className={`mr-1 inline h-3.5 w-3.5 ${event.is_featured ? 'fill-warning' : ''}`} />
                  {event.is_featured ? 'Featured' : 'Feature it'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
