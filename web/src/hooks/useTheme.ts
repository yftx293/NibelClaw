import { useCallback } from 'react';
import {
  setFontStyle,
  setTheme,
  useAppearance,
} from '../features/appearance/store';
export type {
  Theme,
  FontStyle,
  ColorScheme,
} from '../features/appearance/preferences';

export function useTheme() {
  const { theme, resolvedTheme, colorScheme, fontStyle } = useAppearance();
  const toggle = useCallback(
    () =>
      setTheme(
        theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light',
      ),
    [theme],
  );
  return {
    theme,
    resolvedTheme,
    colorScheme,
    fontStyle,
    toggle,
    setTheme,
    setFontStyle,
  };
}
