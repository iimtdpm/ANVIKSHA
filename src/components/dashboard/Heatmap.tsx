import { useRef, useState, type PointerEvent } from 'react';
import { MessageSquareText } from 'lucide-react';
import type { ClassClaimRow } from '../../engine/kasauti-scoring';
import { pct } from '../../domain/dashboard';
import { CategoryIcon } from '../case/CategoryIcon';
import { OUTCOMES, cellColour, possible } from './scale';

type Tip = { x: number; y: number; title: string; body: string } | null;

export function Heatmap({
  rows,
  discussFirst,
  onOpen,
}: {
  rows: ClassClaimRow[];
  discussFirst: string[];
  onOpen: (claimId: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>(null);
  const show = (e: PointerEvent<HTMLElement>, title: string, body: string) => {
    const host = box.current?.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    if (host) setTip({ x: r.left - host.left + r.width / 2, y: r.top - host.top, title, body });
  };

  return (
    <figure className="m-0">
      <div ref={box} className="relative">
        <div
          role="region"
          aria-label="Per-claim outcomes"
          tabIndex={0}
          className="relative overflow-x-auto rounded-xl border border-rule bg-paper"
        >
          <table className="w-full min-w-[40rem] border-separate border-spacing-0.5 text-sm">
            <caption className="sr-only">
              Share of students with each outcome, per claim. Dashes mark outcomes the key makes impossible.
            </caption>
            <thead>
              <tr>
                <th scope="col" className="px-3 py-2 text-left text-xs font-semibold">
                  Claim
                </th>
                <th scope="col" className="px-3 py-2 text-left text-xs font-semibold">
                  Key
                </th>
                {OUTCOMES.map((o) => (
                  <th key={o.key} scope="col" className="px-3 py-2 text-center text-xs font-semibold">
                    {o.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const first = discussFirst.includes(r.id);
                return (
                  <tr key={r.id}>
                    <th scope="row" className="px-3 py-1 text-left font-semibold">
                      <button
                        type="button"
                        onClick={() => onOpen(r.id)}
                        className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
                      >
                        {r.id}
                        <span className="sr-only">: open in Debrief mode</span>
                      </button>
                      {first && (
                        <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-gold-deep/40 bg-gold-pale px-2 py-0.5 text-xs font-medium text-ink">
                          <MessageSquareText aria-hidden="true" className="size-3.5" /> Discuss first
                        </span>
                      )}
                    </th>
                    <td className="px-3 py-1">
                      <span className="inline-flex items-center gap-1.5">
                        <CategoryIcon id={r.key} /> {r.key}
                      </span>
                    </td>
                    {OUTCOMES.map((o) => {
                      if (!possible(r.key, o.key))
                        return (
                          <td key={o.key} className="px-3 py-2 text-center text-muted">
                            <span aria-hidden="true">–</span>
                            <span className="sr-only">not possible for this key</span>
                          </td>
                        );
                      const rate = r.rates[o.key];
                      const count = r[o.key];
                      return (
                        <td
                          key={o.key}
                          style={cellColour(rate)}
                          className="rounded px-3 py-2 text-center font-semibold tabular-nums"
                          onPointerEnter={(e) =>
                            show(e, `${r.id} · ${o.label}`, `${count} of ${r.n} students (${pct(rate)}%)`)
                          }
                          onPointerLeave={() => setTip(null)}
                        >
                          {pct(rate)}%
                          <span className="sr-only">
                            {' '}
                            ({count} of {r.n})
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {tip && (
          <div
            role="presentation"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-ink px-2.5 py-1.5 text-xs text-parchment shadow-lg"
            style={{ left: tip.x, top: tip.y - 6 }}
          >
            <span className="block font-semibold">{tip.title}</span>
            <span className="block tabular-nums text-parchment/80">{tip.body}</span>
          </div>
        )}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
        <span>Share of students:</span>
        <span className="inline-flex items-center gap-2">
          0%
          <span
            aria-hidden="true"
            className="inline-block h-3 w-32 rounded border border-rule"
            style={{
              background: `linear-gradient(to right, ${cellColour(0).background}, ${cellColour(1).background})`,
            }}
          />
          100%
        </span>
        <span>A dash means the key rules that outcome out.</span>
      </figcaption>
    </figure>
  );
}
