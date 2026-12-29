import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap', className)}
      aria-label="EventHub home"
    >
      <svg
        viewBox="0 0 20 20"
        className={cn(
          'h-[18px] w-[18px] transition-transform duration-150 group-hover:rotate-12',
          onDark ? 'text-white' : 'text-navy-900'
        )}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M10 1.5C10.4 6.1 13.9 9.6 18.5 10C13.9 10.4 10.4 13.9 10 18.5C9.6 13.9 6.1 10.4 1.5 10C6.1 9.6 9.6 6.1 10 1.5Z" />
      </svg>
      <span className={cn('font-heading text-[17px] font-semibold tracking-tight', onDark ? 'text-white' : 'text-navy-900')}>
        eventhub
      </span>
    </Link>
  );
}
