import crypto from 'node:crypto';

import { env } from '@/config/env.js';
import { prisma } from '@/config/prisma.js';
import { type PublicUser, toPublicUser } from '@/modules/user/user.service.js';
import { ApiError } from '@/utils/api-error.js';
import { signAccessToken } from '@/utils/jwt.js';
import { comparePassword, hashPassword } from '@/utils/password.js';

import type {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  VerifyResetCodeInput,
} from './auth.schema.js';

const RESET_CODE_TTL_MS = 15 * 60 * 1000;

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export async function signup(input: SignupInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw ApiError.conflict('An account with this email already exists.');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      avatar: '',
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      createdAt: true,
    },
  });

  const token = signAccessToken({ sub: user.id, email: user.email });
  return { user: toPublicUser(user), token };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      passwordHash: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const isValid = await comparePassword(input.password, user.passwordHash);
  if (!isValid) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const token = signAccessToken({ sub: user.id, email: user.email });
  return { user: toPublicUser(user), token };
}

export async function requestPasswordReset(
  input: ForgotPasswordInput
): Promise<{ code?: string }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (!user) {
    throw ApiError.notFound('No account found with that email address.');
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MS);

  await prisma.passwordResetCode.create({
    data: {
      userId: user.id,
      code,
      expiresAt,
    },
  });

  return env.NODE_ENV === 'production' ? {} : { code };
}

async function findValidResetRecord(email: string, code: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    throw ApiError.notFound('No account found with that email address.');
  }

  const resetRecord = await prisma.passwordResetCode.findFirst({
    where: {
      userId: user.id,
      code,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
    select: { id: true, userId: true },
  });

  if (!resetRecord) {
    throw ApiError.badRequest('Invalid or expired verification code.');
  }

  return resetRecord;
}

export async function verifyResetCode(
  input: VerifyResetCodeInput
): Promise<{ valid: true }> {
  await findValidResetRecord(input.email, input.code);
  return { valid: true };
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const resetRecord = await findValidResetRecord(input.email, input.code);
  const passwordHash = await hashPassword(input.newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetCode.update({
      where: { id: resetRecord.id },
      data: { usedAt: new Date() },
    }),
  ]);
}
