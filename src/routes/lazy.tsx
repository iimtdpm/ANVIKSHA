import { lazy } from 'react';

// Everything past the landing page loads on demand, so the first page stays small.
export const Play = lazy(() => import('./Play'));
export const Review = lazy(() => import('./Play').then((m) => ({ default: m.Review })));
export const Report = lazy(() => import('./Report'));
export const About = lazy(() => import('./About'));
export const TeachingNote = lazy(() => import('./TeachingNote'));
export const AiTransparency = lazy(() => import('./AiTransparency'));
export const ConceptNote = lazy(() => import('./ConceptNote'));
export const Judges = lazy(() => import('./Judges'));
