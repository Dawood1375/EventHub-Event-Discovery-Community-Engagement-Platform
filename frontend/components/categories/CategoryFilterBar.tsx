'use client';

import { cn } from '@/lib/utils';
import type { Category } from '@/types';

/** Interactive segmented category filter bar (scrollable on mobile, wrapping cleanly on desktop). */
export function CategoryFilterBar({
  categories,
  active,
  onChange,
}: {
  categories: Category[];
  active?: string;
  onChange: (slug?: string) => void;
}) {
  return (
    <div
      className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      role="tablist"
      aria-label="Filter by category"
    >
      <button
        type="button"
        role="tab"
        aria-selected={!active}
        onClick={() => onChange(undefined)}
        className={cn(
          'chip',
          !active
            ? 'border-cta bg-cta text-cta-ink'
            : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-navy-900'
        )}
      >
        All events
      </button>
      {categories.map((cat) => {
        const selected = active === cat.slug;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(cat.slug)}
            className={cn(
              'chip',
              selected
                ? 'border-cta bg-cta text-cta-ink'
                : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-navy-900'
            )}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
