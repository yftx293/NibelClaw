import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const baseline = '33b74f8';
const cases = [
  ['', 'nibelclaw'],
  ['web', 'nibelclaw-web'],
  ['container/agent-runner', 'nibelclaw-agent-runner'],
  ['electron', 'nibelclaw-desktop'],
];
const report = {
  baseline,
  packages: [],
  compatibility: [],
  checkedAt: new Date().toISOString(),
};
for (const [directory, name] of cases) {
  const file = path.posix.join(directory, 'package.json');
  const actual = JSON.parse(fs.readFileSync(file, 'utf8'));
  const previous = JSON.parse(
    execFileSync('git', ['show', `${baseline}:${file}`], { encoding: 'utf8' }),
  );
  assert.equal(actual.name, name);
  for (const field of ['version', 'dependencies', 'devDependencies', 'scripts'])
    assert.deepEqual(actual[field], previous[field]);
  const lock = path.posix.join(directory, 'package-lock.json');
  if (fs.existsSync(lock)) {
    const now = JSON.parse(fs.readFileSync(lock, 'utf8'));
    const old = JSON.parse(
      execFileSync('git', ['show', `${baseline}:${lock}`], {
        encoding: 'utf8',
      }),
    );
    old.name = name;
    if (old.packages?.['']) old.packages[''].name = name;
    assert.deepEqual(now, old);
  }
  report.packages.push({
    file,
    name,
    version: actual.version,
    dependencyGraph: 'unchanged',
  });
}
for (const [file, value] of [
  ['src/product-brand.ts', "legacyName: 'Miniclaw'"],
  ['electron/electron-builder.yml', 'appId: cc.miniclaw.desktop'],
  ['.github/workflows/docker-publish.yml', 'ghcr.io/yftx293/miniclaw-agent'],
  ['electron/src/preload/index.ts', "'miniclawDesktop'"],
  ['web/src/features/appearance/preferences.ts', 'miniclaw-color-scheme'],
  ['LICENSE', '2025-2026 Miniclaw contributors'],
]) {
  assert.ok(fs.readFileSync(file, 'utf8').includes(value), file);
  report.compatibility.push({ file, preserved: value });
}
const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
assert.equal(
  tracked.some((file) => file.startsWith('data/') || file.endsWith('.key')),
  false,
);
fs.writeFileSync(
  'docs/design/yanling-protocol/delivery/identity-audit.json',
  JSON.stringify(report, null, 2) + '\n',
);
console.log(JSON.stringify(report));
