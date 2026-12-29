'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { strapiMediaUrl } from '@/lib/api/client';
import { cn } from '@/lib/utils';
import { EventCover } from './EventCover';
import type { EventItem } from '@/types';

export function EventGallery({
  event,
  variant = 'banner',
}: {
  event: EventItem;
  variant?: 'banner' | 'square';
}) {
  const [index, setIndex] = useState(0);
  const images = event.images ?? [];
  const sizeClass =
    variant === 'square'
      ? 'aspect-square w-full rounded-2xl border border-border shadow-card'
      : 'h-64 w-full rounded-2xl border border-border sm:h-[360px] lg:h-[420px]';

  if (images.length === 0) {
    return (
      <EventCover
        event={event}
        priority
        className={cn('overflow-hidden', sizeClass)}
        iconClassName="h-16 w-16"
      />
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-subtle', sizeClass)}>
      <img
        src={strapiMediaUrl(images[index].url)}
        alt={images[index].alternativeText || event.title}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      {images.length > 1 && (
        <>
          <button
            onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-navy-900 backdrop-blur transition-colors hover:bg-surface"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIndex((i) => (i + 1) % images.length)}
            aria-label="Next image"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-navy-900 backdrop-blur transition-colors hover:bg-surface"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Go to image ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
