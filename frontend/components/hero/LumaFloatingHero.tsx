'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { EventCover } from '@/components/events/EventCover';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';
import { cn, getDateParts } from '@/lib/utils';
import type { EventItem } from '@/types';

interface LumaFloatingHeroProps {
  events: EventItem[];
  featured: EventItem[];
  onBrowseAll: () => void;
  onExploreMap: () => void;
  onSelectCategory: (slug: string) => void;
}

interface FloatingCardSlot {
  id: string;
  positionClass: string;
  rotateClass: string;
  sizeClass: string;
  driftY: number;
  driftRotate: number;
  driftDuration: number;
  parallaxY: number;
  variant: 'photo' | 'poster';
  posterTheme?: 'dark' | 'tinted';
}

const DESKTOP_SLOTS: FloatingCardSlot[] = [
  {
    id: 'l1',
    positionClass: 'hidden md:block left-[3%] top-[17%] lg:left-[5%] lg:top-[16%] xl:left-[8%] xl:top-[16%]',
    rotateClass: '',
    sizeClass: 'w-[116px] lg:w-[138px] xl:w-[154px]',
    driftY: -10,
    driftRotate: 1.1,
    driftDuration: 4.1,
    parallaxY: -46,
    variant: 'photo',
  },
  {
    id: 'r1',
    positionClass: 'hidden md:block right-[3%] top-[17%] lg:right-[5%] lg:top-[16%] xl:right-[7%] xl:top-[16%]',
    rotateClass: '',
    sizeClass: 'w-[120px] lg:w-[144px] xl:w-[164px]',
    driftY: -12,
    driftRotate: -1.2,
    driftDuration: 4.7,
    parallaxY: -56,
    variant: 'photo',
  },
  {
    id: 'l3',
    positionClass: 'hidden md:block left-[3%] bottom-[9%] lg:left-[4%] lg:bottom-[8%] xl:left-[6%] xl:bottom-[9%]',
    rotateClass: '',
    sizeClass: 'w-[122px] lg:w-[148px] xl:w-[172px]',
    driftY: 11,
    driftRotate: 0.9,
    driftDuration: 4.9,
    parallaxY: 36,
    variant: 'photo',
  },
  {
    id: 'r4',
    positionClass: 'hidden md:block right-[3%] bottom-[8%] lg:right-[4%] lg:bottom-[8%] xl:right-[4%] xl:bottom-[8%]',
    rotateClass: '',
    sizeClass: 'w-[118px] lg:w-[140px] xl:w-[158px]',
    driftY: -9,
    driftRotate: -1,
    driftDuration: 4.3,
    parallaxY: 44,
    variant: 'photo',
  },
  {
    id: 'l2',
    positionClass: 'hidden lg:block left-[1.5%] top-[43%] xl:left-[2%] xl:top-[42%]',
    rotateClass: '',
    sizeClass: 'w-[114px] xl:w-[132px]',
    driftY: -8,
    driftRotate: 1.3,
    driftDuration: 3.8,
    parallaxY: -22,
    variant: 'poster',
    posterTheme: 'dark',
  },
  {
    id: 'r2',
    positionClass: 'hidden lg:block right-[1.5%] top-[43%] xl:right-[2%] xl:top-[42%]',
    rotateClass: '',
    sizeClass: 'w-[118px] xl:w-[138px]',
    driftY: 9,
    driftRotate: -1.1,
    driftDuration: 4.2,
    parallaxY: -28,
    variant: 'photo',
  },
  {
    id: 'l4',
    positionClass: 'hidden xl:block left-[21%] bottom-[5%]',
    rotateClass: '',
    sizeClass: 'w-[128px]',
    driftY: -8,
    driftRotate: -0.9,
    driftDuration: 4.5,
    parallaxY: 50,
    variant: 'photo',
  },
  {
    id: 'r3',
    positionClass: 'hidden xl:block right-[18%] bottom-[7%]',
    rotateClass: '',
    sizeClass: 'w-[130px]',
    driftY: 10,
    driftRotate: 1,
    driftDuration: 4.0,
    parallaxY: 38,
    variant: 'poster',
    posterTheme: 'tinted',
  },
];

function pickHeroEvents(featured: EventItem[], events: EventItem[]): EventItem[] {
  const seenIds = new Set<number>();
  const combined: EventItem[] = [];
  for (const ev of [...featured, ...events]) {
    if (!seenIds.has(ev.id)) {
      seenIds.add(ev.id);
      combined.push(ev);
    }
  }

  const uniqueCategoryEvents: EventItem[] = [];
  const usedCategories = new Set<string>();
  const leftovers: EventItem[] = [];

  for (const ev of combined) {
    const catKey = ev.category?.slug?.toLowerCase() || `cat-${ev.id}`;
    if (!usedCategories.has(catKey) && uniqueCategoryEvents.length < 6) {
      usedCategories.add(catKey);
      uniqueCategoryEvents.push(ev);
    } else {
      leftovers.push(ev);
    }
  }

  return [...uniqueCategoryEvents, ...leftovers].slice(0, DESKTOP_SLOTS.length);
}

