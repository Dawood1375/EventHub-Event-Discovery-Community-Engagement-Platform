// NOTE: Strapi 5 addresses records by `documentId` on update/delete; a numeric id is silently ignored.
import { apiFetch } from './client';
import type { Category, StrapiListResponse } from '@/types';

export async function getCategories() {
  return apiFetch<StrapiListResponse<Category>>(
    '/categories?sort=name:asc&populate[events][count]=true&populate[image]=true'
  );
}

export async function createCategory(data: Partial<Category>, token: string) {
  return apiFetch<{ data: Category }>('/categories', {
    method: 'POST',
    token,
    body: JSON.stringify({ data }),
  });
}

export async function updateCategory(documentId: string, data: Partial<Category>, token: string) {
  return apiFetch<{ data: Category }>(`/categories/${documentId}`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ data }),
  });
}

export async function deleteCategory(documentId: string, token: string) {
  return apiFetch(`/categories/${documentId}`, { method: 'DELETE', token });
}

export async function uploadCategoryImage(documentId: string, image: File, token: string) {
  const body = new FormData();
  body.append('image', image);
  return apiFetch<{ data: { url: string } }>(`/categories/${documentId}/image`, {
    method: 'POST',
    token,
    body,
    timeoutMs: 60000,
  });
}
