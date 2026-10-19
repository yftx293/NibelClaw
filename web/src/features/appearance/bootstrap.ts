import {
  PREFERENCE_KEYS,
  THEME_SURFACES,
  resolveAppearance,
} from './preferences';

/** Shared by the synchronous head script and React's external store. */
export function applyAppearance(
  snapshot: ReturnType<typeof resolveAppearance>,
  surfaces = THEME_SURFACES,
) {
  const root = document.documentElement;
  root.classList.remove('theme-cobalt', 'theme-orange', 'theme-neutral');
  root.classList.add('theme-yanling');
  root.classList.toggle('dark', snapshot.resolvedTheme === 'dark');
  root.classList.toggle('font-anthropic', snapshot.fontStyle === 'anthropic');
  root.dataset.motion = snapshot.effectiveLevel;
  root.style.colorScheme = snapshot.resolvedTheme;
  // Paint the canvas before the renderer stylesheet/module has loaded.
  root.style.backgroundColor = surfaces[snapshot.resolvedTheme];
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', surfaces[snapshot.resolvedTheme]);
}

function bootstrap(
  resolve: typeof resolveAppearance,
  apply: typeof applyAppearance,
  keys: typeof PREFERENCE_KEYS,
  surfaces: typeof THEME_SURFACES,
) {
  const read = (key: string) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const matches = (query: string) =>
    typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  apply(
    resolve(
      {
        theme: read(keys.theme),
        scheme: read(keys.scheme),
        font: read(keys.font),
        motion: read(keys.motion),
      },
      {
        dark: matches('(prefers-color-scheme: dark)'),
        reducedMotion: matches('(prefers-reduced-motion: reduce)'),
      },
    ),
    surfaces,
  );
}

export function createAppearanceBootstrapScript() {
  return `;(${bootstrap.toString()})(${resolveAppearance.toString()},${applyAppearance.toString()},${JSON.stringify(PREFERENCE_KEYS)},${JSON.stringify(THEME_SURFACES)});`;
}
