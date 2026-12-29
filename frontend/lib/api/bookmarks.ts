import { apiFetch } from './client';
import type { Bookmark } from '@/types';

export async function toggleBookmark(eventId: number, token: string) {
  const res = await apiFetch<{ data: { bookmarked: boolean } }>('/bookmarks/toggle', {
    method: 'POST',
    token,
    body: JSON.stringify({ data: { event: eventId } }),
  });
  return { bookmarked: res.data.bookmarked };
}

export async function getMyBookmarks(token: string) {
  return apiFetch<{ data: Bookmark[] }>('/bookmarks/mine', { token });
}
