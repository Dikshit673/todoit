import { useCallback, useState } from 'react';

import type {
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  SignupInput,
  UpdateProfileInput,
} from '../auth.type';
import { changeUserPassword, updateUserProfile } from '../utils/account.util';
import {
  getSessionUser,
  loginWithCredentials,
  logoutSession,
  signupWithCredentials,
} from '../utils/auth.util';

export function useAuthActions() {
  const [user, setUser] = useState<AuthUser | null>(() => getSessionUser());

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
      const nextUser = await updateUserProfile(user.id, input);
      setUser(nextUser);
      return nextUser;
    },
    [user]
  );

  const changePassword = useCallback(
    async (input: ChangePasswordInput) => {
      if (!user) throw new Error('Not authenticated.');
      await changeUserPassword(user.id, input);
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
