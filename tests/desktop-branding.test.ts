import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  DESKTOP_BRAND,
  resolveDesktopUserDataPath,
  desktopErrorPageHtml,
} from '../electron/src/main/brand';

describe('desktop display branding preserves existing installations', () => {
  test('new display name keeps legacy profile location and explicit overrides', () => {
    expect(DESKTOP_BRAND.name).toBe('NibelClaw');
    expect(resolveDesktopUserDataPath('D:/isolated-appdata')).toBe(
      path.join('D:/isolated-appdata', 'Miniclaw'),
    );
    const custom = path.resolve('D:/isolated-custom-profile');
    expect(resolveDesktopUserDataPath('D:/isolated-appdata', custom)).toBe(
      custom,
    );
  });

  test('offline page renders the new brand and escapes a failing URL as text', () => {
    const html = desktopErrorPageHtml(
      'https://example.invalid/?x=<img src=x onerror=alert(1)>&y="test"',
    );
    expect(html).toContain('NibelClaw');
    expect(html).toContain('服务未连接');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;img');
    expect(html).toContain('window.miniclawDesktop?.retry()');
    expect(html).toContain('prefers-reduced-motion');
  });
});
