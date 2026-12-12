import { shownEvidence } from '../../content/evidence';
import { SourceRef } from '../labels/SourceRef';

export function EvidenceCards() {
  const cards = shownEvidence();
  return (
    <section aria-labelledby="evidence-heading" id="evidence" className="border-t border-rule bg-paper">
      <div className="container-content py-16">
        <h2 id="evidence-heading" className="text-xl md:text-2xl">
          The problem: what studies find about relying on AI
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {cards.map((c) => (
            <li key={c.sourceId} className="card flex flex-col p-6">
              <p className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-semibold leading-none text-ink">{c.figure}</span>
                <span className="text-sm text-ink-soft">{c.figureLabel}</span>
              </p>
              <p className="mt-4 text-base text-ink">{c.finding}</p>
              <p className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-xs text-muted">
                <span>{c.study}</span>
                <SourceRef id={c.sourceId} />
              </p>
              <p className="mt-1 text-xs text-muted">{c.caveat}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
