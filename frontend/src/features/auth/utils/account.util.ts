import type {
  AuthUser,
  ChangePasswordInput,
  ResetPasswordInput,
  StoredUser,
  UpdateProfileInput,
} from '../auth.type';
import {
  normalizeEmail,
  readUsers,
  toPublicUser,
  writeUsers,
} from './storage.util';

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
