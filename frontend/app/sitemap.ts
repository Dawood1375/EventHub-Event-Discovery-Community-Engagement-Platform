import type { MetadataRoute } from 'next';
import { getEvents } from '@/lib/api/events';

const SITE_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/categories`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/login`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/register`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  try {
    const { data } = await getEvents();
    const eventRoutes: MetadataRoute.Sitemap = data.map((event) => ({
      url: `${SITE_URL}/events/${event.slug}`,
      lastModified: event.createdAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
    return [...staticRoutes, ...eventRoutes];
  } catch {
    return staticRoutes;
  }
}
