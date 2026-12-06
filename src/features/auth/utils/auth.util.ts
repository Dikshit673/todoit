import type { AuthUser, LoginInput, SignupInput, StoredUser } from '../auth.type';
import {
  createUserId,
  normalizeEmail,
  readSessionUserId,
  readUsers,
  toPublicUser,
  writeSession,
  writeUsers,
} from './storage.util';

export function getSessionUser(): AuthUser | null {
  const userId = readSessionUserId();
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
