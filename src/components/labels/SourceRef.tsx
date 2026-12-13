import { getSource, type SourceId } from '../../content/sources';

// A citation chip that opens the source in a new tab (brief §10).
export function SourceRef({ id }: { id: SourceId }) {
  const s = getSource(id);
  if (!s.contentVerified) return null;
  return (
    <a
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
      title={s.citation}
      className="inline-flex items-center rounded border border-rule bg-parchment px-1.5 py-0.5 align-baseline font-mono text-[0.8125rem] font-medium text-ink no-underline hover:border-gold-deep"
    >
      {s.id}
      <span className="sr-only">: {s.citation} (opens in a new tab)</span>
    </a>
  );
}
