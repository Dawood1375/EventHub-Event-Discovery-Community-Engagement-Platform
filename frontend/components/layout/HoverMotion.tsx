'use client';

import { useEffect } from 'react';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';

const TARGETS =
  '.card, [class*="hover:shadow-card"], .btn-primary, .btn-secondary, [data-hero-cta], [data-cat-tile], .floating-card-link, footer a';
const COLORS = ['#f9a8d4', '#93c5fd', '#fde68a', '#86efac', '#c4b5fd', '#fdba74'];

/** Lights the part of a border nearest the pointer. Nothing moves or grows. */
export function HoverMotion() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const { gsap } = getGsap();
    const duration = prefersReducedMotion() ? 0 : 0.35;
    const find = (e: PointerEvent) => (e.target as Element).closest?.<HTMLElement>(TARGETS);

    const move = (e: PointerEvent) => {
      const el = find(e);
      if (!el || el.matches(':disabled')) return;
      const box = el.getBoundingClientRect();
      const at = { '--mx': `${e.clientX - box.left}px`, '--my': `${e.clientY - box.top}px` };
      if (el.dataset.glow === 'on') {
        // A very short ease keeps the light smooth without lagging behind.
        gsap.to(el, { ...at, duration: duration && 0.15, overwrite: 'auto' });
        return;
      }
      gsap.set(el, at);
      el.dataset.glow = 'on';
      // Same element, same colour, every time.
      const seed = [...(el.textContent || '')].reduce((sum, c) => sum + c.charCodeAt(0), 0);
      el.style.setProperty('--glow-color', COLORS[seed % COLORS.length]);
      const style = getComputedStyle(el);
      if (style.position === 'static') el.style.position = 'relative';
      // Plain links have square corners, which would draw a square light.
      if (style.borderRadius === '0px') el.style.borderRadius = '8px';
      gsap.to(el, { '--glow': 1, duration, overwrite: 'auto' });
    };
    const out = (e: PointerEvent) => {
      const el = find(e);
      if (!el || el.contains(e.relatedTarget as Node)) return;
      el.dataset.glow = 'off';
      gsap.to(el, { '--glow': 0, duration, overwrite: 'auto' });
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerout', out);
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', out);
    };
  }, []);
  return null;
}
