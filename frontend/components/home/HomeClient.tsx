'use client';

import { useEffect, useLayoutEffect, useState, useCallback, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Map as MapIcon, List, RotateCcw } from 'lucide-react';
import { SearchBar } from '@/components/search/SearchBar';
import { LumaFloatingHero } from '@/components/hero/LumaFloatingHero';
import { LumaEventRow } from '@/components/events/LumaEventRow';
import { EventCard } from '@/components/events/EventCard';
import { EventGrid } from '@/components/events/EventGrid';
import { EventMapClient } from '@/components/map';
import { ErrorState } from '@/components/ui/ErrorState';
import { ListRowSkeleton } from '@/components/ui/Skeleton';
import { FeaturedSection } from '@/components/home/FeaturedSection';
import { getEvents, getFeaturedEvents } from '@/lib/api/events';
import { getCategories } from '@/lib/api/categories';
import { getCategoryIcon, DEFAULT_CATEGORY_COLOR } from '@/lib/categoryIcons';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';
import { cn, APP_TIMEZONE } from '@/lib/utils';
import type { Category, EventItem } from '@/types';

interface HomeClientProps {
  initialCategories: Category[];
  initialFeatured: EventItem[];
  initialEvents: EventItem[];
}

function groupEventsByDate(events: EventItem[]) {
  const groups: Array<{ key: string; dateLabel: string; weekday: string; items: EventItem[] }> = [];
  const map = new Map<string, (typeof groups)[number]>();

  const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: APP_TIMEZONE });
  const dayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: APP_TIMEZONE });
  const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE });

  for (const ev of events) {
    const d = new Date(ev.date_time);
    const key = keyFmt.format(d);
    let group = map.get(key);
    if (!group) {
      group = { key, dateLabel: dateFmt.format(d), weekday: dayFmt.format(d), items: [] };
      map.set(key, group);
      groups.push(group);
    }
    group.items.push(ev);
  }
  return groups;
}

