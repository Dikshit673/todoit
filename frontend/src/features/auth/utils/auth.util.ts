import { getStoredAuthToken } from '@/lib/api-client';

import {
  getMeApi,
  loginApi,
  signupApi,
} from '../api/auth.api';
import {
  clearStoredSession,
  readStoredUser,
  writeStoredSession,
  writeStoredUser,
} from '../data/session-storage';
import type { AuthUser, LoginInput, SignupInput } from '../model/types';

export function getSessionUser(): AuthUser | null {
  return readStoredUser();
}

export async function refreshSessionUser(): Promise<AuthUser | null> {
  if (!readStoredUser() || !getStoredAuthToken()) return null;
  try {
    const user = await getMeApi();
    writeStoredUser(user);
    return user;
  } catch (error) {
    // Only 401 clears the token via AUTH_UNAUTHORIZED_EVENT; keep session on network/server errors.
    if (!getStoredAuthToken()) {
      clearStoredSession();
      return null;
    }
    throw error;
  }
}

export async function loginWithCredentials(
  input: LoginInput
): Promise<AuthUser> {
  const { user, token } = await loginApi({
    email: input.email.trim().toLowerCase(),
    password: input.password,
  });
  writeStoredSession(user, token);
  return user;
}

export async function signupWithCredentials(
  input: SignupInput
): Promise<AuthUser> {
  const { user, token } = await signupApi({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
  });
  writeStoredSession(user, token);
  return user;
}

export async function logoutSession(): Promise<void> {
  clearStoredSession();
}
