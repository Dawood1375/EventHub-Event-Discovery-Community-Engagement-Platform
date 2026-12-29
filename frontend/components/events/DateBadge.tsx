import { getDateParts, cn } from '@/lib/utils';

/** Compact calendar date tile for photography overlays. */
export function DateBadge({ iso, className }: { iso: string; className?: string }) {
  const { month, day } = getDateParts(iso);
  return (
    <div
      className={cn(
        'flex w-11 shrink-0 flex-col items-center rounded-lg border border-border bg-surface/95 px-1 py-1.5 text-center backdrop-blur-sm',
        className
      )}
      aria-hidden="true"
    >
      <span className="text-[10px] font-semibold uppercase leading-none tracking-wider text-ink-muted">{month}</span>
      <span className="tabular-nums mt-0.5 font-heading text-[16px] font-bold leading-none text-navy-900">{day}</span>
    </div>
  );
}
