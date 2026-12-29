'use client';

import { useState } from 'react';
import Link from 'next/link';
import { EventCover } from '@/components/events/EventCover';
import { formatLongDate } from '@/lib/utils';
import type { EventItem } from '@/types';

/** FR-07: admin-selected events (is_featured), upcoming only, with a category filter. */
export function FeaturedSection({ events }: { events: EventItem[] }) {
  const [category, setCategory] = useState('');
  const upcoming = events.filter((e) => new Date(e.date_time).getTime() >= Date.now());
  if (upcoming.length === 0) return null;

  const categories = [...new Map(upcoming.flatMap((e) => (e.category ? [[e.category.slug, e.category.name]] : []))).entries()];
  const shown = category ? upcoming.filter((e) => e.category?.slug === category) : upcoming;

  return (
    <section id="featured" aria-labelledby="featured-heading" className="page-container scroll-mt-20 pt-12 sm:pt-14">
      <h2 id="featured-heading" className="section-title">Featured Events</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter featured events by category">
        {[['', 'All'], ...categories].map(([slug, name]) => (
          <button
            key={slug}
            type="button"
            aria-pressed={category === slug}
            onClick={() => setCategory(slug)}
            className={`rounded-full border border-border px-4 py-1.5 text-[13px] font-medium ${category === slug ? 'bg-cta text-cta-ink' : 'text-ink-muted hover:bg-subtle'}`}
          >
            {name}
          </button>
        ))}
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((event) => (
          <li key={event.id} className="card flex flex-col overflow-hidden">
            <EventCover event={event} className="aspect-[16/10] w-full" />
            <div className="flex flex-1 flex-col gap-2 p-5">
              <p className="text-xs font-medium text-ink-muted">
                {formatLongDate(event.date_time)}
                {event.category && ` · ${event.category.name}`}
              </p>
              <h3 className="font-heading text-lg font-semibold text-navy-900">{event.title}</h3>
              <p className="line-clamp-2 text-sm text-ink-muted">{event.short_description}</p>
              <Link href={`/events/${event.slug}`} className="btn-primary mt-auto self-start rounded-full">
                View Details
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
