import { useCallback, useEffect, useState } from 'react';

import {
  applyTheme,
  getStoredTheme,
  isDarkTheme,
  saveTheme,
} from '../data/theme-preferences';
import type { Theme } from '../model/types';

export function useThemeState(defaultTheme?: Theme) {
  const [theme, setThemeState] = useState<Theme>(
    () => defaultTheme ?? getStoredTheme()
  );

  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
  }, []);

  return {
    theme,
    setTheme,
    isDark: isDarkTheme(theme),
  };
}
