import type { AssistedStatus } from '../../engine/kasauti-scoring';

export const STATUS_TEXT: Record<AssistedStatus, string> = {
  illustrative: 'illustrative',
  provisional: 'provisional until faculty confirm',
  confirmed: 'confirmed by faculty',
};
