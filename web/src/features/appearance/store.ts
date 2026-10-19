import { useMemo, useSyncExternalStore } from 'react';
import { applyAppearance } from './bootstrap';
import {
  createPreferenceStorage,
  PREFERENCE_KEYS,
  resolveAppearance,
  type FontStyle,
  type MotionLevel,
  type Theme,
} from './preferences';

const storage = createPreferenceStorage(() => window.localStorage);
const listeners = new Set<() => void>();
const serverSnapshot = JSON.stringify(
  resolveAppearance({}, { dark: false, reducedMotion: false }),
);
let unsubscribe: (() => void) | undefined;

function snapshot() {
  if (typeof window === 'undefined') return serverSnapshot;
  return JSON.stringify(
    resolveAppearance(
      {
        theme: storage.read('theme'),
        scheme: storage.read('scheme'),
        font: storage.read('font'),
        motion: storage.read('motion'),
      },
      {
        dark: window.matchMedia('(prefers-color-scheme: dark)').matches,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)')
          .matches,
      },
    ),
  );
}

function update() {
  applyAppearance(JSON.parse(snapshot()));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    const queries = [
      window.matchMedia('(prefers-color-scheme: dark)'),
      window.matchMedia('(prefers-reduced-motion: reduce)'),
    ];
    queries.forEach((query) => query.addEventListener('change', update));
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        Object.values(PREFERENCE_KEYS).some((key) => key === event.key)
      ) {
        storage.invalidate();
        update();
      }
    };
    window.addEventListener('storage', onStorage);
    unsubscribe = () => {
      queries.forEach((query) => query.removeEventListener('change', update));
      window.removeEventListener('storage', onStorage);
    };
    update();
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      unsubscribe?.();
      unsubscribe = undefined;
    }
  };
}

export function useAppearance() {
  const value = useSyncExternalStore(subscribe, snapshot, () => serverSnapshot);
  return useMemo(
    () => JSON.parse(value) as ReturnType<typeof resolveAppearance>,
    [value],
  );
}

export const setTheme = (value: Theme) => {
  storage.write('theme', value);
  update();
};
export const setFontStyle = (value: FontStyle) => {
  storage.write('font', value);
  update();
};
export const setMotionLevel = (value: MotionLevel) => {
  storage.write('motion', value);
  update();
};
