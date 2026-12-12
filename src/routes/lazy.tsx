import { lazy } from 'react';

// Everything past the landing page loads on demand, so the first page stays small.
export const Play = lazy(() => import('./Play'));
export const Review = lazy(() => import('./Play').then((m) => ({ default: m.Review })));
export const Report = lazy(() => import('./Report'));
