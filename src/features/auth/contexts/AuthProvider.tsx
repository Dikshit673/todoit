import { useCallback, useMemo, useState } from 'react';

import type {
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  SignupInput,
  UpdateProfileInput,
} from '../auth.type';
import {
  changeUserPassword,
  getSessionUser,
  loginWithCredentials,
  logoutSession,
  signupWithCredentials,
  updateUserProfile,
} from '../auth-storage';
import { AuthContext, type AuthContextValue } from './auth-context';

export function AuthProvider({ children }: { children: React.ReactNode }) {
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
