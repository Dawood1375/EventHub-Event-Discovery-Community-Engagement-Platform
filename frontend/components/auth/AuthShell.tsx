import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import type { ReactNode } from 'react';

/** Editorial split layout: atmospheric photography panel on desktop, calm centered form on every screen. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-[#121417] lg:flex lg:flex-col lg:justify-between lg:p-10">
        <img
          src="/images/cover_music.jpg"
          alt="Live courtyard music concert"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/35"
          aria-hidden="true"
        />

        <div className="relative">
          <Logo onDark />
        </div>

        <div className="relative max-w-md text-white">
          <p className="font-heading text-[28px] font-semibold leading-snug tracking-tight">
            Find your next concert, meetup, or neighborhood gathering.
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-white/80">
            RSVP in one click, save events to revisit later, and share reviews with the community.
          </p>
        </div>
      </aside>

      <div className="flex items-center justify-center bg-bg px-4 py-12 sm:px-8">
        <div className="w-full max-w-[400px] animate-fade-up">
          <h1 className="font-heading text-[26px] font-semibold tracking-tight text-navy-900">{title}</h1>
          <p className="mt-1.5 text-[14px] text-ink-muted">{subtitle}</p>
          <div className="mt-7 rounded-card border border-border bg-surface p-6 shadow-card">{children}</div>
          <p className="mt-6 text-center text-[13px] text-ink-muted">{footer}</p>
          <p className="mt-4 text-center">
            <Link href="/" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-faint transition-colors hover:text-navy-900">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to explore
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
