export type Theme = 'light' | 'dark' | 'system';
export type FontStyle = 'default' | 'anthropic';
export type MotionLevel = 'full' | 'reduced' | 'off';
export type ColorScheme = 'yanling';
export interface StoredAppearance {
  theme?: string | null;
  scheme?: string | null;
  font?: string | null;
  motion?: string | null;
}
export interface SystemAppearance {
  dark: boolean;
  reducedMotion: boolean;
}
export const PREFERENCE_KEYS = {
  theme: 'miniclaw-theme',
  scheme: 'miniclaw-color-scheme',
  font: 'miniclaw-font-style',
  motion: 'yanling-motion',
} as const;
export const THEME_SURFACES = { light: '#EEF1F2', dark: '#101418' } as const;

// Self-contained: Vite embeds this same policy synchronously before first paint.
export function resolveAppearance(
  stored: StoredAppearance,
  system: SystemAppearance,
) {
  const legacyLight =
    stored.theme == null &&
    (['cobalt', 'default', 'orange', 'neutral'].includes(stored.scheme ?? '') ||
      stored.font === 'anthropic');
  const theme: Theme =
    stored.theme === 'light' ||
    stored.theme === 'dark' ||
    stored.theme === 'system'
      ? stored.theme
      : legacyLight
        ? 'light'
        : 'dark';
  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (system.dark ? 'dark' : 'light') : theme;
  const fontStyle: FontStyle =
    stored.font === 'anthropic' ? 'anthropic' : 'default';
  const level: MotionLevel =
    stored.motion === 'off' || stored.motion === 'reduced'
      ? stored.motion
      : 'full';
  const effectiveLevel: MotionLevel =
    level === 'full' && system.reducedMotion ? 'reduced' : level;
  return {
    theme,
    resolvedTheme,
    colorScheme: 'yanling' as const,
    fontStyle,
    level,
    effectiveLevel,
    systemReducedMotion: system.reducedMotion,
  };
}

/** Old records remain available for rollback; the product uses one palette. */
export function resolveColorScheme(_stored: string | null): ColorScheme {
  return 'yanling';
}

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;
export function createPreferenceStorage(access: () => StorageAccess) {
  const session = new Map<keyof typeof PREFERENCE_KEYS, string>();
  return {
    read(key: keyof typeof PREFERENCE_KEYS): string | null {
      if (session.has(key)) return session.get(key)!;
      try {
        return access().getItem(PREFERENCE_KEYS[key]);
      } catch {
        return null;
      }
    },
    write(key: keyof typeof PREFERENCE_KEYS, value: string) {
      try {
        access().setItem(PREFERENCE_KEYS[key], value);
        session.delete(key);
      } catch {
        session.set(key, value);
      }
    },
    invalidate() {
      session.clear();
    },
  };
}
