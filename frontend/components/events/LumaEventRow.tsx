'use client';

import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { cn, formatEventTime, formatPrice, getInitials } from '@/lib/utils';
import { EventCover } from './EventCover';
import type { EventItem } from '@/types';

/**
 * Iconic Luma-style horizontal event card designed for date-grouped timeline feeds.
 */
export function LumaEventRow({
  event,
  selected,
  onHover,
}: {
  event: EventItem;
  selected?: boolean;
  onHover?: (id: number | null) => void;
}) {
  const price = event.source_url ? 'See source' : formatPrice(event.ticket_price);
  const hostName = event.organizer?.name;

  return (
    <Link
      href={`/events/${event.slug}`}
      onMouseEnter={() => onHover?.(event.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(event.id)}
      onBlur={() => onHover?.(null)}
      className={cn(
        'group flex items-stretch justify-between gap-4 rounded-2xl border bg-surface p-4 transition-all duration-200 sm:gap-6 sm:p-5',
        selected
          ? 'border-border-strong shadow-card-hover'
          : 'border-border hover:border-border-strong hover:shadow-card-hover'
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="tabular-nums text-[13px] font-medium text-ink-muted">
          {formatEventTime(event.date_time)}
        </p>

        <h3 className="mt-1 line-clamp-2 font-heading text-[17px] font-semibold leading-snug tracking-tight text-navy-900 transition-colors group-hover:text-brand sm:text-[18px]">
          {event.title}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-[13px] text-ink-muted">
          {hostName && (
            <p className="flex items-center gap-2 truncate">
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-subtle text-[9px] font-semibold text-ink"
                aria-hidden="true"
              >
                {getInitials(hostName)}
              </span>
              <span className="truncate">By {hostName}</span>
            </p>
          )}
          {event.venue && (
            <p className="flex items-center gap-2 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
              <span className="truncate">
                {event.venue.street_address}, {event.venue.city}
              </span>
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-[12px] text-ink-muted">
          <span className="tabular-nums font-medium text-navy-900">{price}</span>
          {event.category?.name && (
            <>
              <span aria-hidden="true">·</span>
              <span>{event.category.name}</span>
            </>
          )}
          {event.is_featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-brand">Featured</span>
            </>
          )}
        </div>
      </div>

      <div className="h-[100px] w-[100px] shrink-0 overflow-hidden rounded-xl border border-border bg-subtle sm:h-[124px] sm:w-[124px]">
        <EventCover
          event={event}
          className="h-full w-full group-hover:[&>img]:scale-[1.04]"
          iconClassName="h-10 w-10"
        />
      </div>
    </Link>
  );
}
