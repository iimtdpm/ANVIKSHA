import { Suspense, type ReactNode } from 'react';
import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import { Loading } from './components/layout/Loading';
import { RouteError } from './components/layout/RouteError';
import Home from './routes/Home';
import NotFound from './routes/NotFound';

import {
  About,
  AiTransparency,
  ConceptNote,
  Dashboard,
  Judges,
  Lab,
  Play,
  Report,
  Review,
  Studio,
  StudioCase,
  TeachingNote,
} from './routes/lazy';

const page = (el: ReactNode) => <Suspense fallback={<Loading />}>{el}</Suspense>;

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: 'lab', element: page(<Lab />) },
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
