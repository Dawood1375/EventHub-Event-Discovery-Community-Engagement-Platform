'use client';

import { useEffect, useRef } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { UNAUTHORIZED_EVENT } from '@/lib/api/client';

/**
 * Logs the user out (and sends them to /login with a message) when their session
 * can no longer be used: the Strapi JWT expired, or the API rejected it (401) -
 * e.g. the account was blocked or deleted. Renders nothing.
 */
export function SessionWatcher() {
  const { data: session, status } = useSession();
  const leaving = useRef(false);

  useEffect(() => {
    const end = () => {
      if (leaving.current) return;
      leaving.current = true;
      // Already on an auth page (the proxy sent us here): just drop the dead cookie.
      if (/^\/(login|register)/.test(window.location.pathname)) {
        signOut({ redirect: false });
        return;
      }
      const path = window.location.pathname + window.location.search;
      const target = `/login?expired=1&callbackUrl=${encodeURIComponent(path)}`;
      signOut({ callbackUrl: target });
    };

    if (status === 'authenticated' && session?.error === 'SessionExpired') end();

    const onUnauthorized = () => {
      if (status === 'authenticated') end();
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [session, status]);

  return null;
}
