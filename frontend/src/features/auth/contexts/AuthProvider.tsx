import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';

import { AUTH_UNAUTHORIZED_EVENT } from '@/lib/api-client';

import { authKeys } from '../api/auth-keys';
import {
  useChangePasswordMutation,
  useLoginMutation,
  useMeQuery,
  useSignupMutation,
  useUpdateProfileMutation,
} from '../api/auth-queries';
import type {
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  SignupInput,
  UpdateProfileInput,
} from '../model/types';
import { logoutSession } from '../utils/auth.util';
import { AuthContext, type AuthContextValue } from './auth-context';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { data: user = null } = useMeQuery();

  const loginMutation = useLoginMutation();
  const signupMutation = useSignupMutation();
  const updateProfileMutation = useUpdateProfileMutation();
  const changePasswordMutation = useChangePasswordMutation();

  const clearSessionCache = useCallback(() => {
    queryClient.clear();
    queryClient.setQueryData<AuthUser | null>(authKeys.me(), null);
  }, [queryClient]);

  useEffect(() => {
    const handleUnauthorized = () => {
      void logoutSession();
      clearSessionCache();
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [clearSessionCache]);

  const login = useCallback(
    (input: LoginInput) => loginMutation.mutateAsync(input),
    [loginMutation]
  );

  const signup = useCallback(
    (input: SignupInput) => signupMutation.mutateAsync(input),
    [signupMutation]
  );

  const logout = useCallback(async () => {
    await logoutSession();
    clearSessionCache();
  }, [clearSessionCache]);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!user) throw new Error('Not authenticated.');
      return updateProfileMutation.mutateAsync(input);
    },
    [updateProfileMutation, user]
  );

  const changePassword = useCallback(
    async (input: ChangePasswordInput) => {
      if (!user) throw new Error('Not authenticated.');
      return changePasswordMutation.mutateAsync(input);
    },
    [changePasswordMutation, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      signup,
      logout,
      updateProfile,
      changePassword,
    }),
    [user, login, signup, logout, updateProfile, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
