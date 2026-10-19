import vm from 'node:vm';
import { describe, expect, test, vi } from 'vitest';
import {
  getDefaultFollowUpMode,
  setDefaultFollowUpMode,
} from '../web/src/lib/follow-up-preferences';
import {
  resolveAppearance,
  resolveColorScheme,
  createPreferenceStorage,
} from '../web/src/features/appearance/preferences';
import { createAppearanceBootstrapScript } from '../web/src/features/appearance/bootstrap';

describe('appearance preference compatibility', () => {
  test('the adjacent follow-up setting cannot crash preferences when storage is denied', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('denied');
      },
      dispatchEvent() {},
    });
    try {
      expect(getDefaultFollowUpMode()).toBe('queue');
      setDefaultFollowUpMode('steer');
      expect(getDefaultFollowUpMode()).toBe('steer');
      setDefaultFollowUpMode('queue');
    } finally {
      vi.unstubAllGlobals();
    }
  });
  const system = { dark: false, reducedMotion: false };
  test('new devices start dark while explicit and legacy light choices survive', () => {
    expect(resolveAppearance({}, system).resolvedTheme).toBe('dark');
    expect(
      resolveAppearance({ theme: 'light' }, { ...system, dark: true }).theme,
    ).toBe('light');
    for (const scheme of ['cobalt', 'default', 'orange', 'neutral']) {
      expect(resolveAppearance({ scheme }, system).theme).toBe('light');
      expect(resolveColorScheme(scheme)).toBe('yanling');
    }
    expect(resolveAppearance({ font: 'anthropic' }, system).theme).toBe(
      'light',
    );
    expect(
      resolveAppearance({ theme: 'invalid', scheme: 'future' }, system).theme,
    ).toBe('dark');
  });
  test('system changes resolve theme and limit motion without changing saved choice', () => {
    const result = resolveAppearance(
      { theme: 'system', motion: 'full' },
      { dark: true, reducedMotion: true },
    );
    expect(result).toMatchObject({
      theme: 'system',
      resolvedTheme: 'dark',
      level: 'full',
      effectiveLevel: 'reduced',
    });
    expect(
      resolveAppearance({ motion: 'off' }, { ...system, reducedMotion: true })
        .effectiveLevel,
    ).toBe('off');
  });
  test('blocked storage uses session values and leaves unrelated/unknown preferences intact', () => {
    const blocked = createPreferenceStorage(() => {
      throw new Error('blocked');
    });
    expect(blocked.read('theme')).toBeNull();
    blocked.write('theme', 'light');
    expect(blocked.read('theme')).toBe('light');
    const values = new Map([['miniclaw-color-scheme', 'future']]);
    const storage = createPreferenceStorage(() => ({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => {
        values.set(key, value);
      },
    }));
    storage.write('theme', 'dark');
    expect(values.get('miniclaw-color-scheme')).toBe('future');
    expect(values.get('miniclaw-theme')).toBe('dark');
    values.set('miniclaw-theme', 'system');
    storage.invalidate();
    expect(storage.read('theme')).toBe('system');
  });
  test.each([false, true])(
    'prepaint uses runtime policy even when storage is blocked=%s',
    (blocked) => {
      const classes = new Set<string>();
      const dataset: Record<string, string> = {};
      let metaColor = '';
      const stored = {
        theme: 'system',
        scheme: 'orange',
        font: 'anthropic',
        motion: 'full',
      };
      const expected = resolveAppearance(blocked ? {} : stored, {
        dark: true,
        reducedMotion: true,
      });
      vm.runInNewContext(createAppearanceBootstrapScript(), {
        window: {
          get localStorage() {
            if (blocked) throw new Error('denied');
            return {
              getItem: (key: string) =>
                ({
                  'miniclaw-theme': stored.theme,
                  'miniclaw-color-scheme': stored.scheme,
                  'miniclaw-font-style': stored.font,
                  'yanling-motion': stored.motion,
                })[key] ?? null,
            };
          },
          matchMedia: (query: string) => ({
            matches:
              query.includes('reduced-motion') ||
              query.includes('color-scheme'),
          }),
        },
        document: {
          documentElement: {
            dataset,
            classList: {
              add: (c: string) => classes.add(c),
              remove: (...cs: string[]) => cs.forEach((c) => classes.delete(c)),
              toggle: (c: string, on: boolean) =>
                on ? classes.add(c) : classes.delete(c),
            },
            style: {},
          },
          querySelector: () => ({
            setAttribute: (_: string, value: string) => {
              metaColor = value;
            },
          }),
        },
      });
      expect(classes.has('dark')).toBe(expected.resolvedTheme === 'dark');
      expect(classes.has('theme-yanling')).toBe(true);
      expect(classes.has('font-anthropic')).toBe(
        expected.fontStyle === 'anthropic',
      );
      expect(dataset.motion).toBe(expected.effectiveLevel);
      expect(metaColor).toBe('#101418');
    },
  );
});
