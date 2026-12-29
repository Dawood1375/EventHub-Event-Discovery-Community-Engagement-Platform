import { apiFetch } from './client';
import type { Rsvp } from '@/types';

export async function createRsvp(eventId: number, token: string) {
  return apiFetch<{ data: Rsvp }>('/rsvps', {
    method: 'POST',
    token,
    body: JSON.stringify({ data: { event: eventId } }),
  });
}

export async function cancelRsvp(rsvpId: number, token: string) {
  return apiFetch<{ data: Rsvp }>(`/rsvps/${rsvpId}/cancel`, { method: 'PUT', token });
}

export async function getMyRsvps(token: string) {
  return apiFetch<{ data: Rsvp[] }>('/rsvps/mine', { token });
}
