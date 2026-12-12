// Dynamic imports for the student pages, shared by the lazy routes and the early preload in main.tsx.
export const loadPlay = () => import('./Play');
export const loadReport = () => import('./Report');

/** Begin loading the student pages' code before React renders, when the URL opens one of them directly. */
export function preloadFor(path: string) {
  if (path.startsWith('/play/') || path.startsWith('/review/')) void loadPlay();
  else if (path.startsWith('/report/')) void loadReport();
}
