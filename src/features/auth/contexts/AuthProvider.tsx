import { useMemo } from 'react';

import { useAuthActions } from '../hooks/use-auth-actions';
import { AuthContext, type AuthContextValue } from './auth-context';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuthActions();

  const value = useMemo<AuthContextValue>(() => auth, [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
