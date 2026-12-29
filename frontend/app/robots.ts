import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/profile', '/bookmarks', '/admin', '/events/submit'],
      },
    ],
    sitemap: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/sitemap.xml`,
  };
}
