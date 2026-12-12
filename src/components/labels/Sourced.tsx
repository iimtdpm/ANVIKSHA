import type { ReactNode } from 'react';
import { allVerified, type SourceId } from '../../content/sources';

/**
 * Renders its children only when every cited source has been verified against its content (brief §4). An
 * unverified claim is not shown at all, rather than shown with a warning.
 */
export function Sourced({ ids, children }: { ids: SourceId[]; children: ReactNode }) {
  return allVerified(ids) ? <>{children}</> : null;
}
