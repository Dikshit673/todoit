import { apiClient, type ApiSuccessResponse } from '@/lib/api-client';

import type {
  AuthResponse,
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  UpdateProfileInput,
} from '../model/types';

export async function loginApi(input: LoginInput): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiSuccessResponse<AuthResponse>>(
    '/auth/login',
    input
  );
  return data.data;
}

export async function signupApi(input: SignupInput): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiSuccessResponse<AuthResponse>>(
    '/auth/signup',
    input
  );
  return data.data;
}

export async function requestPasswordResetApi(
  email: string
): Promise<{ code?: string }> {
  const { data } = await apiClient.post<ApiSuccessResponse<{ code?: string }>>(
    '/auth/forgot-password',
    { email }
  );
  return data.data;
}

export async function verifyResetCodeApi(
  email: string,
  code: string
): Promise<{ valid: boolean }> {
  const { data } = await apiClient.post<ApiSuccessResponse<{ valid: boolean }>>(
    '/auth/verify-reset-code',
    { email, code }
  );
  return data.data;
}

export async function resetPasswordApi(
  input: ResetPasswordInput
): Promise<void> {
  await apiClient.post<ApiSuccessResponse<null>>('/auth/reset-password', input);
}

export async function getMeApi(): Promise<AuthUser> {
  const { data } =
    await apiClient.get<ApiSuccessResponse<AuthUser>>('/users/me');
  return data.data;
}

export async function updateProfileApi(
  input: UpdateProfileInput
): Promise<AuthUser> {
  const { data } = await apiClient.patch<ApiSuccessResponse<AuthUser>>(
    '/users/me',
    input
  );
  return data.data;
}

export async function changePasswordApi(
  input: ChangePasswordInput
): Promise<void> {
  await apiClient.patch<ApiSuccessResponse<null>>(
    '/users/me/password',
    input
  );
}
