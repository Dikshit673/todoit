import userAvatar from '@/assets/user-1.png';

import type {
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  StoredUser,
  UpdateProfileInput,
} from './auth.type';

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

function createUserId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `user-${crypto.randomUUID()}`;
  }
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toPublicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function readUsers(): StoredUser[] {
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

function writeUsers(users: StoredUser[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function writeSession(userId: string | null): void {
  if (typeof window === 'undefined') return;
  if (!userId) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_STORAGE_KEY, userId);
}

export function getSessionUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const userId = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!userId) return null;
  const users = readUsers();
  const found = users.find((u) => u.id === userId);
  if (!found) {
    writeSession(null);
    return null;
  }
  return toPublicUser(found);
}

export async function loginWithCredentials(
  input: LoginInput
): Promise<AuthUser> {
  const email = normalizeEmail(input.email);
  const users = readUsers();
  const found = users.find((u) => normalizeEmail(u.email) === email);

  if (!found || found.password !== input.password) {
    throw new Error('Invalid email or password.');
  }

  writeSession(found.id);
  return toPublicUser(found);
}

export async function signupWithCredentials(
  input: SignupInput
): Promise<AuthUser> {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const users = readUsers();

  if (users.some((u) => normalizeEmail(u.email) === email)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser: StoredUser = {
    id: createUserId(),
    name,
    email,
    password: input.password,
    avatar: '',
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, newUser]);
  writeSession(newUser.id);
  return toPublicUser(newUser);
}

export async function logoutSession(): Promise<void> {
  writeSession(null);
}

export async function requestPasswordReset(
  emailInput: string
): Promise<{ code: string }> {
  const email = normalizeEmail(emailInput);
  const users = readUsers();
  const found = users.find((u) => normalizeEmail(u.email) === email);

  if (!found) {
    throw new Error('No account found with that email address.');
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  return { code };
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const email = normalizeEmail(input.email);
  const users = readUsers();
  const exists = users.some((u) => normalizeEmail(u.email) === email);

  if (!exists) {
    throw new Error('No account found with that email address.');
  }

  const updated = users.map((u) =>
    normalizeEmail(u.email) === email
      ? { ...u, password: input.newPassword }
      : u
  );
  writeUsers(updated);
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<AuthUser> {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const users = readUsers();

  if (users.some((u) => u.id !== userId && normalizeEmail(u.email) === email)) {
    throw new Error('Another account is already using this email.');
  }

  let updatedUser: StoredUser | null = null;
  const updated = users.map((u) => {
    if (u.id !== userId) return u;
    updatedUser = { ...u, name, email };
    return updatedUser;
  });

  if (!updatedUser) {
    throw new Error('User session not found.');
  }

  writeUsers(updated);
  return toPublicUser(updatedUser);
}

export async function changeUserPassword(
  userId: string,
  input: ChangePasswordInput
): Promise<void> {
  const users = readUsers();
  const current = users.find((u) => u.id === userId);

  if (!current) {
    throw new Error('User session not found.');
  }
  if (current.password !== input.currentPassword) {
    throw new Error('Current password is incorrect.');
  }

  const updated = users.map((u) =>
    u.id === userId ? { ...u, password: input.newPassword } : u
  );
  writeUsers(updated);
}
