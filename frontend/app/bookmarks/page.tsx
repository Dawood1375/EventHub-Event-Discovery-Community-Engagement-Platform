'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Bookmark as BookmarkIcon } from 'lucide-react';
import Link from 'next/link';
import { EventGrid } from '@/components/events/EventGrid';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { getMyBookmarks } from '@/lib/api/bookmarks';
import type { Bookmark } from '@/types';

export default function BookmarksPage() {
  const { data: session, status } = useSession();
  const token = (session as { strapiToken?: string } | null)?.strapiToken;
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    getMyBookmarks(token)
      .then((res) => setBookmarks(res.data))
      .catch(() => setBookmarks([]))
      .finally(() => setLoading(false));
  }, [status, token]);

  return (
    <div className="page-container max-w-6xl py-8 sm:py-12">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">Saved events</h1>
      <p className="mt-1 text-ink-muted">Events you&apos;ve bookmarked for later.</p>

      <div className="mt-8">
        {status === 'loading' || loading ? (
          <PageSkeleton variant="cards" label="Loading saved events" />
        ) : bookmarks.length === 0 ? (
          <EmptyState icon={BookmarkIcon} title="Nothing saved yet" description="Tap the bookmark button on any event's page to save it here." action={<Link href="/" className="btn-primary">Explore Events</Link>} />
        ) : (
          <EventGrid events={bookmarks.map((b) => b.event).filter(Boolean)} />
        )}
      </div>
    </div>
  );
}
