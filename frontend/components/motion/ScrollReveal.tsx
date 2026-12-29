'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  staggerSelector?: string;
  y?: number;
  delay?: number;
  duration?: number;
  once?: boolean;
}

/**
 * Reusable GSAP ScrollTrigger reveal wrapper with proper context cleanup
 * and automatic prefers-reduced-motion support.
 */
export function ScrollReveal({
  children,
  className,
  staggerSelector,
  y = 20,
  delay = 0,
  duration = 0.55,
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const targets = staggerSelector ? el.querySelectorAll(staggerSelector) : el;
      if (staggerSelector && (targets as NodeListOf<Element>).length === 0) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          stagger: staggerSelector ? 0.06 : 0,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [staggerSelector, y, delay, duration, once]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
