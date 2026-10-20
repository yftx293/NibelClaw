const selected = new URL(
  process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5173',
);
if (
  selected.protocol !== 'http:' ||
  !['127.0.0.1', 'localhost'].includes(selected.hostname) ||
  !selected.port ||
  selected.username ||
  selected.password ||
  selected.pathname !== '/' ||
  selected.search ||
  selected.hash
) {
  throw new Error(
    'PLAYWRIGHT_BASE_URL must be a root loopback HTTP origin with a port',
  );
}
export const testOrigin = selected.origin;
export const testPort = Number(selected.port);
