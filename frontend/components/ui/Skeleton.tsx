import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-subtle', className)} />;
}

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3.5 w-3/5" />
      </div>
    </div>
  );
}

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ListRowSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3.5 p-3.5">
          <Skeleton className="h-16 w-20 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

const many = (count: number, className: string) =>
  Array.from({ length: count }, (_, i) => <Skeleton key={i} className={className} />);

type Variant = 'table' | 'cards' | 'dashboard' | 'stats' | 'form';

/** Placeholder shaped like the page that is loading. */
export function PageSkeleton({ variant = 'cards', label = 'Loading', className }: { variant?: Variant; label?: string; className?: string }) {
  return (
    <div role="status" aria-label={label} className={cn('w-full space-y-6', className)}>
      <Skeleton className="h-8 w-56" />
      {(variant === 'dashboard' || variant === 'stats') && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{many(3, 'h-24')}</div>
      )}
      {variant === 'table' && <div className="space-y-3">{many(6, 'h-16 w-full')}</div>}
      {variant === 'cards' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{many(6, 'aspect-[4/3] w-full')}</div>}
      {variant === 'dashboard' && <div className="space-y-3">{many(3, 'h-20 w-full')}</div>}
      {variant === 'stats' && <Skeleton className="h-72 w-full" />}
      {variant === 'form' && <div className="max-w-2xl space-y-4">{many(4, 'h-12 w-full')}</div>}
    </div>
  );
}
