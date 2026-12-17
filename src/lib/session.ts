import type { Row } from './contract';

export interface Viewer {
  id: string;
  email: string;
  profile: Row;
}
export const unavailable = 'Accounts are not configured';
export async function api<T = Row>(action: string, data?: Row): Promise<T> {
  const response = await fetch('/api/' + action, {
    cache: 'no-store',
    method: data ? 'POST' : 'GET',
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (action === 'session' && !result) return { configured: false } as T;
  if (!response.ok || result == null)
    throw Error(result?.message || 'Service unavailable. Please try again.');
  return result;
}
export const session = api<{ configured: boolean; viewer?: Viewer }>('session');
export function message(error: unknown) {
  return (error as Error)?.message || 'Something went wrong. Please try again.';
}
export function login() {
  location.assign(
    '/login/?next=' + encodeURIComponent(location.pathname + location.search + location.hash),
  );
}
export function nextPath() {
  const next = new URLSearchParams(location.search).get('next');
  if (
    next &&
    next.startsWith('/') &&
    URL.canParse(next, location.origin) &&
    new URL(next, location.origin).origin === location.origin
  )
    return next;
  return '/account/';
}
export const changes =
  typeof BroadcastChannel === 'function' ? new BroadcastChannel('unifit-account') : null;
