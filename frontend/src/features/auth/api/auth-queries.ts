import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { AuthUser } from '../model/types';
import {
  changeUserPassword,
  requestPasswordReset,
  resetPassword,
  updateUserProfile,
  verifyResetCode,
} from '../utils/account.util';
import {
  getSessionUser,
  loginWithCredentials,
  refreshSessionUser,
  signupWithCredentials,
} from '../utils/auth.util';
import { authKeys } from './auth-keys';

export function useMeQuery() {
  return useQuery<AuthUser | null>({
    queryKey: authKeys.me(),
    queryFn: refreshSessionUser,
    initialData: () => getSessionUser(),
    initialDataUpdatedAt: 0,
    enabled: () => Boolean(getSessionUser()),
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loginWithCredentials,
    onSuccess: (nextUser) => {
      queryClient.setQueryData<AuthUser | null>(authKeys.me(), nextUser);
    },
  });
}

export function useSignupMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signupWithCredentials,
    onSuccess: (nextUser) => {
      queryClient.setQueryData<AuthUser | null>(authKeys.me(), nextUser);
    },
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (nextUser) => {
      queryClient.setQueryData<AuthUser | null>(authKeys.me(), nextUser);
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: changeUserPassword,
  });
}

export function useRequestPasswordResetMutation() {
  return useMutation({
    mutationFn: requestPasswordReset,
  });
}

export function useVerifyResetCodeMutation() {
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) =>
      verifyResetCode(email, code),
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: resetPassword,
  });
}
