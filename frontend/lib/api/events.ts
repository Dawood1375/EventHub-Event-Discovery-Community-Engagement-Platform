import { apiFetch } from './client';
import type { EventItem, EventFilters, StrapiListResponse } from '@/types';

// NOTE: Strapi 5 rejects the `populate[x]=*` wildcard on relations that have
// inverse relations (e.g. category.events) with a 400, so each relation is
// listed explicitly instead.
const POPULATE = 'populate[0]=category&populate[1]=venue&populate[2]=organizer&populate[3]=images';
const POPULATE_ADMIN = `${POPULATE}&populate[4]=submitted_by`;

export async function getEvents(filters: EventFilters = {}, token?: string | null) {
  const filterParams: string[] = [];

  if (filters.q) {
    // Every word must match somewhere, in any order: "expo lahore book" finds "Lahore Book Fair" at the Expo Centre.
    const fields = [
      '[title]',
      '[short_description]',
      '[full_description]',
      '[organizer][name]',
      '[category][name]',
      '[venue][street_address]',
      '[venue][city]',
    ];
    filters.q.trim().split(/\s+/).slice(0, 8).forEach((word, i) => {
      fields.forEach((field, j) => {
        filterParams.push(`filters[$and][${i}][$or][${j}]${field}[$containsi]=${encodeURIComponent(word)}`);
      });
    });
  }
  if (filters.category) {
    filterParams.push(`filters[category][slug][$eq]=${encodeURIComponent(filters.category)}`);
  }
  if (filters.city) {
    filterParams.push(`filters[venue][city][$containsi]=${encodeURIComponent(filters.city)}`);
  }
  if (filters.dateFrom) {
    filterParams.push(`filters[date_time][$gte]=${encodeURIComponent(filters.dateFrom)}`);
  }
  if (filters.dateTo) {
    filterParams.push(`filters[date_time][$lte]=${encodeURIComponent(filters.dateTo)}`);
  }

  const query = [POPULATE, 'sort=date_time:asc', 'pagination[pageSize]=100', ...filterParams].join('&');

  return apiFetch<StrapiListResponse<EventItem>>(`/events?${query}`, { token });
}

export async function getFeaturedEvents(token?: string | null) {
  const query = [POPULATE, 'filters[is_featured][$eq]=true', `filters[date_time][$gte]=${new Date().toISOString()}`, 'sort=date_time:asc', 'pagination[pageSize]=24'].join(
    '&'
  );
  return apiFetch<StrapiListResponse<EventItem>>(`/events?${query}`, { token });
}

export async function getEventBySlug(slug: string, token?: string | null) {
  return apiFetch<{ data: EventItem }>(`/events/${slug}`, { token });
}

export async function submitEvent(
  data: Omit<Partial<EventItem>, 'category' | 'venue' | 'organizer'> & { category: number; venue: number; organizer: number },
  token: string,
  image?: File | null
) {
  let body: BodyInit = JSON.stringify({ data });
  if (image) {
    const form = new FormData();
    form.append('data', JSON.stringify(data));
    form.append('image', image);
    body = form;
  }
  return apiFetch<{ data: EventItem }>('/events/submit', {
    method: 'POST',
    token,
    body,
    timeoutMs: 60000,
  });
}

export async function getMySubmissions(token: string) {
  return apiFetch<{ data: EventItem[] }>('/events/my-submissions', { token });
}

// --- Admin actions ---

export async function getAllEventsAdmin(token: string, status?: string) {
  const query = [
    POPULATE_ADMIN,
    'sort=createdAt:desc',
    'pagination[pageSize]=200',
    status ? `filters[status][$eq]=${status}` : '',
  ]
    .filter(Boolean)
    .join('&');
  return apiFetch<StrapiListResponse<EventItem>>(`/events?${query}`, { token });
}

export async function approveEvent(id: number, token: string) {
  return apiFetch<{ data: EventItem }>(`/events/${id}/approve`, { method: 'PUT', token });
}

export async function rejectEvent(id: number, token: string, reason?: string) {
  return apiFetch<{ data: EventItem }>(`/events/${id}/reject`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ reason }),
  });
}

export async function toggleFeatured(id: number, token: string) {
  return apiFetch<{ data: EventItem }>(`/events/${id}/toggle-featured`, { method: 'PUT', token });
}

export async function updateEvent(documentId: string, data: Record<string, unknown>, token: string) {
  return apiFetch<{ data: EventItem }>(`/events/${documentId}?populate[category]=true`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ data }),
  });
}

export async function deleteEvent(documentId: string, token: string) {
  return apiFetch(`/events/${documentId}`, { method: 'DELETE', token });
}
