import { lazy, Suspense } from 'react';
import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import Home from './routes/Home';
import NotFound from './routes/NotFound';

// Unfinished routes exist only in development and `features` builds; the production bundle does not contain them.
const Play = __FEATURES_PREVIEW__ ? lazy(() => import('./routes/Play')) : null;
const preview: RouteObject[] =
  __FEATURES_PREVIEW__ && Play
    ? [
        {
          path: 'play/:caseId',
          element: (
            <Suspense fallback={<p className="container-content py-16">Loading the case…</p>}>
              <Play />
            </Suspense>
          ),
        },
      ]
    : [];

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [{ index: true, element: <Home /> }, ...preview, { path: '*', element: <NotFound /> }],
  },
];

// The single-file build is opened from disk (file://), where only hash routing works.
export const router = __SINGLE_FILE__ ? createHashRouter(routes) : createBrowserRouter(routes);
