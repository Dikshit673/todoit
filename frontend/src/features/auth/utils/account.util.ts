import {
  changePasswordApi,
  requestPasswordResetApi,
  resetPasswordApi,
  updateProfileApi,
  verifyResetCodeApi,
} from '../api/auth.api';
import { writeStoredUser } from '../data/session-storage';
import type {
  AuthUser,
  ChangePasswordInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '../model/types';

export async function requestPasswordReset(
  emailInput: string
): Promise<{ code?: string }> {
  return requestPasswordResetApi(emailInput.trim().toLowerCase());
}

export async function verifyResetCode(
  emailInput: string,
  code: string
): Promise<{ valid: boolean }> {
  return verifyResetCodeApi(emailInput.trim().toLowerCase(), code.trim());
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  await resetPasswordApi({
    email: input.email.trim().toLowerCase(),
    code: input.code.trim(),
    newPassword: input.newPassword,
  });
}

export async function updateUserProfile(
  input: UpdateProfileInput
): Promise<AuthUser> {
  const updatedUser = await updateProfileApi({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    ...(input.avatar !== undefined ? { avatar: input.avatar } : {}),
  });
  writeStoredUser(updatedUser);
  return updatedUser;
}

export async function changeUserPassword(
  input: ChangePasswordInput
): Promise<void> {
  await changePasswordApi(input);
}
