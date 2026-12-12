import { CircleCheck, CircleX, CircleHelp, Split, Scale } from 'lucide-react';
import type { CategoryId } from '../../domain/case';

const ICONS = {
  Verified: CircleCheck,
  Contradicted: CircleX,
  Unsupported: CircleHelp,
  Misleading: Split,
  Contested: Scale,
};

export function CategoryIcon({ id, className = 'size-4' }: { id: CategoryId; className?: string }) {
  const Icon = ICONS[id];
  return <Icon aria-hidden="true" className={className} />;
}
