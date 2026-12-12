import { lazy } from 'react';
import { loadPlay, loadReport } from './loaders';

// Everything past the landing page loads on demand, so the first page stays small.
export const Play = lazy(loadPlay);
export const Review = lazy(() => loadPlay().then((m) => ({ default: m.Review })));
export const Report = lazy(loadReport);
export const About = lazy(() => import('./About'));
export const TeachingNote = lazy(() => import('./TeachingNote'));
export const AiTransparency = lazy(() => import('./AiTransparency'));
export const ConceptNote = lazy(() => import('./ConceptNote'));
export const Judges = lazy(() => import('./Judges'));
export const Studio = lazy(() => import('./Studio'));
export const StudioCase = lazy(() => import('./StudioCase'));
export const Dashboard = lazy(() => import('./Dashboard'));
export const Lab = lazy(() => import('./Lab'));
