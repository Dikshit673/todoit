import { useCallback, useEffect, useState } from 'react';

import { AUTH_UNAUTHORIZED_EVENT } from '@/lib/api-client';

import type {
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  SignupInput,
  UpdateProfileInput,
} from '../model/types';
import { changeUserPassword, updateUserProfile } from '../utils/account.util';
import {
  getSessionUser,
  loginWithCredentials,
  logoutSession,
  refreshSessionUser,
  signupWithCredentials,
} from '../utils/auth.util';

export function useAuthActions() {
  const [user, setUser] = useState<AuthUser | null>(() => getSessionUser());

  useEffect(() => {
    let active = true;

    void refreshSessionUser().then((freshUser) => {
      if (active) {
        setUser(freshUser);
      }
    });

    const handleUnauthorized = () => {
      void logoutSession();
      if (active) {
        setUser(null);
      }
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const nextUser = await loginWithCredentials(input);
    setUser(nextUser);
    return nextUser;
  }, []);

  const signup = useCallback(async (input: SignupInput) => {
    const nextUser = await signupWithCredentials(input);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    await logoutSession();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!user) throw new Error('Not authenticated.');
      const nextUser = await updateUserProfile(input);
      setUser(nextUser);
      return nextUser;
    },
    [user]
  );

  const changePassword = useCallback(
    async (input: ChangePasswordInput) => {
      if (!user) throw new Error('Not authenticated.');
      await changeUserPassword(input);
    },
    [user]
  );

  return {
    user,
    isAuthenticated: Boolean(user),
    login,
    signup,
    logout,
    updateProfile,
    changePassword,
  };
}
