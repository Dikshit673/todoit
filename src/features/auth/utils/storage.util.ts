import userAvatar from '@/assets/user-1.png';

import type { AuthUser, StoredUser } from '../auth.type';

const USERS_STORAGE_KEY = 'todo-app.auth.users.v1';
const SESSION_STORAGE_KEY = 'todo-app.auth.session.v1';

export const DEMO_ACCOUNT = {
  email: 'sachin@example.com',
  password: 'password123',
} as const;

const SEED_USERS: StoredUser[] = [
  {
    id: 'user-demo-1',
    name: 'Sachin Kumar',
    email: DEMO_ACCOUNT.email,
    password: DEMO_ACCOUNT.password,
    avatar: userAvatar,
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
];

export function createUserId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `user-${crypto.randomUUID()}`;
  }
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function toPublicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function readUsers(): StoredUser[] {
  if (typeof window === 'undefined') return SEED_USERS;
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        USERS_STORAGE_KEY,
        JSON.stringify(SEED_USERS)
      );
      return SEED_USERS;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as StoredUser[];
    }
  } catch {
    // Fall back to seed users if localStorage is malformed.
  }
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(SEED_USERS));
  return SEED_USERS;
}

export function writeUsers(users: StoredUser[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function readSessionUserId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(SESSION_STORAGE_KEY);
}

export function writeSession(userId: string | null): void {
  if (typeof window === 'undefined') return;
  if (!userId) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_STORAGE_KEY, userId);
}
