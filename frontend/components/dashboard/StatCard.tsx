import type { LucideIcon } from 'lucide-react';

export function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon?: LucideIcon }) {
  return (
    <div className="rounded-card border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-ink-muted">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-ink-faint" aria-hidden="true" />}
      </div>
      <p className="tabular-nums mt-2 font-heading text-[28px] font-semibold leading-none tracking-tight text-navy-900">
        {value}
      </p>
    </div>
  );
}
