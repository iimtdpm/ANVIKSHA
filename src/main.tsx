import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './router';
import { preloadFor } from './routes/loaders';
import './styles/index.css';

// Start fetching the code for the page being opened now, in parallel with React starting up.
if (!__SINGLE_FILE__) preloadFor(window.location.pathname);

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root is missing from index.html');

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
