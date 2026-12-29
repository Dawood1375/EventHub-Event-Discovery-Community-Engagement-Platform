/** Helpers shared by NextAuth callbacks and the route proxy (edge-safe: no Buffer). */

/** Reads the `exp` claim (ms since epoch) of a JWT without verifying it. */
export function jwtExpiryMs(jwt?: string | null): number | null {
  if (!jwt) return null;
  try {
    const payload = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** True when the NextAuth token carries a usable, unexpired Strapi JWT. */
export function hasValidSession(token: { strapiToken?: string; strapiExpiresAt?: number; error?: string } | null): boolean {
  if (!token || !token.strapiToken || token.error) return false;
  return !token.strapiExpiresAt || Date.now() < token.strapiExpiresAt;
}

/** Same-site relative paths only (prevents open redirects through ?callbackUrl=). */
export function safeCallbackUrl(raw: string | null | undefined, fallback = '/dashboard'): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback;
  if (raw.startsWith('/login') || raw.startsWith('/register')) return fallback;
  return raw;
}
