// The backend derives DATA_DIR from cwd. Use an ignored test-only cwd and
// a clean child environment so production credentials are never inherited.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureIsolatedRunner } from './runtime-resources.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../../../..');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
fs.mkdirSync(runtime, { recursive: true });
ensureIsolatedRunner(root, runtime);
const env = {};
for (const [key, value] of Object.entries(process.env)) {
  if (
    /^(path|systemroot|windir|comspec|pathext|temp|tmp|number_of_processors|processor_architecture)$/i.test(
      key,
    )
  )
    env[key] = value;
}
Object.assign(env, {
  WEB_PORT: '3107',
  TZ: 'Asia/Shanghai',
  PLUGIN_AUTO_SCAN: 'false',
  EXTERNAL_CLAUDE_DIR: path.join(runtime, 'external-claude'),
});
const child = spawn(process.execPath, [path.join(root, 'dist/index.js')], {
  cwd: runtime,
  env,
  stdio: 'inherit',
  windowsHide: true,
});
fs.writeFileSync(
  path.join(runtime, 'backend-process.json'),
  JSON.stringify({ pid: child.pid, cwd: runtime, port: 3107 }),
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => child.kill(signal));
child.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on('exit', (code) => process.exit(code ?? 0));
