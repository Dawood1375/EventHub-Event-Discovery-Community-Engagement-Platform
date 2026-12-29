'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { StatCard } from '@/components/dashboard/StatCard';
import { PendingApprovalsTable } from '@/components/admin/PendingApprovalsTable';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ClipboardList, CalendarDays, Users, Star } from 'lucide-react';
import { getAllEventsAdmin } from '@/lib/api/events';
import { getAllUsers } from '@/lib/api/users';
import type { EventItem } from '@/types';

export default function AdminPendingPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.strapiToken as string | undefined;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [allEventsCount, setAllEventsCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [featuredCount, setFeaturedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    Promise.all([getAllEventsAdmin(token), getAllUsers(token)])
      .then(([eventsRes, usersRes]) => {
        setEvents(eventsRes.data.filter((e) => e.status === 'pending'));
        setAllEventsCount(eventsRes.data.filter((e) => e.status === 'approved').length);
        setFeaturedCount(eventsRes.data.filter((e) => e.is_featured).length);
        setUsersCount(usersRes.length);
      })
      .finally(() => setLoading(false));
  }, [status, token]);

  function handleEventChange(updated: EventItem) {
    setEvents((prev) => prev.filter((e) => e.id !== updated.id));
  }

  if (loading) return <PageSkeleton variant="table" label="Loading pending events" />;

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-semibold tracking-tight text-navy-900">Pending approvals</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Pending Review" value={events.length} icon={ClipboardList} />
        <StatCard label="Published Events" value={allEventsCount} icon={CalendarDays} />
        <StatCard label="Registered Users" value={usersCount} icon={Users} />
        <StatCard label="Featured Events" value={featuredCount} icon={Star} />
      </div>

      {token && <PendingApprovalsTable events={events} token={token} onChange={handleEventChange} />}
    </div>
  );
}
