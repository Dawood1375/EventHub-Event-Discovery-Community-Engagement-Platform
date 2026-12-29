'use client';

import Link from 'next/link';
import { cn, formatEventTime, formatEventDate, formatPrice, relativeDayLabel } from '@/lib/utils';
import { EventCover } from './EventCover';
import { DateBadge } from './DateBadge';
import type { EventItem } from '@/types';

export function EventCard({
  event,
  variant = 'default',
  selected,
  onHover,
}: {
  event: EventItem;
  variant?: 'default' | 'compact' | 'featured';
  selected?: boolean;
  onHover?: (id: number | null) => void;
}) {
  const when = relativeDayLabel(event.date_time);
  const price = formatPrice(event.ticket_price);

  // ---- Compact: clean divided row paired with the live map ----
  if (variant === 'compact') {
    return (
      <Link
        href={`/events/${event.slug}`}
        onMouseEnter={() => onHover?.(event.id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(event.id)}
        onBlur={() => onHover?.(null)}
        className={cn(
          'group flex items-center gap-3.5 px-3.5 py-3 transition-colors duration-150',
          selected ? 'bg-brand-soft' : 'bg-surface hover:bg-subtle/60'
        )}
      >
        <div className="h-[68px] w-[86px] shrink-0 overflow-hidden rounded-lg border border-border">
          <EventCover event={event} className="h-full w-full group-hover:[&>img]:scale-105" iconClassName="h-7 w-7" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[12px] text-ink-muted">
            <span className="truncate font-medium text-ink">{event.category?.name || 'Event'}</span>
            {when && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0 text-brand">{when}</span>
              </>
            )}
          </div>

          <p className="mt-0.5 line-clamp-1 font-heading text-[14px] font-semibold tracking-tight text-navy-900 group-hover:text-brand">
            {event.title}
          </p>

          <p className="tabular-nums mt-0.5 truncate text-[12px] text-ink-muted">
            {formatEventDate(event.date_time)} · {formatEventTime(event.date_time)}
          </p>

          <div className="mt-1 flex items-center justify-between gap-2 text-[12px]">
            <span className="truncate text-ink-faint">{event.venue?.city || 'Location TBA'}</span>
            <span className="tabular-nums shrink-0 font-semibold text-navy-900">{price}</span>
          </div>
        </div>
      </Link>
    );
  }

  // ---- Featured: Airbnb/Luma editorial photo-first card ----
  if (variant === 'featured') {
    return (
      <Link
        href={`/events/${event.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-all duration-200 hover:border-border-strong hover:shadow-card-hover"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-subtle">
          <EventCover
            event={event}
            priority
            className="h-full w-full group-hover:[&>img]:scale-[1.03]"
            iconClassName="h-14 w-14"
          />
          <div className="absolute left-3 top-3">
            <DateBadge iso={event.date_time} />
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-1.5 text-[12px] text-ink-muted">
            <span className="font-medium text-ink">{event.category?.name || 'Event'}</span>
            <span aria-hidden="true">·</span>
            <span>Featured</span>
            {when && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-brand">{when}</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-1 font-heading text-[17px] font-semibold tracking-tight text-navy-900 transition-colors group-hover:text-brand">
            {event.title}
          </h3>

          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-muted">
            {event.short_description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3.5 text-[12px] text-ink-muted">
            <span className="tabular-nums truncate">
              {formatEventTime(event.date_time)}
              {event.venue ? ` · ${event.venue.street_address.split(',')[0]}` : ''}
            </span>
            <span className="tabular-nums shrink-0 text-[13px] font-semibold text-navy-900">{price}</span>
          </div>
        </div>
      </Link>
    );
  }

  // ---- Default: balanced editorial grid card ----
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-all duration-200 hover:border-border-strong hover:shadow-card-hover"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-subtle">
        <EventCover
          event={event}
          className="h-full w-full group-hover:[&>img]:scale-[1.03]"
          iconClassName="h-12 w-12"
        />
        <div className="absolute left-3 top-3">
          <DateBadge iso={event.date_time} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-[12px] text-ink-muted">
          <span className="font-medium text-ink">{event.category?.name || 'Event'}</span>
          {when && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-brand">{when}</span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-2 font-heading text-[15px] font-semibold leading-snug tracking-tight text-navy-900 transition-colors group-hover:text-brand">
          {event.title}
        </h3>

        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-muted">{event.short_description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-[12px] text-ink-muted">
          <span className="tabular-nums truncate">
            {formatEventDate(event.date_time)}
            {event.venue ? ` · ${event.venue.city}` : ''}
          </span>
          <span className="tabular-nums shrink-0 font-semibold text-navy-900">{price}</span>
        </div>
      </div>
    </Link>
  );
}
