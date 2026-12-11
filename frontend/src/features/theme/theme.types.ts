export const THEMES = ['light', 'dark', 'rose', 'ocean'] as const;

export type Theme = (typeof THEMES)[number];

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}
