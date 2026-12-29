'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { LayoutDashboard, User, Bookmark, LogOut, ChevronDown, ShieldCheck, Plus } from 'lucide-react';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';
import { getInitials } from '@/lib/utils';

export function ProfileDropdown({ name, appRole }: { name: string; appRole?: 'registered' | 'admin' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (!open || !menuRef.current || prefersReducedMotion()) return;
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        menuRef.current,
        { opacity: 0, y: -6, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'power3.out', transformOrigin: 'top right' }
      );
    }, menuRef);
    return () => ctx.revert();
  }, [open]);

  const itemClass =
    'flex items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-subtle';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-9 items-center gap-2 rounded-full border border-border bg-surface pl-1 pr-2.5 text-[13px] font-medium text-ink transition-colors hover:border-border-strong hover:bg-subtle/60"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cta text-[11px] font-semibold text-cta-ink">
          {getInitials(name)}
        </span>
        <span className="max-w-[110px] truncate md:hidden lg:inline">{name}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-ink-faint transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          className="absolute right-0 mt-2 w-56 overflow-hidden rounded-card border border-border bg-surface py-1.5 shadow-pop"
        >
          <div className="border-b border-border px-3.5 py-2">
            <p className="truncate text-[13px] font-semibold text-navy-900">{name}</p>
            <p className="text-xs text-ink-faint">{appRole === 'admin' ? 'Administrator' : 'Member'}</p>
          </div>
          <div className="py-1">
            {appRole === 'admin' && (
              <Link href="/admin/pending" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                <ShieldCheck className="h-4 w-4 text-brand" /> Admin console
              </Link>
            )}
            <Link href="/dashboard" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
              <LayoutDashboard className="h-4 w-4 text-ink-faint" /> Dashboard
            </Link>
            <Link href="/bookmarks" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
              <Bookmark className="h-4 w-4 text-ink-faint" /> Saved events
            </Link>
            <Link href="/events/submit" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
              <Plus className="h-4 w-4 text-ink-faint" /> Submit event
            </Link>
            <Link href="/profile" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
              <User className="h-4 w-4 text-ink-faint" /> Profile settings
            </Link>
          </div>
          <div className="border-t border-border pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] font-medium text-danger transition-colors hover:bg-danger-bg"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
