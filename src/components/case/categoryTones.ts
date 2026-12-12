import type { CategoryId } from '../../domain/case';

export const TONE_TEXT: Record<CategoryId, string> = {
  Verified: 'text-verified',
  Contradicted: 'text-contradicted',
  Unsupported: 'text-unsupported',
  Misleading: 'text-misleading',
  Contested: 'text-contested',
};

export const TONE_SELECTED: Record<CategoryId, string> = {
  Verified: 'border-verified bg-verified/10',
  Contradicted: 'border-contradicted bg-contradicted/10',
  Unsupported: 'border-unsupported bg-unsupported/10',
  Misleading: 'border-misleading bg-misleading/10',
  Contested: 'border-contested bg-contested/10',
};
