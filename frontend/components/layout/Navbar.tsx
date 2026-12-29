'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X, LayoutDashboard, User, Bookmark, ShieldCheck, LogOut, Plus, Compass, Grid3x3 } from 'lucide-react';
import { ProfileDropdown } from './ProfileDropdown';
import { Logo } from './Logo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';
import { cn, getInitials } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Explore' },
  { href: '/categories', label: 'Categories' },
  { href: '/events/submit', label: 'Create Event' },
];

export function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  // Drop the pill in once per full page load, then its items one by one.
  useLayoutEffect(() => {
    if (!pillRef.current || prefersReducedMotion()) return;
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.from(pillRef.current, { y: -70, opacity: 0, duration: 0.7, ease: 'back.out(1.4)', clearProps: 'all' });
      gsap.from('nav > a', { y: -10, opacity: 0, stagger: 0.07, delay: 0.3, clearProps: 'all' });
    }, pillRef);
    return () => ctx.revert();
  }, []);

  const appRole = (session?.user as { appRole?: 'registered' | 'admin' } | undefined)?.appRole;

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  // Auto-close on route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Subtle header border elevation on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mount/unmount drawer with smooth GSAP open/close animation
  useEffect(() => {
    const { gsap } = getGsap();
    const reduce = prefersReducedMotion();

    if (mobileOpen) {
      setDrawerMounted(true);
      document.body.style.overflow = 'hidden';

      const raf = requestAnimationFrame(() => {
        if (!backdropRef.current || !panelRef.current) return;
        const items = panelRef.current.querySelectorAll('[data-nav-item]');

        if (reduce) {
          gsap.set(backdropRef.current, { opacity: 1 });
          gsap.set(panelRef.current, { opacity: 1, y: 0 });
          gsap.set(items, { opacity: 1, y: 0 });
          return;
        }

        gsap.killTweensOf([backdropRef.current, panelRef.current, items]);
        gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' });
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }
        );
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: -8 },
            { opacity: 1, y: 0, duration: 0.26, stagger: 0.035, delay: 0.05, ease: 'power2.out' }
          );
        }
      });

      return () => {
        cancelAnimationFrame(raf);
      };
    } else if (drawerMounted) {
      document.body.style.overflow = '';

      if (reduce || !backdropRef.current || !panelRef.current) {
        setDrawerMounted(false);
        return;
      }

      gsap.killTweensOf([backdropRef.current, panelRef.current]);
      const tl = gsap.timeline({
        onComplete: () => setDrawerMounted(false),
      });
      tl.to(panelRef.current, { opacity: 0, y: -10, duration: 0.18, ease: 'power2.in' }, 0);
      tl.to(backdropRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0);

      return () => {
        tl.kill();
      };
    }
  }, [mobileOpen, drawerMounted]);

  // Restore scroll on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Close on Escape key & desktop resize
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-50 -mb-16 h-16 px-3 pt-2">
        <div
          ref={pillRef}
          className={cn(
            'pointer-events-auto mx-auto flex h-14 items-center justify-between gap-3 rounded-full border border-border bg-surface/90 pl-5 pr-2 backdrop-blur-lg transition-[max-width,box-shadow] duration-300 lg:gap-8',
            scrolled || mobileOpen ? 'max-w-4xl shadow-lg' : 'max-w-6xl shadow-sm'
          )}
        >
          <Logo />

          <nav className="hidden items-center gap-1 md:flex lg:gap-3" aria-label="Main">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'whitespace-nowrap shrink-0 text-[14px] font-medium transition-colors duration-150',
                    active ? 'text-navy-900' : 'text-ink-muted hover:text-navy-900'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            {session?.user && (
              <Link
                href="/dashboard"
                aria-current={isActive('/dashboard') ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap shrink-0 text-[14px] font-medium transition-colors duration-150',
                  isActive('/dashboard') ? 'text-navy-900' : 'text-ink-muted hover:text-navy-900'
                )}
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <ThemeToggle />
            {status === 'loading' ? (
              <div className="h-9 w-20 animate-pulse rounded-full bg-subtle" />
            ) : session?.user ? (
              <ProfileDropdown name={session.user.name || 'Account'} appRole={appRole} />
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-subtle px-4 text-[13px] font-medium text-navy-900 transition-colors hover:bg-cta hover:text-cta-ink"
              >
                Sign in
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <ThemeToggle />
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={toggleMobileMenu}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className="relative -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-subtle active:scale-95"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer rendered outside <header> so backdrop-blur never traps fixed positioning */}
      {drawerMounted && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 top-16 z-40 md:hidden"
        >
          <div
            ref={backdropRef}
            onClick={closeMobileMenu}
            className="fixed inset-x-0 bottom-0 top-16 bg-[#0E0F11]/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <div
            ref={panelRef}
            className="relative max-h-[calc(100vh-4rem)] w-full overflow-y-auto border-b border-border bg-surface shadow-pop"
          >
            <nav className="page-container flex flex-col gap-1 py-5" aria-label="Mobile">
              {session?.user && (
                <div data-nav-item className="mb-3 flex items-center gap-3 border-b border-border pb-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cta text-xs font-semibold text-cta-ink">
                    {getInitials(session.user.name || 'U')}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">{session.user.name}</p>
                    <p className="truncate text-xs text-ink-muted">{session.user.email}</p>
                  </div>
                </div>
              )}

              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                const Icon = link.href === '/' ? Compass : link.href === '/categories' ? Grid3x3 : Plus;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    data-nav-item
                    onClick={closeMobileMenu}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors',
                      active ? 'bg-subtle text-navy-900' : 'text-ink-muted hover:bg-subtle/70 hover:text-navy-900'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}

              <div data-nav-item className="mt-1 border-t border-border pt-2">
                <ThemeToggle showLabel />
              </div>

              <hr className="my-2 border-border" />

              {session?.user ? (
                <>
                  {appRole === 'admin' && (
                    <Link
                      href="/admin/pending"
                      data-nav-item
                      onClick={closeMobileMenu}
                      className="flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle"
                    >
                      <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                      <span>Admin console</span>
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    data-nav-item
                    onClick={closeMobileMenu}
                    className="flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle"
                  >
                    <LayoutDashboard className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    href="/bookmarks"
                    data-nav-item
                    onClick={closeMobileMenu}
                    className="flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle"
                  >
                    <Bookmark className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                    <span>Saved events</span>
                  </Link>
                  <Link
                    href="/profile"
                    data-nav-item
                    onClick={closeMobileMenu}
                    className="flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle"
                  >
                    <User className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                    <span>Profile</span>
                  </Link>
                  <button
                    type="button"
                    data-nav-item
                    onClick={() => {
                      closeMobileMenu();
                      signOut({ callbackUrl: '/' });
                    }}
                    className="mt-2 flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[15px] font-medium text-danger transition-colors hover:bg-danger-bg"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </>
              ) : (
                <div data-nav-item className="mt-2 grid grid-cols-2 gap-3 pb-1">
                  <Link href="/login" onClick={closeMobileMenu} className="btn-secondary min-h-[44px] rounded-full">
                    Sign in
                  </Link>
                  <Link href="/register" onClick={closeMobileMenu} className="btn-primary min-h-[44px] rounded-full">
                    Sign up
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
