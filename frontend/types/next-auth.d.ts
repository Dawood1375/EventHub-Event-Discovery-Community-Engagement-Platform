import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session extends DefaultSession {
    strapiToken?: string;
    error?: 'SessionExpired';
    user?: {
      id?: string;
      appRole?: 'registered' | 'admin';
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    strapiToken?: string;
    strapiExpiresAt?: number;
    error?: 'SessionExpired';
    appRole?: 'registered' | 'admin';
    id?: string;
  }
}
