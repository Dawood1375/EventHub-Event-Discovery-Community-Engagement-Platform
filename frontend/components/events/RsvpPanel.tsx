'use client';

import { useState, useEffect } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { Bookmark, BookmarkCheck, Loader2, CheckCircle2, XCircle, Ticket } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { createRsvp, cancelRsvp, getMyRsvps } from '@/lib/api/rsvp';
import { toggleBookmark, getMyBookmarks } from '@/lib/api/bookmarks';
import type { EventItem } from '@/types';

/**
 * Iconic Luma-style Registration card placed inside the event invite flow.
 */
export function RsvpPanel({ event }: { event: EventItem }) {
  const { data: session, status } = useSession();
  const token = (session as { strapiToken?: string } | null)?.strapiToken;

  const [rsvpId, setRsvpId] = useState<number | null>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [loadingRsvp, setLoadingRsvp] = useState(false);
  const [loadingBookmark, setLoadingBookmark] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPast = new Date(event.date_time).getTime() < Date.now();
  const rsvped = rsvpId !== null;

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    getMyRsvps(token)
      .then((res) => {
        const mine = res.data.find((r) => r.event?.id === event.id);
        setRsvpId(mine ? mine.id : null);
      })
      .catch(() => {});
    getMyBookmarks(token)
      .then((res) => setBookmarked(res.data.some((b) => b.event?.id === event.id)))
      .catch(() => {});
  }, [status, token, event.id]);

  async function handleRsvp() {
    setError(null);
    if (status !== 'authenticated' || !token) {
      signIn(undefined, { callbackUrl: window.location.pathname });
      return;
    }
    setLoadingRsvp(true);
    const previous = rsvpId;
    // Optimistic: show the new state now, restore it if the request fails.
    setRsvpId(rsvped ? null : -1);
    try {
      if (rsvped) {
        await cancelRsvp(previous!, token);
      } else {
        const res = await createRsvp(event.id, token);
        setRsvpId(res.data.id);
      }
    } catch (e) {
      setRsvpId(previous);
      setError((e as Error).message || 'Could not update your RSVP. Please try again.');
    } finally {
      setLoadingRsvp(false);
    }
  }

  async function handleBookmark() {
    setError(null);
    if (status !== 'authenticated' || !token) {
      signIn(undefined, { callbackUrl: window.location.pathname });
      return;
    }
    setLoadingBookmark(true);
    const wasBookmarked = bookmarked;
    setBookmarked(!wasBookmarked);
    try {
      const res = await toggleBookmark(event.id, token);
      setBookmarked(res.bookmarked);
    } catch (e) {
      setBookmarked(wasBookmarked);
      setError((e as Error).message || 'Could not save this event.');
    } finally {
      setLoadingBookmark(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-colors duration-200">
      <div className="flex items-center justify-between border-b border-border bg-subtle/60 px-5 py-2.5 text-[13px]">
        <span className="font-medium text-ink-muted">Registration</span>
        <span className="tabular-nums font-semibold text-navy-900">{event.source_url ? 'See source' : formatPrice(event.ticket_price)}</span>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-subtle text-ink-muted">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-[14px] leading-relaxed text-ink">
            {isPast
              ? 'Registration is closed because this event has already taken place.'
              : rsvped
                ? "You're registered for this event. Check your dashboard anytime for updates."
                : 'Welcome! To join this event, reserve your spot below in one click.'}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-danger/20 bg-danger-bg/60 px-3 py-2 text-[13px] text-danger">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            onClick={handleRsvp}
            disabled={loadingRsvp || (isPast && !rsvped)}
            className={
              rsvped
                ? 'btn flex-1 rounded-xl border border-success/30 bg-success-bg text-success hover:bg-success-bg/80'
                : 'btn-primary flex-1 rounded-xl'
            }
          >
            {loadingRsvp ? <Loader2 className="h-4 w-4 animate-spin" /> : rsvped ? <CheckCircle2 className="h-4 w-4" /> : null}
            {rsvped ? "You're Going" : 'Register for Event'}
          </button>

          <button
            onClick={handleBookmark}
            disabled={loadingBookmark}
            className="btn-secondary rounded-xl sm:px-4"
            aria-label={bookmarked ? 'Remove from saved events' : 'Save event'}
          >
            {loadingBookmark ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : bookmarked ? (
              <BookmarkCheck className="h-4 w-4 text-brand" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {rsvped && (
          <button
            onClick={handleRsvp}
            disabled={loadingRsvp}
            className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:text-danger"
          >
            <XCircle className="h-3.5 w-3.5" /> Cancel registration
          </button>
        )}
      </div>
    </div>
  );
}
