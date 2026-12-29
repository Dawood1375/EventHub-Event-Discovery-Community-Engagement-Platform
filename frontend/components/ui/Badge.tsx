import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

type BadgeTone = 'brand' | 'success' | 'warning' | 'danger' | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
  brand: 'bg-brand-light text-brand',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  neutral: 'bg-subtle text-ink-muted',
};

export function Badge({
  children,
  tone = 'neutral',
  style,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <span className={cn('badge', toneClasses[tone], className)} style={style}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: 'pending' | 'approved' | 'rejected' }) {
  const map = {
    pending: { tone: 'warning' as const, label: 'Pending review' },
    approved: { tone: 'success' as const, label: 'Published' },
    rejected: { tone: 'danger' as const, label: 'Rejected' },
  };
  const { tone, label } = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}
