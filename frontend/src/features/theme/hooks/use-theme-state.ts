import { useCallback, useEffect, useState } from 'react';

import type { Theme } from '../theme.types';
import {
  applyTheme,
  getStoredTheme,
  isDarkTheme,
  saveTheme,
} from '../utils/theme.util';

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
