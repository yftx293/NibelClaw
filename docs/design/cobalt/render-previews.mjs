// Render and inspect independent phase 1 documents; does not launch the app.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '../../../web/node_modules/playwright/index.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const views = [
  ['chat-light', 'chat', 'light', 1440, 960],
  ['chat-empty', 'empty', 'light', 1440, 960],
  ['agents-light', 'agents', 'light', 1440, 960],
  ['settings-light', 'settings', 'light', 1440, 960],
  ['chat-dark', 'chat', 'dark', 1440, 960],
  ['chat-mobile', 'chat', 'light', 390, 844],
  ['components-light', 'components', 'light', 1440, 960],
  ['preferences-light', 'preferences', 'light', 1440, 960],
];
const sizes = [
  [1440, 960],
  [1280, 800],
  [768, 1024],
  [390, 844],
  [360, 800],
];
const pages = [
  'chat',
  'empty',
  'agents',
  'settings',
  'preferences',
  'components',
];
function luminance(hex) {
  const rgb = hex
    .replace('#', '')
    .match(/../g)
    .map((value) => parseInt(value, 16) / 255);
  const linear = rgb.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function ratio(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
const contrastPairs = [
  ['light', '正文 / 瓷白', '#202733', '#FFFFFF', 4.5],
  ['light', '辅助文字 / 雾白', '#626F82', '#F3F5F8', 4.5],
  ['light', '主按钮文字 / 钴蓝', '#FFFFFF', '#2454E6', 4.5],
  ['light', '导航标签 / 钴蓝', '#E3EAFF', '#2454E6', 4.5],
  ['light', '表单边框 / 瓷白', '#8391A5', '#FFFFFF', 3],
  ['light', '成功文字 / 成功背景', '#16734D', '#EAF6EF', 4.5],
  ['light', '警告文字 / 警告背景', '#8B580B', '#FFF5DC', 4.5],
  ['light', '错误文字 / 错误背景', '#B43140', '#FFF0F1', 4.5],
  ['dark', '正文 / 表面', '#EEF2F9', '#1C2533', 4.5],
  ['dark', '辅助文字 / 抬升表面', '#A8B5C9', '#222E40', 4.5],
  ['dark', '主按钮文字 / 主色', '#151C27', '#9AAFFF', 4.5],
  ['dark', '表单边框 / 表面', '#7486A1', '#1C2533', 3],
  ['dark', '成功文字 / 成功背景', '#8ED7B0', '#203E32', 4.5],
  ['dark', '警告文字 / 警告背景', '#F1CC82', '#453720', 4.5],
  ['dark', '错误文字 / 错误背景', '#FFACB6', '#472B36', 4.5],
];
const contrasts = contrastPairs.map(
  ([theme, role, foreground, background, target]) => {
    const value = ratio(foreground, background);
    return {
      theme,
      role,
      foreground,
      background,
      ratio: Number(value.toFixed(2)),
      target,
      passed: value >= target,
    };
  },
);
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {}),
});
const context = await browser.newContext({
  deviceScaleFactor: 1,
  locale: 'zh-CN',
  reducedMotion: 'reduce',
});
const failures = [];
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`JavaScript: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') failures.push(`Console: ${message.text()}`);
});
page.on('requestfailed', (request) =>
  failures.push(`Resource: ${request.url()}`),
);
page.on('request', (request) => {
  if (/^https?:/i.test(request.url()))
    failures.push(`Unexpected network: ${request.url()}`);
});
const base = pathToFileURL(path.join(directory, 'preview.html'));
async function open(screen, theme, width, height) {
  await page.setViewportSize({ width, height });
  const url = new URL(base);
  url.searchParams.set('page', screen);
  url.searchParams.set('theme', theme);
  await page.goto(url.href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => ({
    title: document.title,
    rendered: document.querySelectorAll('#prototype main').length === 1,
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    imagesLoaded: [...document.images].every(
      (image) => image.complete && image.naturalWidth > 0,
    ),
    latinFontLoaded: document.fonts.check('14px "DM Sans"'),
    mode: document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light',
  }));
}
const screenshots = [];
const layouts = [];
try {
  for (const [name, screen, theme, width, height] of views) {
    const inspection = await open(screen, theme, width, height);
    await page.screenshot({
      path: path.join(directory, `${name}.png`),
      fullPage: false,
    });
    screenshots.push({
      file: `${name}.png`,
      screen,
      theme,
      width,
      height,
      ...inspection,
    });
  }
  for (const screen of pages) {
    for (const theme of ['light', 'dark']) {
      for (const [width, height] of sizes) {
        const inspection = await open(screen, theme, width, height);
        const passed =
          inspection.rendered &&
          !inspection.horizontalOverflow &&
          inspection.imagesLoaded &&
          inspection.latinFontLoaded &&
          inspection.mode === theme;
        layouts.push({ screen, theme, width, height, ...inspection, passed });
      }
    }
  }
  const focus = await open('chat', 'light', 390, 844);
  await page.locator('.composer textarea').focus();
  const composerFocused = await page.evaluate(
    () =>
      document.activeElement.matches('.composer textarea') &&
      getComputedStyle(document.querySelector('.composer')).borderColor ===
        'rgb(36, 84, 230)',
  );
  const mobileActions = await page
    .locator(
      '.chat-actions button, .composer-bottom button, .bottom-nav button',
    )
    .evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          label: element.getAttribute('aria-label') || element.innerText,
          width: rect.width,
          height: rect.height,
          visible: rect.width > 0 && rect.height > 0,
        };
      }),
    );
  const touchTargetsPassed = mobileActions
    .filter((action) => action.visible)
    .every(
      (action) =>
        action.label.trim().length > 0 &&
        action.width >= 44 &&
        action.height >= 44,
    );
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(pathToFileURL(path.join(directory, 'index.html')).href, {
    waitUntil: 'load',
  });
  await page.evaluate(() => document.fonts.ready);
  const gallery = await page.evaluate(() => ({
    cards: document.querySelectorAll('.review-card').length,
    imagesLoaded: [...document.images].every(
      (image) => image.complete && image.naturalWidth > 0,
    ),
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    links: [...document.querySelectorAll('a')].map((link) => link.href),
  }));
  const missingLinks = [];
  for (const link of gallery.links) {
    try {
      await fs.access(fileURLToPath(new URL(link)));
    } catch {
      missingLinks.push(link);
    }
  }
  const galleryPassed =
    gallery.cards === 8 &&
    gallery.imagesLoaded &&
    !gallery.horizontalOverflow &&
    missingLinks.length === 0;
  const report = {
    scope:
      'Independent static design artifacts only; no application functional regression was performed.',
    browserVersion: browser.version(),
    screenshotCount: screenshots.length,
    layoutChecks: layouts.length,
    contrastChecks: contrasts.length,
    passed:
      failures.length === 0 &&
      layouts.every((layout) => layout.passed) &&
      contrasts.every((contrast) => contrast.passed) &&
      composerFocused &&
      touchTargetsPassed &&
      galleryPassed,
    screenshots,
    layouts,
    contrasts,
    composerFocus: { screen: focus.title, passed: composerFocused },
    mobileActions: { targets: mobileActions, passed: touchTargetsPassed },
    gallery: {
      cards: gallery.cards,
      imagesLoaded: gallery.imagesLoaded,
      horizontalOverflow: gallery.horizontalOverflow,
      missingLinks,
      passed: galleryPassed,
    },
    failures,
  };
  await fs.writeFile(
    path.join(directory, 'verification.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(
    JSON.stringify(
      {
        screenshots: report.screenshotCount,
        layoutChecks: report.layoutChecks,
        contrastChecks: report.contrastChecks,
        passed: report.passed,
        failures,
        failedLayouts: layouts.filter((layout) => !layout.passed),
        failedContrasts: contrasts.filter((contrast) => !contrast.passed),
      },
      null,
      2,
    ),
  );
  if (!report.passed) process.exitCode = 1;
} finally {
  await browser.close();
}
