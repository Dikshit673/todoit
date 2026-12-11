import type { Request, Response } from 'express';

import { sendCreated, sendSuccess } from '@/utils/api-response.js';

import type {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  VerifyResetCodeInput,
} from './auth.schema.js';
import * as authService from './auth.service.js';

export async function signup(req: Request, res: Response): Promise<void> {
  const input = req.body as SignupInput;
  const result = await authService.signup(input);
  sendCreated(res, result, 'Account created successfully.');
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = req.body as LoginInput;
  const result = await authService.login(input);
  sendSuccess(res, result, 'Signed in successfully.');
}

export async function forgotPassword(
  req: Request,
  res: Response
): Promise<void> {
  const input = req.body as ForgotPasswordInput;
  const result = await authService.requestPasswordReset(input);
  sendSuccess(res, result, 'Verification code generated.');
}

export async function verifyResetCode(
  req: Request,
  res: Response
): Promise<void> {
  const input = req.body as VerifyResetCodeInput;
  const result = await authService.verifyResetCode(input);
  sendSuccess(res, result, 'Verification code is valid.');
}

export async function resetPassword(
  req: Request,
  res: Response
): Promise<void> {
  const input = req.body as ResetPasswordInput;
  await authService.resetPassword(input);
  sendSuccess(res, null, 'Password updated successfully.');
}
