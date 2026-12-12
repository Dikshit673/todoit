import { getStoredAuthToken, setStoredAuthToken } from '@/lib/api-client';

import type { AuthUser } from '../model/types';

const USER_STORAGE_KEY = 'todo-app.auth.user.v1';

export function readStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  if (!getStoredAuthToken()) return null;

  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function writeStoredSession(user: AuthUser, token: string): void {
  setStoredAuthToken(token);
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function writeStoredUser(user: AuthUser): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredSession(): void {
  setStoredAuthToken(null);
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(USER_STORAGE_KEY);
}
