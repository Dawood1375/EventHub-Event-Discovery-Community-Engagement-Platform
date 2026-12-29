'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton';

/**
 * react-leaflet touches `window` at import time, so it can never be
 * server-rendered. This client-only wrapper is what pages/components
 * actually import instead of EventMap.tsx directly.
 */
export const EventMapClient = dynamic(() => import('./EventMap').then((m) => m.EventMap), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-card" />,
});

export const MiniMapClient = dynamic(() => import('./MiniMap').then((m) => m.MiniMap), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full rounded-card" />,
});
