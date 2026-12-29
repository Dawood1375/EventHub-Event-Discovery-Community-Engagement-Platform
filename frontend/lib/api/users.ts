import { apiFetch } from './client';
import type { PublicUser } from '@/types';

export async function getAllUsers(token: string) {
  return apiFetch<PublicUser[]>('/users?sort=createdAt:desc', { token });
}

export async function updateUserRole(id: number, app_role: 'registered' | 'admin', token: string) {
  return apiFetch<PublicUser>(`/users/${id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ app_role }),
  });
}

export async function blockUser(id: number, blocked: boolean, token: string) {
  return apiFetch<PublicUser>(`/users/${id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ blocked }),
  });
}

export async function updateMyName(full_name: string, token: string) {
  return apiFetch<{ id: number; full_name: string }>('/users/me', {
    method: 'PUT',
    token,
    body: JSON.stringify({ full_name }),
  });
}
