'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { getGsap } from '@/lib/gsap';

/** Every newly opened page starts at the top. Back and Forward keep their place. */
export function ScrollTop() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const goingBack = useRef(false);

  useEffect(() => {
    const onPop = () => (goingBack.current = true);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (goingBack.current) {
      goingBack.current = false;
      return;
    }
    if (window.location.hash) return;
    const { ScrollTrigger } = getGsap();
    // Otherwise a later refresh() can put the old position back.
    ScrollTrigger.clearScrollMemory();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
