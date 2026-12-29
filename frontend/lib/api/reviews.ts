import { apiFetch } from './client';
import type { Review, StrapiListResponse } from '@/types';

export async function getEventReviews(eventId: number) {
  const query = [
    `filters[event][id][$eq]=${eventId}`,
    'sort=createdAt:desc',
    'pagination[pageSize]=50',
  ].join('&');
  return apiFetch<StrapiListResponse<Review>>(`/reviews?${query}`);
}

export async function submitReview(
  data: { event: number; rating: number; comment: string },
  token: string
) {
  return apiFetch<{ data: Review }>('/reviews', {
    method: 'POST',
    token,
    body: JSON.stringify({ data }),
  });
}
