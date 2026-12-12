import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import Home from './routes/Home';
import NotFound from './routes/NotFound';

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Home /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

// The single-file build is opened from disk (file://), where only hash routing works.
export const router = __SINGLE_FILE__ ? createHashRouter(routes) : createBrowserRouter(routes);
