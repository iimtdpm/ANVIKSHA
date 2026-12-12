import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, X } from 'lucide-react';
import type { Case } from '../../domain/case';
import type { ClassClaimRow } from '../../engine/kasauti-scoring';
import { SIMULATED_LABEL, pct } from '../../domain/dashboard';
import { Markdown } from '../ui/Markdown';
import { CategoryIcon } from '../case/CategoryIcon';
import { OUTCOMES, possible } from './scale';

/**
 * Debrief mode (brief §7.5): one claim at a time, full screen, large type for a projector. The key and the
 * faculty explanation stay hidden until the teacher reveals them, so the class can argue first.
 */
export function Debrief({
  kase,
  rows,
  claimId,
  simulated,
  onMove,
  onClose,
}: {
  kase: Case;
  rows: ClassClaimRow[];
  claimId: string;
  simulated: boolean;
  onMove: (claimId: string) => void;
  onClose: () => void;
}) {
  const i = Math.max(
    0,
    kase.claims.findIndex((c) => c.id === claimId),
  );
  const claim = kase.claims[i]!;
  const row = rows.find((r) => r.id === claim.id);
  // The key hides again whenever the claim changes: remember which claim it was revealed for.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = revealedFor === claim.id;
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const prev = kase.claims[i - 1];
  const next = kase.claims[i + 1];

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowRight' && next && tag !== 'INPUT') onMove(next.id);
    else if (e.key === 'ArrowLeft' && prev && tag !== 'INPUT') onMove(prev.id);
    else if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      const f = dialog.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex="0"]',
      );
      if (!f?.length) return;
      const first = f[0]!;
      const last = f[f.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="debrief-title"
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper text-ink"
    >
      {simulated && (
        <p className="sticky top-0 z-10 border-b border-[#e2c068] bg-simulated-bg px-6 py-2 text-center text-base font-semibold text-simulated">
          {SIMULATED_LABEL}
        </p>
      )}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base font-semibold text-muted">
            Debrief · claim {i + 1} of {kase.claims.length}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => prev && onMove(prev.id)}
              disabled={!prev}
              className="btn-link whitespace-nowrap disabled:opacity-40"
            >
              <ChevronLeft aria-hidden="true" className="size-5" /> Previous
            </button>
            <button
              type="button"
              onClick={() => next && onMove(next.id)}
              disabled={!next}
              className="btn-link whitespace-nowrap disabled:opacity-40"
            >
              Next <ChevronRight aria-hidden="true" className="size-5" />
            </button>
            <button ref={closeBtn} type="button" onClick={onClose} className="btn-link whitespace-nowrap">
              <X aria-hidden="true" className="size-5" /> Close debrief
            </button>
          </div>
        </div>

        <h2 id="debrief-title" className="mt-8 font-display text-2xl leading-snug md:text-4xl">
          <span className="text-gold-deep">{claim.id}.</span> {claim.text}
        </h2>

        {claim.debrief_prompt && (
          <p className="mt-6 max-w-4xl border-l-4 border-gold pl-4 text-lg md:text-xl">
            {claim.debrief_prompt}
          </p>
        )}

        {row && (
          <section aria-label="How the class labelled this claim" className="mt-10">
            <h3 className="text-lg">How the class labelled it (n = {row.n})</h3>
            <ul className="mt-4 space-y-3">
              {OUTCOMES.filter((o) => possible(row.key, o.key)).map((o) => (
                <li
                  key={o.key}
                  className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-lg md:grid-cols-[9rem_minmax(0,1fr)_4.5rem] md:gap-4"
                >
                  <span>{o.label}</span>
                  <span className="h-8 border-l-2 border-ink/60" aria-hidden="true">
                    <span
                      className="block h-full rounded-r bg-ink"
                      style={{ width: `${pct(row.rates[o.key])}%`, minWidth: row[o.key] ? 4 : 0 }}
                    />
                  </span>
                  <span className="text-right font-semibold tabular-nums">{pct(row.rates[o.key])}%</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10">
          <button
            type="button"
            onClick={() => setRevealedFor(revealed ? null : claim.id)}
            className="btn-link text-lg"
          >
            {revealed ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
            {revealed ? 'Hide the key' : 'Reveal the key'}
          </button>
          {revealed && (
            <section
              aria-label="Answer key"
              className="reveal mt-6 rounded-xl border border-rule bg-parchment p-6"
            >
              <p className="flex items-center gap-2 text-xl font-semibold">
                <CategoryIcon id={claim.key} className="size-6" /> Key: {claim.key}
              </p>
              <div className="mt-4 max-w-4xl">
                <Markdown className="text-xl leading-relaxed">{claim.explanation}</Markdown>
                {claim.decisive_detail && (
                  <p className="mt-4 text-lg">
                    <strong>Decisive evidence:</strong> {claim.decisive_detail}
                  </p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
