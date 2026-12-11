import type { Request, Response } from 'express';

import { ApiError } from '@/utils/api-error.js';
import { sendSuccess } from '@/utils/api-response.js';

import type { ChangePasswordInput, UpdateProfileInput } from './user.schema.js';
import {
  changeUserPassword,
  getUserProfile,
  updateUserProfile,
} from './user.service.js';

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const user = await getUserProfile(req.user.id);
  sendSuccess(res, user, 'User profile fetched successfully.');
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const input = req.body as UpdateProfileInput;
  const user = await updateUserProfile(req.user.id, input);
  sendSuccess(res, user, 'Profile updated successfully.');
}

export async function changePassword(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const input = req.body as ChangePasswordInput;
  await changeUserPassword(req.user.id, input);
  sendSuccess(res, null, 'Password updated successfully.');
}