function ExploreContent({ initialCategories, initialFeatured, initialEvents }: HomeClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const activeCategory = searchParams.get('category') || undefined;
  const query = searchParams.get('q') || '';
  const filtered = !!query || !!activeCategory;

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [featured, setFeatured] = useState<EventItem[]>(initialFeatured);
  const [allEvents, setAllEvents] = useState<EventItem[]>(initialEvents);
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [loading, setLoading] = useState(initialEvents.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'timeline' | 'map'>('timeline');
  const [attempt, setAttempt] = useState(0);
  const [when, setWhen] = useState({ from: '', to: '', time: '' });
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const hasWhen = !!(when.from || when.to || when.time);

  const discoverRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  const updateParam = useCallback(
    (key: string, value?: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      const qs = params.toString();
      router.replace(qs ? `/?${qs}` : '/', { scroll: false });
    },
    [searchParams, router]
  );

  const scrollToDiscover = useCallback(() => {
    const el = document.getElementById('discover');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleBrowseAll = useCallback(() => {
    setViewMode('timeline');
    if (filtered) router.replace('/#discover', { scroll: false });
    scrollToDiscover();
  }, [filtered, router, scrollToDiscover]);

  const handleExploreMap = useCallback(() => {
    setViewMode('map');
    scrollToDiscover();
  }, [scrollToDiscover]);

  const handleHeroCategory = useCallback(
    (slug: string) => {
      setViewMode('timeline');
      router.replace(`/?category=${encodeURIComponent(slug)}#discover`, { scroll: false });
      scrollToDiscover();
    },
    [router, scrollToDiscover]
  );

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data)).catch(() => {});
    getFeaturedEvents().then((res) => setFeatured(res.data)).catch(() => {});
    getEvents().then((res) => setAllEvents(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!filtered && initialEvents.length > 0 && attempt === 0) {
      setEvents(initialEvents);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    getEvents({
      q: query,
      category: activeCategory,
      // Days are Pakistan time (UTC+5).
      // Upcoming only: past events never show, whatever date is picked.
      dateFrom: new Date(Math.max(Date.now(), when.from ? Date.parse(`${when.from}T00:00:00+05:00`) : 0)).toISOString(),
      dateTo: when.to ? `${when.to}T23:59:59+05:00` : undefined,
    })
      .then((res) => !cancelled && setEvents(res.data.filter((e) => matchesTime(e.date_time, when.time) && (!featuredOnly || e.is_featured))))
      .catch(() => !cancelled && setError("We couldn't load events right now. Please try again."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query, activeCategory, attempt, filtered, initialEvents, when, featuredOnly]);

  const grouped = useMemo(() => groupEventsByDate(events), [events]);

  useLayoutEffect(() => {
    const root = discoverRef.current;
    if (!root || prefersReducedMotion()) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      const catTiles = root.querySelectorAll('[data-cat-tile]');
      if (catTiles.length > 0) {
        gsap.fromTo(
          catTiles,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: '[data-cat-section]', start: 'top 88%', once: true },
          }
        );
      }

      const eventsHeader = root.querySelector('[data-events-header]');
      if (eventsHeader) {
        gsap.fromTo(
          eventsHeader,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: eventsHeader, start: 'top 90%', once: true },
          }
        );
      }
    }, discoverRef);

    return () => ctx.revert();
  }, [categories.length]);

  useLayoutEffect(() => {
    const feed = feedRef.current;
    if (!feed || loading || events.length === 0 || prefersReducedMotion()) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      if (viewMode === 'timeline') {
        const rows = feed.querySelectorAll('[data-event-row]');
        if (rows.length > 0) {
          gsap.fromTo(
            rows,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: feed, start: 'top 92%', once: true },
            }
          );
        }
      } else {
        gsap.fromTo(
          feed,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }, feedRef);

    return () => ctx.revert();
  }, [loading, viewMode, activeCategory, query, events.length]);

  return (
    <div>
      {/* Luma-inspired centered Hero with immediately rendered floating event cards */}
      <LumaFloatingHero
        events={allEvents.length > 0 ? allEvents : events}
        featured={featured}
        onBrowseAll={handleBrowseAll}
        onExploreMap={handleExploreMap}
        onSelectCategory={handleHeroCategory}
      />

      <FeaturedSection events={featured} />

      {/* Main Discover Canvas */}
      <div ref={discoverRef} id="discover" className="page-container scroll-mt-20 space-y-12 py-12 sm:py-14">
        {/* Browse by Category */}
        {categories.length > 0 && (
          <section data-cat-section aria-labelledby="categories-heading">
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2 id="categories-heading" className="section-title">
                Browse by Category
              </h2>
              <Link
                href="/categories"
                className="text-[13px] font-medium text-ink-muted transition-colors hover:text-navy-900"
              >
                View all
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((cat) => {
                const Icon = getCategoryIcon(cat.icon);
                const active = activeCategory === cat.slug;
                const color = cat.color_code || DEFAULT_CATEGORY_COLOR;
                const count = (cat as unknown as { events?: { count?: number } }).events?.count ?? cat.eventCount ?? 0;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-cat-tile
                    aria-pressed={active}
                    onClick={() => updateParam('category', active ? undefined : cat.slug)}
                    className={cn(
                      'group flex flex-col items-start rounded-2xl border p-4 text-left transition-all duration-150',
                      active
                        ? 'border-cta bg-cta text-cta-ink shadow-card'
                        : 'border-border bg-surface text-navy-900 hover:border-border-strong hover:shadow-card'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl transition-colors',
                        active ? 'bg-current/10' : ''
                      )}
                      style={active ? undefined : { backgroundColor: `${color}1A`, color }}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="mt-3 line-clamp-1 font-heading text-[13px] font-semibold tracking-tight">
                      {cat.name}
                    </span>
                    <span
                      className={cn(
                        'tabular-nums mt-0.5 text-[12px]',
                        active ? 'opacity-75' : 'text-ink-faint'
                      )}
                    >
                      {count} Event{count === 1 ? '' : 's'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Events Timeline / Map Section */}
        <section aria-labelledby="events-heading">
          <div data-events-header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="events-heading" className="section-title">
                {filtered ? 'Matching Events' : 'Upcoming Events'}
              </h2>
              <p className="tabular-nums mt-1 text-[13px] text-ink-muted" aria-live="polite">
                {loading ? 'Loading events...' : `${events.length} event${events.length === 1 ? '' : 's'} · Lahore & nearby`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-full sm:w-[270px]">
                <SearchBar defaultValue={query} onSearch={(q) => updateParam('q', q)} placeholder="Search events..." />
              </div>

              <div className="inline-flex rounded-xl bg-subtle p-1" role="tablist" aria-label="Display mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'timeline'}
                  onClick={() => setViewMode('timeline')}
                  className={cn(
                    'flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors',
                    viewMode === 'timeline' ? 'bg-surface text-navy-900 shadow-sm' : 'text-ink-muted hover:text-navy-900'
                  )}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  Timeline
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'map'}
                  onClick={() => setViewMode('map')}
                  className={cn(
                    'flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors',
                    viewMode === 'map' ? 'bg-surface text-navy-900 shadow-sm' : 'text-ink-muted hover:text-navy-900'
                  )}
                >
                  <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Map
                </button>
              </div>

              {filtered && (
                <button
                  type="button"
                  onClick={() => router.replace('/#discover', { scroll: false })}
                  className="btn-secondary btn-sm min-h-[42px] rounded-xl"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              )}
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-end gap-3">
            {(['from', 'to'] as const).map((key) => (
              <label key={key} className="text-xs font-medium text-ink-muted">
                {key === 'from' ? 'From date' : 'To date'}
                <input
                  type="date"
                  className="input mt-1 block w-40"
                  value={when[key]}
                  min={(key === 'to' && when.from) || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })}
                  onChange={(e) => setWhen({ ...when, [key]: e.target.value })}
                />
              </label>
            ))}
            <label className="text-xs font-medium text-ink-muted">
              Time
              <select className="input mt-1 block w-44" value={when.time} onChange={(e) => setWhen({ ...when, time: e.target.value })}>
                <option value="">Any time</option>
                <option value="morning">Morning (5am to 12pm)</option>
                <option value="afternoon">Afternoon (12pm to 5pm)</option>
                <option value="evening">Evening (5pm to 5am)</option>
              </select>
            </label>
            <label className="flex min-h-[42px] items-center gap-2 text-sm font-medium text-ink-muted">
              <input type="checkbox" checked={featuredOnly} onChange={(e) => setFeaturedOnly(e.target.checked)} />
              Featured only
            </label>
            {hasWhen && (
              <button type="button" className="btn-secondary btn-sm min-h-[42px] rounded-xl" onClick={() => setWhen({ from: '', to: '', time: '' })}>
                Clear dates
              </button>
            )}
          </div>

          <div ref={feedRef}>
            {loading ? (
              <ListRowSkeleton count={5} />
            ) : error ? (
              <ErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />
            ) : events.length === 0 ? (
              <EventGrid events={[]} />
            ) : viewMode === 'timeline' ? (
              <div className="space-y-8">
                {grouped.map((group, idx) => (
                  <div
                    key={group.key}
                    className="grid grid-cols-1 gap-3 md:grid-cols-[150px_1fr] md:gap-8"
                  >
                    <div className="relative md:pt-1">
                      <div className="flex items-baseline gap-2 md:sticky md:top-24 md:flex-col md:gap-0.5">
                        <span className="tabular-nums font-heading text-[16px] font-semibold text-navy-900">
                          {group.dateLabel}
                        </span>
                        <span className="text-[13px] text-ink-faint">{group.weekday}</span>
                      </div>
                      {idx < grouped.length - 1 && (
                        <div
                          className="pointer-events-none absolute -bottom-6 right-0 top-14 hidden w-px border-r border-dashed border-border-strong md:block"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="space-y-3.5">
                      {group.items.map((event) => (
                        <div key={event.id} data-event-row>
                          <LumaEventRow event={event} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[400px_1fr]">
                <div className="thin-scroll divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface lg:max-h-[600px] lg:overflow-y-auto">
                  {events.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      variant="compact"
                      selected={selectedId === event.id}
                      onHover={setSelectedId}
                    />
                  ))}
                </div>
                <div className="h-[460px] overflow-hidden rounded-2xl border border-border bg-subtle lg:sticky lg:top-20 lg:h-[600px]">
                  <EventMapClient events={events} selectedEventId={selectedId} onMarkerClick={setSelectedId} />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Time of day in Pakistan (UTC+5). */
function matchesTime(iso: string, slot: string) {
  if (!slot) return true;
  const hour = (new Date(iso).getUTCHours() + 5) % 24;
  if (slot === 'morning') return hour >= 5 && hour < 12;
  if (slot === 'afternoon') return hour >= 12 && hour < 17;
  return hour >= 17 || hour < 5;
}

export function HomeClient(props: HomeClientProps) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      <ExploreContent {...props} />
    </Suspense>
  );
}
