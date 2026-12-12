import { Suspense, type ReactNode } from 'react';
import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import Home from './routes/Home';
import NotFound from './routes/NotFound';

import {
  About,
  AiTransparency,
  ConceptNote,
  Dashboard,
  Judges,
  Play,
  Report,
  Review,
  Studio,
  StudioCase,
  TeachingNote,
} from './routes/lazy';

const page = (el: ReactNode) => (
  <Suspense
    fallback={
      // Full height, so the footer does not jump up and back down while a page loads (layout shift).
      <p className="container-content min-h-[100svh] py-16 text-sm text-ink-soft">Loading…</p>
    }
  >
    {el}
  </Suspense>
);

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Home /> },
      { path: 'play/:caseId', element: page(<Play />) },
      { path: 'review/:attemptId', element: page(<Review />) },
      { path: 'report/:attemptId', element: page(<Report />) },
      { path: 'about', element: page(<About />) },
      { path: 'teaching-note', element: page(<TeachingNote />) },
      { path: 'ai-transparency', element: page(<AiTransparency />) },
      { path: 'concept-note', element: page(<ConceptNote />) },
      { path: 'judges', element: page(<Judges />) },
      { path: 'studio', element: page(<Studio />) },
      { path: 'studio/:caseId', element: page(<StudioCase />) },
      { path: 'dashboard/:caseId', element: page(<Dashboard />) },
      { path: '*', element: <NotFound /> },
    ],
  },
];

// The single-file build is opened from disk (file://), where only hash routing works.
export const router = __SINGLE_FILE__ ? createHashRouter(routes) : createBrowserRouter(routes);
