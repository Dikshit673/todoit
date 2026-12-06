import { type ReactNode, useMemo } from 'react';

import { useThemeState } from '../hooks/use-theme-state';
import type { Theme } from '../theme.types';
import { ThemeContext } from './theme-context';

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: Theme;
}

export function ThemeProvider({ children, defaultTheme }: ThemeProviderProps) {
  const { theme, setTheme, isDark } = useThemeState(defaultTheme);

  const value = useMemo(
    () => ({ theme, setTheme, isDark }),
    [theme, setTheme, isDark]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
