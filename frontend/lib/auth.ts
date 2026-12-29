import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { strapiBaseUrl, messageForStatus } from './api/client';
import { jwtExpiryMs } from './session';

/**
 * NextAuth <-> Strapi bridge.
 *
 * Architecture Diagram (Fig 4.1) names "Auth Pages (NextAuth.js)" on the
 * frontend talking to "Authentication & RBAC (JWT)" on the Strapi side.
 * This is that bridge: the Credentials provider POSTs straight to
 * Strapi's own /api/auth/local[/register] endpoints, then folds the
 * returned Strapi JWT + user (including app_role) into the NextAuth
 * session/JWT (an httpOnly, encrypted cookie). Every subsequent Strapi call
 * from the app attaches this token as a Bearer header.
 */

// Strapi's JWT lives 7 days (backend/config/plugins.js); keep the cookie in step.
const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

interface StrapiAuthResult {
  jwt: string;
  user: { id: number; username: string; email: string; full_name?: string | null; app_role?: 'registered' | 'admin' };
}

/**
 * POSTs to a Strapi auth endpoint. Throws an Error whose message is safe to show
 * to the user (NextAuth hands it to signIn(...).error on the client).
 */
async function strapiAuth(path: string, payload: Record<string, unknown>): Promise<StrapiAuthResult> {
  let res: Response;
  try {
    res = await fetch(`${strapiBaseUrl()}/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    console.error('[auth] Could not reach Strapi:', (err as Error)?.message);
    throw new Error(messageForStatus(0));
  }

  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON error page */
  }

  if (!res.ok || !body?.jwt || !body?.user) {
    if (res.status >= 500 || !body) throw new Error(messageForStatus(res.status || 500));
    throw new Error(body?.error?.message || messageForStatus(res.status));
  }
  return body as StrapiAuthResult;
}

function toNextAuthUser(body: StrapiAuthResult) {
  return {
    id: String(body.user.id),
    name: body.user.full_name || body.user.username,
    email: body.user.email,
    appRole: body.user.app_role || 'registered',
    strapiToken: body.jwt,
  } as any;
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: SESSION_MAX_AGE },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      id: 'strapi-login',
      name: 'Login',
      credentials: {
        identifier: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const identifier = credentials?.identifier?.trim();
        if (!identifier || !credentials?.password) throw new Error('Please enter your email and password.');

        try {
          const body = await strapiAuth('/auth/local', { identifier, password: credentials.password });
          return toNextAuthUser(body);
        } catch (err) {
          const message = (err as Error).message;
          // Strapi says "Invalid identifier or password" - keep wording consistent with the form.
          throw new Error(/invalid identifier or password/i.test(message) ? 'Invalid email or password.' : message);
        }
      },
    }),
    CredentialsProvider({
      id: 'strapi-register',
      name: 'Register',
      credentials: {
        full_name: { label: 'Name', type: 'text' },
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const fullName = credentials?.full_name?.trim();
        if (!email || !credentials?.password || !fullName) throw new Error('Please fill in all required fields.');

        // Strapi requires a unique username; derive one from the email.
        const base = email.split('@')[0].replace(/[^a-z0-9._-]/g, '').slice(0, 20) || 'user';
        const username = `${base}.${Math.random().toString(36).slice(2, 7)}`;

        try {
          const body = await strapiAuth('/auth/local/register', {
            username,
            email,
            password: credentials.password,
            full_name: fullName,
          });
          return toNextAuthUser(body);
        } catch (err) {
          const message = (err as Error).message;
          throw new Error(/already taken/i.test(message) ? 'An account with this email already exists.' : message);
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Allows useSession().update({ name }) after editing the profile.
      if (trigger === 'update' && session?.name) token.name = session.name;
      if (user) {
        token.strapiToken = (user as any).strapiToken;
        token.strapiExpiresAt = jwtExpiryMs((user as any).strapiToken) ?? undefined;
        token.appRole = (user as any).appRole;
        token.id = (user as any).id;
        delete token.error;
      }
      // Strapi's JWT is the real credential: once it expires the session is dead.
      if (token.strapiExpiresAt && Date.now() >= token.strapiExpiresAt) {
        token.error = 'SessionExpired';
        delete token.strapiToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.error) {
        (session as any).error = token.error;
        return session;
      }
      if (session.user) {
        if (token.name) session.user.name = token.name;
        (session.user as any).id = token.id;
        (session.user as any).appRole = token.appRole;
        (session as any).strapiToken = token.strapiToken;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
