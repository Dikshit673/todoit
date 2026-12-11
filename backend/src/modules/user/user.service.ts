import { prisma } from '@/config/prisma.js';
import { ApiError } from '@/utils/api-error.js';
import { comparePassword, hashPassword } from '@/utils/password.js';

import type { ChangePasswordInput, UpdateProfileInput } from './user.schema.js';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  createdAt: string;
}

export function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: Date;
}): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? '',
    createdAt: user.createdAt.toISOString(),
  };
}

export async function getUserProfile(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw ApiError.notFound('User account not found.');
  }

  return toPublicUser(user);
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<PublicUser> {
  const existing = await prisma.user.findFirst({
    where: {
      email: input.email,
      NOT: { id: userId },
    },
    select: { id: true },
  });

  if (existing) {
    throw ApiError.conflict('Another account is already using this email.');
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      email: input.email,
      ...(input.avatar !== undefined ? { avatar: input.avatar } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      createdAt: true,
    },
  });

  return toPublicUser(updated);
}

export async function changeUserPassword(
  userId: string,
  input: ChangePasswordInput
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });

  if (!user) {
    throw ApiError.notFound('User account not found.');
  }

  const isMatch = await comparePassword(input.currentPassword, user.passwordHash);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect.');
  }

  const passwordHash = await hashPassword(input.newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}
