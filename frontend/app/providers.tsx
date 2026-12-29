'use client';

import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';
import { SessionWatcher } from '@/components/auth/SessionWatcher';
import { ThemeProvider } from '@/components/theme/ThemeProvider';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      {/* Re-validate the session when the tab regains focus / every 5 min so an expired login is noticed. */}
      <SessionProvider refetchOnWindowFocus refetchInterval={5 * 60}>
        <SessionWatcher />
        {children}
      </SessionProvider>
    </ThemeProvider>
  );
}
