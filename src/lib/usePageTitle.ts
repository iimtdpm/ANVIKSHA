import { useEffect } from 'react';

/** Sets the document title for a route, so screen-reader users and browser history can tell pages apart. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · ANVIKSHA` : 'ANVIKSHA · The Managerial Judgement Lab for the AI Age';
  }, [title]);
}
