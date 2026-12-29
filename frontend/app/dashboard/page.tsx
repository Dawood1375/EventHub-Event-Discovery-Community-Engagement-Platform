'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { CalendarCheck, Bookmark as BookmarkIcon, FileClock, PlusCircle } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { EventCard } from '@/components/events/EventCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge } from '@/components/ui/Badge';
import { getMyRsvps } from '@/lib/api/rsvp';
import { getMyBookmarks } from '@/lib/api/bookmarks';
import { getMySubmissions } from '@/lib/api/events';
import { formatEventDate } from '@/lib/utils';
import type { Rsvp, Bookmark, EventItem } from '@/types';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const token = (session as { strapiToken?: string } | null)?.strapiToken;

  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [submissions, setSubmissions] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    Promise.all([getMyRsvps(token), getMyBookmarks(token), getMySubmissions(token)])
      .then(([r, b, s]) => {
        setRsvps(r.data);
        setBookmarks(b.data);
        setSubmissions(s.data);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [status, token]);

  if (status === 'loading' || loading) return <PageSkeleton variant="dashboard" label="Loading your dashboard" className="page-container py-10" />;
  if (error) return <div className="page-container max-w-xl py-16"><ErrorState message="We couldn't load your dashboard." onRetry={() => location.reload()} /></div>;

  const registered = rsvps
    .map((r) => r.event)
    .filter(Boolean)
    .sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime());

  return (
    <div className="page-container max-w-6xl py-8 sm:py-12">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">Welcome back, {session?.user?.name?.split(' ')[0]}</h1>
          <p className="mt-1 text-ink-muted">Here&apos;s what&apos;s happening with your events.</p>
        </div>
        <Link href="/events/submit" className="btn-primary self-start sm:self-auto">
          <PlusCircle className="h-4 w-4" /> Submit an Event
        </Link>
      </div>

      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Registered Events" value={registered.length} icon={CalendarCheck} />
        <StatCard label="Saved Events" value={bookmarks.length} icon={BookmarkIcon} />
        <StatCard label="Pending Submissions" value={submissions.filter((s) => s.status === 'pending').length} icon={FileClock} />
      </div>

      <section className="mb-12">
        <h2 className="section-title mb-4">Your Registered Events</h2>
        {registered.length === 0 ? (
          <EmptyState icon={CalendarCheck} title="No RSVPs yet" description="Browse events and RSVP to see them here." action={<Link href="/" className="btn-primary">Explore Events</Link>} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {registered.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        )}
      </section>

      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title">Saved Events</h2>
          <Link href="/bookmarks" className="text-sm font-semibold text-brand hover:underline">View all</Link>
        </div>
        {bookmarks.length === 0 ? (
          <EmptyState icon={BookmarkIcon} title="No saved events" description="Tap the bookmark button on any event to save it here." />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.slice(0, 3).map((b) => <EventCard key={b.id} event={b.event} />)}
          </div>
        )}
      </section>

      <section>
        <h2 className="section-title mb-4">My Submitted Events</h2>
        {submissions.length === 0 ? (
          <EmptyState icon={FileClock} title="You haven't submitted any events" description="Have a community event to share? Submit it for review." action={<Link href="/events/submit" className="btn-primary">Submit an Event</Link>} />
        ) : (
          <>
            {/* Phones: stacked cards */}
            <ul className="space-y-3 md:hidden">
              {submissions.map((event) => (
                <li key={event.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-navy-900">{event.title}</p>
                    <StatusBadge status={event.status} />
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{event.category?.name} &middot; {formatEventDate(event.date_time)}</p>
                  {event.status === 'rejected' && event.rejection_reason && <p className="mt-2 text-xs text-danger">Reason: {event.rejection_reason}</p>}
                </li>
              ))}
            </ul>
            {/* Tablet+: table */}
            <div className="card hidden overflow-hidden md:block">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-border bg-subtle/50 text-[12px] font-medium text-ink-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Event</th>
                    <th className="px-4 py-2.5 font-medium">Category</th>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {submissions.map((event) => (
                    <tr key={event.id} className="transition-colors hover:bg-subtle/40">
                      <td className="px-4 py-3 font-medium text-navy-900">
                        {event.status === 'approved' ? <Link href={`/events/${event.slug}`} className="hover:text-brand">{event.title}</Link> : event.title}
                        {event.status === 'rejected' && event.rejection_reason && <span className="mt-0.5 block text-xs font-normal text-danger">Reason: {event.rejection_reason}</span>}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{event.category?.name}</td>
                      <td className="tabular-nums px-4 py-3 text-ink-muted">{formatEventDate(event.date_time)}</td>
                      <td className="px-4 py-3"><StatusBadge status={event.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
