import fs from 'node:fs';
import path from 'node:path';

/** Expose application code while keeping the backend cwd and data isolated. */
export function ensureIsolatedRunner(root, runtime) {
  const project = fs.realpathSync(root);
  const isolated = fs.realpathSync(runtime);
  if (!isolated.startsWith(path.join(project, 'data') + path.sep)) {
    throw new Error('Preview runtime must remain inside the project data area');
  }
  const source = fs.realpathSync(path.join(project, 'container'));
  const target = path.join(isolated, 'container');
  let existing = false;
  try {
    fs.lstatSync(target);
    existing = true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (existing) {
    if (fs.realpathSync(target) !== source) {
      throw new Error(
        'Preview container path points to a different directory; refusing to replace it',
      );
    }
  } else {
    fs.symlinkSync(
      source,
      target,
      process.platform === 'win32' ? 'junction' : 'dir',
    );
  }
  return path.join(target, 'agent-runner');
}
