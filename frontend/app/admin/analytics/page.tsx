'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { CalendarDays, Users, ClipboardList, Star, TrendingUp } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { getAllEventsAdmin } from '@/lib/api/events';
import { getAllUsers } from '@/lib/api/users';
import type { EventItem, PublicUser } from '@/types';

export default function AdminAnalyticsPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.strapiToken as string | undefined;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    Promise.all([getAllEventsAdmin(token), getAllUsers(token)])
      .then(([e, u]) => {
        setEvents(e.data);
        setUsers(u);
      })
      .finally(() => setLoading(false));
  }, [status, token]);

  if (loading) return <PageSkeleton variant="stats" label="Loading analytics" />;

  const approved = events.filter((e) => e.status === 'approved');
  const pending = events.filter((e) => e.status === 'pending');
  const featured = events.filter((e) => e.is_featured);

  const byCategory = approved.reduce<Record<string, number>>((acc, e) => {
    const name = e.category?.name || 'Uncategorized';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const maxCount = Math.max(1, ...Object.values(byCategory));

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy-900">Analytics</h1>
        <p className="mt-1 text-[13px] text-ink-muted">Overview of published events, moderation queue, and community growth.</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Published events" value={approved.length} icon={CalendarDays} />
        <StatCard label="Pending review" value={pending.length} icon={ClipboardList} />
        <StatCard label="Registered users" value={users.length} icon={Users} />
        <StatCard label="Featured events" value={featured.length} icon={Star} />
      </div>

      <div className="card p-6">
        <h2 className="mb-5 flex items-center gap-2 font-heading text-[15px] font-semibold text-navy-900">
          <TrendingUp className="h-4 w-4 text-ink-faint" /> Published events by category
        </h2>
        <div className="space-y-4">
          {Object.entries(byCategory)
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => (
              <div key={name}>
                <div className="mb-1.5 flex justify-between text-[13px]">
                  <span className="font-medium text-ink">{name}</span>
                  <span className="tabular-nums text-ink-muted">{count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
                  <div className="h-full rounded-full bg-cta" style={{ width: `${(count / maxCount) * 100}%` }} />
                </div>
              </div>
            ))}
          {Object.keys(byCategory).length === 0 && (
            <p className="text-[13px] text-ink-muted">No approved events yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
