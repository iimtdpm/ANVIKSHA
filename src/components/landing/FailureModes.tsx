import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { SourceRef } from '../labels/SourceRef';
import { Sourced } from '../labels/Sourced';

type Cell = { id: string; title: string; good: boolean; row: string; col: string; text: string };

// Dossier §3.1: judgement has two failure modes, not one.
const CELLS: Cell[] = [
  {
    id: 'accept-sound',
    title: 'Justified acceptance',
    good: true,
    row: 'The student accepts it',
    col: 'The AI claim is sound',
    text: 'The AI is right and the student trusts it, with the evidence that confirms it. ANVIKSHA rewards this as fully as catching an error.',
  },
  {
    id: 'accept-flawed',
    title: 'Over-trust',
    good: false,
    row: 'The student accepts it',
    col: 'The AI claim is flawed',
    text: 'The AI is wrong and the student accepts it. The report counts it as over-trust: flawed claims accepted, out of the flawed claims in the memo.',
  },
  {
    id: 'reject-sound',
    title: 'Under-trust',
    good: false,
    row: 'The student rejects or doubts it',
    col: 'The AI claim is sound',
    text: 'The AI is right and the student rejects or doubts it. The report counts it as under-trust: sound claims rejected, out of the sound claims. It costs as much as over-trust.',
  },
  {
    id: 'reject-flawed',
    title: 'Justified rejection',
    good: true,
    row: 'The student rejects or doubts it',
    col: 'The AI claim is flawed',
    text: 'The AI is wrong and the student rejects it, citing the evidence that disproves it or naming what the evidence cannot settle.',
  },
];

export function FailureModes() {
  const [active, setActive] = useState<string>('accept-flawed');
  const shown = CELLS.find((c) => c.id === active)!;
  return (
    <section aria-labelledby="failure-heading" id="failure-modes" className="border-t border-rule">
      <div className="container-content grid gap-10 py-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 id="failure-heading" className="text-xl md:text-2xl">
            Judgement has two failure modes, not one
          </h2>
          <p className="mt-3 max-w-prose text-ink-soft">
            An exercise that rewards only catching errors measures one column of this table. ANVIKSHA measures
            all four cells: a student who rejects everything catches every error and still fails.
          </p>
          <div
            className="mt-6 grid grid-cols-[auto_1fr_1fr] gap-2 text-sm"
            role="group"
            aria-label="The two failure modes"
          >
            <span />
            <span className="px-2 text-xs font-semibold text-muted">The AI claim is sound</span>
            <span className="px-2 text-xs font-semibold text-muted">The AI claim is flawed</span>
            {[0, 1].map((r) => (
              <div key={r} className="contents">
                <span className="flex max-w-[7.5rem] items-center pr-2 text-xs font-semibold text-muted">
                  {r === 0 ? 'The student accepts it' : 'The student rejects or doubts it'}
                </span>
                {CELLS.slice(r * 2, r * 2 + 2).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active === c.id}
                    aria-describedby="failure-detail"
                    onMouseEnter={() => setActive(c.id)}
                    onFocus={() => setActive(c.id)}
                    onClick={() => setActive(c.id)}
                    className={`flex min-h-20 flex-col items-start justify-center gap-1 rounded-xl border-2 p-3 text-left transition-colors ${
                      active === c.id
                        ? 'border-ink bg-paper shadow-[var(--shadow-card)]'
                        : 'border-rule bg-paper/60 hover:border-ink/40'
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1.5 font-semibold ${c.good ? 'text-verified-ink' : 'text-contradicted'}`}
                    >
                      {c.good ? (
                        <Check aria-hidden="true" className="size-4" />
                      ) : (
                        <X aria-hidden="true" className="size-4" />
                      )}
                      {c.title}
                    </span>
                    <span className="text-xs text-ink-soft">{c.good ? 'Correct' : 'Error'}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center gap-6">
          <FailureIllustration active={shown.id} />
          <div id="failure-detail" aria-live="polite" className="card p-5">
            <p className="text-xs font-semibold text-muted">
              {shown.col} · {shown.row.toLowerCase()}
            </p>
            <p className="font-display mt-1 text-lg">{shown.title}</p>
            <p className="mt-2 text-sm">{shown.text}</p>
            {shown.id === 'reject-sound' && (
              <Sourced ids={['S4']}>
                <p className="mt-3 text-xs text-ink-soft">
                  In one small study, students who read a short AI-literacy text rejected correct suggestions
                  more often than a control group (36.8% against 19.1% of trials). <SourceRef id="S4" />
                </p>
              </Sourced>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// Original line illustration: a touchstone with a gold streak; a mark lands on the streak (justified) or beside it.
function FailureIllustration({ active }: { active: string }) {
  const off = active === 'accept-flawed' ? -46 : active === 'reject-sound' ? 46 : 0;
  return (
    <svg viewBox="0 0 320 120" className="mx-auto w-full max-w-[360px]" aria-hidden="true">
      <rect x="20" y="40" width="280" height="56" rx="14" fill="#2a2a2e" />
      <path
        d="M40 68 C 110 60, 210 76, 280 66"
        stroke="#c9a227"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <g style={{ transform: `translateX(${off}px)`, transition: 'transform 300ms ease' }}>
        <path d="M160 6 L160 30" stroke="#1b1f3b" strokeWidth="2" strokeLinecap="round" />
        <path
          d="M152 22 L160 32 L168 22"
          stroke="#1b1f3b"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle
          cx="160"
          cy="68"
          r="9"
          fill="none"
          stroke={off === 0 ? '#c9a227' : '#f7f3ea'}
          strokeWidth="2.5"
        />
      </g>
      <text x="40" y="114" className="fill-muted text-[11px]">
        over-trust
      </text>
      <text x="280" y="114" textAnchor="end" className="fill-muted text-[11px]">
        under-trust
      </text>
    </svg>
  );
}
