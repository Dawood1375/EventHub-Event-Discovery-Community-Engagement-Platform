'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { EventsTable } from '@/components/admin/EventsTable';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { getAllEventsAdmin } from '@/lib/api/events';
import type { EventItem } from '@/types';

export default function AdminEventsPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.strapiToken as string | undefined;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    getAllEventsAdmin(token)
      .then((res) => setEvents(res.data))
      .finally(() => setLoading(false));
  }, [status, token]);

  function handleChange(updated: EventItem) {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  }

  if (loading) return <PageSkeleton variant="table" label="Loading events" />;

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-semibold tracking-tight text-navy-900">All events</h1>
      {token && (
        <EventsTable events={events} token={token} onChange={handleChange} onRemove={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))} filter={filter} onFilterChange={setFilter} />
      )}
    </div>
  );
}
