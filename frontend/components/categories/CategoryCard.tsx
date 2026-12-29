import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCategoryIcon, DEFAULT_CATEGORY_COLOR } from '@/lib/categoryIcons';
import { getCategoryCoverUrl } from '@/lib/categoryCovers';
import { strapiMediaUrl } from '@/lib/api/client';
import type { Category } from '@/types';

export function CategoryCard({ category }: { category: Category }) {
  const Icon = getCategoryIcon(category.icon);
  const color = category.color_code || DEFAULT_CATEGORY_COLOR;
  // A picture set by an admin wins over the built-in cover.
  const coverUrl = category.image?.url ? strapiMediaUrl(category.image.url) : getCategoryCoverUrl(category.slug);
  const count = category.eventCount ?? 0;

  return (
    <Link
      href={`/?category=${category.slug}#discover`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:border-border-strong hover:shadow-card-hover"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={category.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 ease-out"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${color}14 0%, ${color}28 100%)` }}
          >
            <Icon className="h-10 w-10 opacity-50" style={{ color }} strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-heading text-[16px] font-semibold tracking-tight text-navy-900 transition-colors group-hover:text-brand">
            {category.name}
          </h3>
          <span className="tabular-nums shrink-0 text-[12px] text-ink-faint">
            {count} event{count === 1 ? '' : 's'}
          </span>
        </div>

        {category.description && (
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-muted">{category.description}</p>
        )}

        <div className="mt-auto flex items-center gap-1 pt-4 text-[13px] font-medium text-navy-900 group-hover:text-brand">
          Browse events
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
