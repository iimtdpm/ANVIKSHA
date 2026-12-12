import { useStudio } from '../../state/studio';
import type { Case } from '../../domain/case';
import { getBundledCase } from './index';

/** The bundled sample case, or a Studio case that has been published. Drafts are never playable. */
export function usePlayableCase(id: string | undefined): Case | undefined {
  const custom = useStudio((s) => (id ? s.cases[id] : undefined));
  const bundled = getBundledCase(id);
  if (bundled) return bundled;
  return custom?.status === 'published' ? custom : undefined;
}

/** Any case the faculty can see (bundled or Studio, any status). */
export function useAnyCase(id: string | undefined): Case | undefined {
  const custom = useStudio((s) => (id ? s.cases[id] : undefined));
  return getBundledCase(id) ?? custom;
}
