// After a redeploy, a tab opened earlier asks for route chunks that no longer exist, and the import fails.
// Reloading fetches the new build. The guard stops a reload loop when a chunk is missing for another reason.
const KEY = 'anviksha:v1:chunk-reload-at';
const WINDOW_MS = 30_000;

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /dynamically imported module|Importing a module script failed|Failed to load module script/i.test(
    message,
  );
}

/** Reloads the page unless it was already reloaded for this reason in the last 30 seconds. */
export function reloadOnce(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < WINDOW_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // Storage blocked: without the guard a reload could loop, so do not reload.
  }
  window.location.reload();
  return true;
}