function EditorialPosterTile({ event, theme = 'dark' }: { event: EventItem; theme?: 'dark' | 'tinted' }) {
  const { month, day } = getDateParts(event.date_time);
  const accent = event.category?.color_code || '#E14D5C';
  const city = event.venue?.city;

  if (theme === 'dark') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] bg-[#1F2228] p-3 text-left text-white">
        <div
          className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full opacity-40 blur-xl"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between gap-1">
          <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.06em] text-white/75">
            {month} {day}
          </span>
          {event.category?.name && (
            <span className="truncate text-[9px] font-medium text-white/55">{event.category.name}</span>
          )}
        </div>
        <div className="relative">
          <p className="line-clamp-3 font-heading text-[12px] font-semibold leading-[1.2] tracking-tight text-white xl:text-[13px]">
            {event.title}
          </p>
          {city && (
            <span className="mt-1 flex items-center gap-1 truncate text-[10px] text-white/60">
              <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              {city}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] bg-surface p-3 text-left"
      style={{
        backgroundImage: `linear-gradient(155deg, ${accent}22 0%, ${accent}38 100%)`,
      }}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.06em]" style={{ color: accent }}>
          {month} {day}
        </span>
      </div>
      <div>
        <p className="line-clamp-3 font-heading text-[12px] font-semibold leading-[1.2] tracking-tight text-navy-900 xl:text-[13px]">
          {event.title}
        </p>
        {city && (
          <span className="mt-1 flex items-center gap-1 truncate text-[10px] text-ink-muted">
            <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            {city}
          </span>
        )}
      </div>
    </div>
  );
}

function FloatingEventCard({ event, slot }: { event: EventItem; slot: FloatingCardSlot }) {
  const { month, day } = getDateParts(event.date_time);
  const city = event.venue?.city;
  const label = city ? `${event.title}, ${month} ${day} in ${city}` : `${event.title}, ${month} ${day}`;

  return (
    <div
      data-parallax-card
      data-parallax-y={slot.parallaxY}
      className={cn('pointer-events-auto absolute z-10', slot.positionClass)}
    >
      <div
        data-float-card
        data-drift-y={slot.driftY}
        data-drift-rot={slot.driftRotate}
        data-drift-dur={slot.driftDuration}
        className="will-change-transform"
      >
        <Link
          href={`/events/${event.slug}`}
          aria-label={`View ${label}`}
          className={cn(
            'floating-card-link group relative block aspect-square rounded-[20px] bg-elevated p-1.5 ring-1 ring-border xl:rounded-[22px]',
            'transition-[transform,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
            '',
            'focus-visible:scale-[1.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900',
            slot.sizeClass,
            slot.rotateClass
          )}
        >
          <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-subtle xl:rounded-[16px]">
            {slot.variant === 'poster' ? (
              <EditorialPosterTile event={event} theme={slot.posterTheme} />
            ) : (
              <>
                <EventCover
                  event={event}
                  priority
                  className="h-full w-full group-hover:[&>img]:scale-[1.06]"
                  iconClassName="h-9 w-9"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 pb-2 pt-8 text-left">
                  <span className="tabular-nums truncate text-[9.5px] font-medium text-white/80 xl:text-[10px]">
                    {month} {day}
                    {city ? ` · ${city}` : event.category?.name ? ` · ${event.category.name}` : ''}
                  </span>
                  <span className="line-clamp-1 font-heading text-[11px] font-semibold leading-tight text-white xl:text-[11.5px]">
                    {event.title}
                  </span>
                </div>
              </>
            )}
          </div>
        </Link>
      </div>
    </div>
  );
}

