import type { CurrentUser } from '../types';

const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const apiBase = rawBase
  ? rawBase.endsWith('/api')
    ? rawBase
    : `${rawBase}/api`
  : '/api';

export async function apiRequest<T>(
  path: string,
  user: CurrentUser | null,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (user?.token) {
    headers.set('Authorization', `Bearer ${user.token}`);
  }

  const response = await fetch(`${apiBase}${path}`, { ...options, headers });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'The request could not be completed.');
  }

  return data as T;
}

export async function apiBlob(path: string, user: CurrentUser): Promise<string> {
  const headers = new Headers({ Accept: '*/*' });
  headers.set('Authorization', `Bearer ${user.token}`);
  const response = await fetch(`${apiBase}${path}`, { headers });

  if (!response.ok) {
    throw new Error('The media could not be loaded.');
  }

  return URL.createObjectURL(await response.blob());
}
