import { useEffect } from 'react';
import { Link, useRouteError } from 'react-router';
import { Wordmark } from '../brand/Wordmark';
import { Button } from '../ui/Button';
import { usePageTitle } from '../../lib/usePageTitle';
import { isChunkLoadError, reloadOnce } from '../../lib/reloadOnce';

/**
 * Shown instead of the router's default developer screen when a page fails to load or render. The common case
 * is a tab opened before a redeploy: its page chunks are gone, so it reloads once to fetch the new build.
 */
export function RouteError() {
  const error = useRouteError();
  const stale = isChunkLoadError(error);
  usePageTitle(stale ? 'Updated' : 'Something went wrong');
  useEffect(() => {
    if (stale) reloadOnce();
  }, [stale]);
  return (
    <main id="main" className="container-content space-y-6 py-16">
      <Link to="/" className="inline-block rounded-md no-underline">
        <Wordmark />
      </Link>
      <h1 className="text-3xl">{stale ? 'ANVIKSHA has been updated' : 'Something went wrong'}</h1>
      <p className="max-w-prose text-ink-soft">
        {stale
          ? 'This tab was opened before the latest version was published, so this page could not load. Reload to continue.'
          : 'This page could not be shown. Reload it, or go back to the start.'}{' '}
        Attempts and cases saved in this browser are kept.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => window.location.reload()}>Reload</Button>
        <Link to="/" className="text-sm">
          Go to the start
        </Link>
      </div>
    </main>
  );
}