export function LumaFloatingHero({
  events,
  featured,
  onBrowseAll,
  onExploreMap,
  onSelectCategory,
}: LumaFloatingHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroEvents = useMemo(() => pickHeroEvents(featured, events), [featured, events]);
  const mobilePreview = heroEvents.slice(0, 4);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const { gsap } = getGsap();
    const listenerCleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '[data-hero-line]',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, clearProps: 'transform' }
      )
        .fromTo(
          '[data-hero-copy]',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, clearProps: 'transform' },
          '-=0.35'
        )
        .fromTo(
          '[data-hero-cta]',
          { y: 14, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.07, clearProps: 'transform' },
          '-=0.3'
        );
    }, sectionRef);

    return () => ctx.revert();
    // Runs once: event data arriving later must not replay the text intro.
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const { gsap } = getGsap();
    const listenerCleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const floatCards = gsap.utils.toArray<HTMLElement>('[data-float-card]');
      if (floatCards.length > 0) {
        gsap.fromTo(
          floatCards,
          { opacity: 0, scale: 0.9, y: 22 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.06,
            delay: 0.12,
            ease: 'power3.out',
            onComplete: () => {
              floatCards.forEach((card) => {
                const driftY = Number(card.dataset.driftY || -8);
                const dur = Number(card.dataset.driftDur || 4.2);
                const floatTween = gsap.to(card, {
                  y: driftY,

                  duration: dur,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                });

                const onEnter = () => floatTween.pause();
                const onLeave = () => floatTween.resume();
                card.addEventListener('mouseenter', onEnter);
                card.addEventListener('mouseleave', onLeave);
                card.addEventListener('focusin', onEnter);
                card.addEventListener('focusout', onLeave);
                listenerCleanups.push(() => {
                  card.removeEventListener('mouseenter', onEnter);
                  card.removeEventListener('mouseleave', onLeave);
                  card.removeEventListener('focusin', onEnter);
                  card.removeEventListener('focusout', onLeave);
                });
              });
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('[data-parallax-card]').forEach((wrapper) => {
        const yOffset = Number(wrapper.dataset.parallaxY || -30);
        gsap.to(wrapper, {
          y: yOffset,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.85,
          },
        });
      });

      const mobileCards = gsap.utils.toArray<HTMLElement>('[data-mobile-card]');
      if (mobileCards.length > 0) {
        gsap.fromTo(
          mobileCards,
          { opacity: 0, y: 18, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.07,
            delay: 0.25,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }
    }, sectionRef);

    return () => {
      listenerCleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [heroEvents.length]);

  return (
    <section
      ref={sectionRef}
      aria-label="Welcome to EventHub"
      className="luma-aura relative flex min-h-[540px] w-full items-center justify-center overflow-hidden border-b border-border transition-colors duration-300 md:min-h-[590px] lg:min-h-[630px] xl:min-h-[650px]"
    >
      <div
        className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px]"
        aria-label="Featured upcoming events"
      >
        {heroEvents.map((event, idx) => {
          const slot = DESKTOP_SLOTS[idx];
          if (!slot) return null;
          return <FloatingEventCard key={`${slot.id}-${event.id}`} event={event} slot={slot} />;
        })}
      </div>

      <div className="relative z-20 mx-auto flex w-full max-w-[540px] flex-col items-center px-5 py-12 text-center sm:px-6 md:-translate-y-6 md:py-16">
        <h1 className="font-heading text-[44px] font-semibold leading-[1.03] tracking-[-0.04em] text-navy-900 sm:text-[58px] lg:text-[66px]">
          <span data-hero-line className="block">
            Delightful
          </span>
          <span data-hero-line className="block">
            events
          </span>
          <span data-hero-line className="luma-headline-accent block">
            start here
          </span>
        </h1>

        <p data-hero-copy className="mt-6 max-w-[385px] text-[15px] leading-[1.6] text-ink-muted sm:text-[16px]">
          Discover{' '}
          <button
            type="button"
            onClick={() => onSelectCategory('technology')}
            className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-navy-900 hover:decoration-navy-900"
          >
            tech meetups
          </button>
          ,{' '}
          <button
            type="button"
            onClick={() => onSelectCategory('music')}
            className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-navy-900 hover:decoration-navy-900"
          >
            live concerts
          </button>
          , and{' '}
          <button
            type="button"
            onClick={() => onSelectCategory('community-service')}
            className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-navy-900 hover:decoration-navy-900"
          >
            gatherings
          </button>{' '}
          that bring your city together.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-hero-cta
            onClick={onBrowseAll}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-cta px-6 text-[14px] font-medium text-cta-ink shadow-[0_12px_26px_-10px_rgba(19,21,23,0.4)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-cta-hover active:scale-[0.98]"
          >
            Browse All Events
          </button>
          <button
            type="button"
            data-hero-cta
            onClick={onExploreMap}
            className="group inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-border-strong bg-surface/85 px-5 text-[14px] font-medium text-navy-900 backdrop-blur-sm transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-navy-900/30 hover:bg-surface active:scale-[0.98]"
          >
            Explore Events
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>

        {mobilePreview.length > 0 && (
          <div className="mt-11 grid w-full max-w-[320px] grid-cols-2 gap-3.5 sm:max-w-[360px] sm:gap-4 md:hidden">
            {mobilePreview.map((event, idx) => {
              const { month, day } = getDateParts(event.date_time);
              const tilt =
                idx === 0
                  ? ''
                  : idx === 1
                    ? 'mt-2'
                    : idx === 2
                      ? '-mt-1'
                      : 'mt-1';
              return (
                <div key={`m-${event.id}`} data-mobile-card>
                  <Link
                    href={`/events/${event.slug}`}
                    aria-label={`View ${event.title}`}
                    className={cn(
                      'floating-card-link group relative block aspect-square rounded-[18px] bg-elevated p-1.5 ring-1 ring-border transition-transform duration-200 hover:rotate-0 active:scale-[0.97]',
                      tilt
                    )}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[12px] bg-subtle">
                      <EventCover event={event} priority className="h-full w-full" iconClassName="h-8 w-8" />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 pb-2 pt-7 text-left">
                        <span className="tabular-nums block text-[9.5px] font-medium text-white/80">
                          {month} {day}
                          {event.venue?.city ? ` · ${event.venue.city}` : ''}
                        </span>
                        <span className="line-clamp-1 block font-heading text-[11px] font-semibold leading-tight text-white">
                          {event.title}
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
