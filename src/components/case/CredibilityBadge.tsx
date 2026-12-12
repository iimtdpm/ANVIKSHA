import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { Badge } from '../ui/Badge';

export function CredibilityBadge({
  level,
  compact = false,
}: {
  level: 'strong' | 'weak';
  compact?: boolean;
}) {
  const Icon = level === 'strong' ? ShieldCheck : ShieldAlert;
  return (
    <Badge tone={level}>
      <Icon aria-hidden="true" className="size-3.5" />
      {level === 'strong' ? 'Strong' : 'Weak'}
      {!compact && <span className="sr-only"> source</span>}
    </Badge>
  );
}
