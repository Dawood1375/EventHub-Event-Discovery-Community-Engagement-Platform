'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Logo } from './Logo';
import { HoverMotion } from './HoverMotion';
import { ScrollTop } from './ScrollTop';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';

const LINKS = [['/', 'Explore'], ['/categories', 'Categories'], ['/events/submit', 'Create Event'], ['/dashboard', 'Dashboard']];
const COLORS = ['#ec4899', '#f59e0b', '#8b5cf6', '#22d3ee'];
const GAP = 14;

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const g = cv?.getContext('2d');
    if (!el || !cv || !g) return;
    const { gsap, ScrollTrigger } = getGsap();
    let visible = true;

    const draw = (time: number) => {
      if (!visible) return;
      g.clearRect(0, 0, cv.width, cv.height);
      for (let x = GAP / 2; x < cv.width; x += GAP) {
        for (let y = GAP / 2; y < cv.height; y += GAP) {
          // Two drifting waves make soft glowing patches.
          const wave = Math.sin(x * 0.021 + time * 0.9) * Math.sin(y * 0.033 - time * 0.6) + Math.sin((x + y) * 0.012 - time * 0.4);
          const lit = wave > 1.05;
          g.globalAlpha = lit ? Math.min(1, wave - 0.8) : 0.18;
          g.fillStyle = lit ? COLORS[Math.floor(x / 140) % COLORS.length] : '#888';
          g.fillRect(x, y, 2, 2);
        }
      }
    };
    const resize = () => {
      cv.width = el.clientWidth;
      cv.height = el.clientHeight;
      draw(1);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    seen.observe(el);

    if (prefersReducedMotion()) return () => { sizes.disconnect(); seen.disconnect(); };

    gsap.ticker.add(draw);
    const ctx = gsap.context(() => {
      gsap.from('[data-foot]', {
        y: 36, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    }, el);
    // The page grows when data loads, which moves the footer.
    const pageSize = new ResizeObserver(() => ScrollTrigger.refresh());
    pageSize.observe(document.body);

    return () => {
      gsap.ticker.remove(draw);
      ctx.revert();
      sizes.disconnect();
      seen.disconnect();
      pageSize.disconnect();
    };
  }, []);

  return (
    <footer ref={root} className="relative mt-20 overflow-hidden border-t border-border">
      <HoverMotion />
      <ScrollTop />
      <canvas ref={canvas} className="pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="page-container relative">
        <div className="flex flex-col items-center py-20 text-center">
          <p data-foot className="max-w-md bg-gradient-to-r from-pink-500 to-amber-500 bg-clip-text font-heading text-3xl font-semibold text-transparent">
            Your next unforgettable memory awaits.
          </p>
          <div data-foot className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/#discover" className="btn-primary rounded-full">Discover Events</Link>
            <Link href="/events/submit" className="btn-secondary rounded-full">Create Event</Link>
          </div>
        </div>
        <div data-foot className="flex flex-col gap-4 border-t border-border py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Logo />
            <nav className="flex flex-wrap items-center gap-5 text-[13px] text-ink-muted" aria-label="Footer">
              {LINKS.map(([href, label]) => (
                <Link key={label} href={href} className="hover:text-navy-900">{label}</Link>
              ))}
            </nav>
          </div>
          <p className="text-[12px] text-ink-faint">&copy; {new Date().getFullYear()} EventHub · Lahore, Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
