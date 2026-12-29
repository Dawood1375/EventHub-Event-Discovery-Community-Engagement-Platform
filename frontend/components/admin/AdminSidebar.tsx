'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ClipboardList, CalendarDays, Tags, Users, Star, BarChart3, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/admin/pending', label: 'Pending review', icon: ClipboardList },
  { href: '/admin/events', label: 'All events', icon: CalendarDays },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/featured', label: 'Featured', icon: Star },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

/** Linear-style crisp light sidebar on desktop; scrollable tab strip on smaller screens. */
export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col">
          <div className="border-b border-border px-5 py-4">
            <p className="font-heading text-[13px] font-semibold text-navy-900">Admin console</p>
            <p className="text-[12px] text-ink-faint">Moderation &amp; curation</p>
          </div>
          <nav className="flex-1 space-y-0.5 p-3" aria-label="Admin">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                    active ? 'bg-subtle text-navy-900' : 'text-ink-muted hover:bg-subtle/60 hover:text-navy-900'
                  )}
                >
                  <link.icon className={cn('h-4 w-4', active ? 'text-navy-900' : 'text-ink-faint')} aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-border p-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-navy-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to explore
            </Link>
          </div>
        </div>
      </aside>

      <nav className="sticky top-16 z-30 border-b border-border bg-surface/95 backdrop-blur lg:hidden" aria-label="Admin">
        <div className="flex gap-1 overflow-x-auto px-4 py-2 scrollbar-none">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
                  active ? 'bg-cta text-cta-ink' : 'text-ink-muted hover:bg-subtle'
                )}
              >
                <link.icon className="h-3.5 w-3.5" aria-hidden="true" />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
