import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { afterEach, expect, test } from 'vitest';
import { ensureIsolatedRunner } from '../docs/design/yanling-protocol/baseline/runtime-resources.mjs';

const fixtures: string[] = [];
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'yanling-runtime-'));
  fixtures.push(root);
  const runtime = path.join(root, 'data', 'preview');
  fs.mkdirSync(runtime, { recursive: true });
  const runner = path.join(root, 'container', 'agent-runner');
  for (const file of [
    'node_modules/@earendil-works/pi-coding-agent/package.json',
    'node_modules/@tintinweb/pi-subagents/package.json',
    'dist/pi-index.js',
  ]) {
    const target = path.join(runner, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, '{}');
  }
  return { root, runtime, runner };
}
afterEach(() => {
  for (const root of fixtures.splice(0)) {
    if (
      !path
        .resolve(root)
        .startsWith(path.join(path.resolve(os.tmpdir()), 'yanling-runtime-'))
    )
      throw new Error('Unsafe fixture cleanup');
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('isolated cwd sees the installed and compiled Runner without moving its data', () => {
  const { root, runtime, runner } = fixture();
  const data = path.join(runtime, 'data');
  fs.mkdirSync(data);
  fs.writeFileSync(path.join(data, 'keep.txt'), 'isolated data');
  expect(
    fs.existsSync(
      path.join(runtime, 'container/agent-runner/dist/pi-index.js'),
    ),
  ).toBe(false);
  ensureIsolatedRunner(root, runtime);
  const resolved = path.join(runtime, 'container/agent-runner');
  expect(fs.realpathSync(resolved)).toBe(fs.realpathSync(runner));
  expect(
    fs.existsSync(
      path.join(resolved, 'node_modules/@tintinweb/pi-subagents/package.json'),
    ),
  ).toBe(true);
  expect(fs.readFileSync(path.join(data, 'keep.txt'), 'utf8')).toBe(
    'isolated data',
  );
  expect(() => ensureIsolatedRunner(root, runtime)).not.toThrow();
});

test('an existing different container directory is not overwritten', () => {
  const { root, runtime } = fixture();
  const existing = path.join(runtime, 'container');
  fs.mkdirSync(existing);
  fs.writeFileSync(path.join(existing, 'keep.txt'), 'keep');
  expect(() => ensureIsolatedRunner(root, runtime)).toThrow('different');
  expect(fs.readFileSync(path.join(existing, 'keep.txt'), 'utf8')).toBe('keep');
});

test('a directory outside the project data area is rejected', () => {
  const { root } = fixture();
  expect(() => ensureIsolatedRunner(root, root)).toThrow('data');
});
