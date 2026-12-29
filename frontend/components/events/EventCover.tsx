'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { strapiMediaUrl } from '@/lib/api/client';
import { getCategoryIcon, DEFAULT_CATEGORY_COLOR } from '@/lib/categoryIcons';
import { getCategoryCoverUrl } from '@/lib/categoryCovers';
import type { EventItem } from '@/types';

/**
 * Editorial event cover. Prefers the uploaded Strapi image when present;
 * otherwise displays curated category photography with a graceful fallback.
 */
export function EventCover({
  event,
  className,
  iconClassName,
  priority = false,
}: {
  event: Pick<EventItem, 'title' | 'images' | 'category'>;
  className?: string;
  iconClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const uploaded = event.images?.[0];
  const src = uploaded ? strapiMediaUrl(uploaded.url) : getCategoryCoverUrl(event.category?.slug);
  const color = event.category?.color_code || DEFAULT_CATEGORY_COLOR;
  const Icon = getCategoryIcon(event.category?.icon);
  const position = /\b(absolute|fixed|sticky)\b/.test(className || '') ? '' : 'relative';

  if (src && !failed) {
    return (
      <div className={cn(position, 'overflow-hidden bg-subtle', className)}>
        <img
          src={src}
          alt={uploaded?.alternativeText || event.title}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(position, 'flex items-center justify-center overflow-hidden bg-subtle', className)}
      style={{ background: `linear-gradient(135deg, ${color}14 0%, ${color}28 100%)` }}
      role="img"
      aria-label={`${event.category?.name || 'Event'} cover`}
    >
      <Icon
        className={cn('h-12 w-12 opacity-40', iconClassName)}
        style={{ color }}
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </div>
  );
}
