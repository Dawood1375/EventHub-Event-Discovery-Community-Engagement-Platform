import { getToken } from 'next-auth/jwt';
import { NextResponse, type NextRequest } from 'next/server';
import { hasValidSession } from '@/lib/session';

/**
 * Route guard (Next.js 16 "proxy", formerly middleware).
 *
 * - /dashboard, /profile, /bookmarks, /events/submit -> any logged-in user
 * - /admin/*                                         -> app_role === "admin" only
 * - /login, /register                                -> logged-out users only
 *
 * The same `hasValidSession` check decides "logged in" everywhere (guarded pages
 * AND auth pages), so an expired/invalid cookie can never bounce between
 * /login and /dashboard (no redirect loop).
 */
export default async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const loggedIn = hasValidSession(token);

  if (pathname === '/login' || pathname === '/register') {
    if (loggedIn) return NextResponse.redirect(new URL('/dashboard', req.url));
    return NextResponse.next();
  }

  if (!loggedIn) {
    const login = new URL('/login', req.url);
    login.searchParams.set('callbackUrl', pathname + search);
    // A cookie exists but is no longer valid -> tell the user why they are being sent back.
    if (token) login.searchParams.set('expired', '1');
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith('/admin') && token?.appRole !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/dashboard/:path*',
    '/profile/:path*',
    '/bookmarks/:path*',
    '/events/submit',
    '/admin/:path*',
  ],
};
