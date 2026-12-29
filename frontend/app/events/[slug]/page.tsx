import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { ChevronRight, MapPin, ArrowUpRight } from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { getEventBySlug } from '@/lib/api/events';
import { ApiError } from '@/lib/api/client';
import { EventGallery } from '@/components/events/EventGallery';
import { RsvpPanel } from '@/components/events/RsvpPanel';
import { ReviewSection } from '@/components/events/ReviewSection';
import { MiniMapClient } from '@/components/map';
import { StatusBadge } from '@/components/ui/Badge';
import { formatLongDate, formatEventTime, getDateParts, getInitials } from '@/lib/utils';

export const dynamic = 'force-dynamic';

async function fetchEvent(slug: string) {
  try {
    const session = await getServerSession(authOptions);
    const token = (session as { strapiToken?: string } | null)?.strapiToken;
    const res = await getEventBySlug(slug, token);
    return res.data;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await fetchEvent(slug).catch(() => null);
  if (!event) return { title: 'Event not found' };
  return {
    title: event.title,
    description: event.short_description,
    openGraph: { title: event.title, description: event.short_description },
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await fetchEvent(slug);
  if (!event) notFound();

  const { month, day } = getDateParts(event.date_time);

  return (
    <div className="luma-aura min-h-[calc(100vh-4rem)]">
      <div className="page-container max-w-[980px] py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-muted">
          <Link href="/" className="transition-colors hover:text-navy-900">Explore</Link>
          <ChevronRight className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
          {event.category && (
            <>
              <Link href={`/?category=${event.category.slug}#discover`} className="transition-colors hover:text-navy-900">
                {event.category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
            </>
          )}
          <span className="line-clamp-1 font-medium text-navy-900">{event.title}</span>
        </nav>

        {/* Iconic Luma 2-column invite layout */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[330px_1fr] md:gap-10 lg:gap-12">
          {/* Left column: Square cover + Hosted By */}
          <aside className="space-y-6 md:sticky md:top-24 md:self-start">
            <EventGallery event={event} variant="square" />

            <div className="space-y-5 text-[13px]">
              {event.organizer && (
                <div>
                  <p className="border-b border-border pb-2 text-[12px] font-medium text-ink-muted">
                    Hosted By
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cta text-[11px] font-semibold text-cta-ink">
                      {getInitials(event.organizer.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-navy-900">{event.organizer.name}</p>
                      {event.organizer.contact_email && (
                        <p className="truncate text-[12px] text-ink-muted">{event.organizer.contact_email}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {event.category && (
                <div className="border-t border-border pt-4">
                  <Link
                    href={`/?category=${event.category.slug}#discover`}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-muted transition-colors hover:text-navy-900"
                  >
                    More in {event.category.name}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </aside>

          {/* Right column: Invite title, Date/Location rows, Registration card, About, Map, Reviews */}
          <div className="min-w-0 space-y-7">
            <div>
              {event.status !== 'approved' && (
                <div className="mb-3">
                  <StatusBadge status={event.status} />
                </div>
              )}

              <h1 className="font-heading text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-navy-900 sm:text-[40px]">
                {event.title}
              </h1>

              {event.status === 'rejected' && event.rejection_reason && (
                <div className="mt-4 rounded-xl border border-danger/20 bg-danger-bg/60 px-4 py-3 text-[13px] text-danger">
                  <strong>Rejected:</strong> {event.rejection_reason}
                </div>
              )}

              {/* Luma Date & Location rows */}
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface text-center shadow-sm">
                    <span className="text-[9px] font-semibold uppercase leading-none text-ink-muted">{month}</span>
                    <span className="tabular-nums mt-0.5 font-heading text-[15px] font-bold leading-none text-navy-900">{day}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-navy-900">{formatLongDate(event.date_time)}</p>
                    <p className="tabular-nums text-[13px] text-ink-muted">{formatEventTime(event.date_time)}</p>
                  </div>
                </div>

                {event.venue && (
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-ink-muted shadow-sm">
                      <MapPin className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${event.venue.latitude}&mlon=${event.venue.longitude}#map=16/${event.venue.latitude}/${event.venue.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-navy-900 transition-colors hover:text-brand"
                      >
                        <span className="truncate">{event.venue.street_address}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
                      </a>
                      <p className="text-[13px] text-ink-muted">
                        {event.venue.city}
                        {event.venue.region ? `, ${event.venue.region}` : ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {event.source_url && /^https?:\/\//i.test(event.source_url) && (
              <a
                href={event.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-brand"
              >
                View original listing and tickets
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            {/* Luma Registration Card */}
            <RsvpPanel event={event} />

            {/* About Event */}
            <section>
              <h2 className="border-b border-border pb-2 text-[13px] font-medium text-ink-muted">
                About Event
              </h2>
              <p className="mt-4 max-w-[65ch] whitespace-pre-line text-[15px] leading-[1.7] text-ink">
                {event.full_description}
              </p>
            </section>

            {/* Location Map */}
            {event.venue && (
              <section>
                <h2 className="border-b border-border pb-2 text-[13px] font-medium text-ink-muted">
                  Location
                </h2>
                <p className="mt-4 text-[14px] font-medium text-navy-900">{event.venue.street_address}</p>
                <p className="text-[13px] text-ink-muted">
                  {event.venue.city}
                  {event.venue.region ? `, ${event.venue.region}` : ''}
                </p>
                <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-subtle">
                  <MiniMapClient latitude={event.venue.latitude} longitude={event.venue.longitude} />
                </div>
              </section>
            )}

            {/* Reviews */}
            <section className="border-t border-border pt-7">
              <ReviewSection eventId={event.id} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
