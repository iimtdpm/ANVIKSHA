import { TableView } from './TableView';
import { useChartTip } from './useChartTip';

type Band = { id: string; label: string; n: number; correct: number };
const RANGE: Record<string, [number, number]> = {
  '90-100': [0.9, 1],
  '70-89': [0.7, 0.9],
  '50-69': [0.5, 0.7],
  '20-49': [0.2, 0.5],
};
const pct = (x: number) => `${x * 100}%`;

/**
 * Accuracy by confidence band (brief §7.3). Each bar is the share of claims in that band whose label matched the
 * key exactly. The shaded zone is the band's own confidence range: a calibrated judge's bar ends inside it.
 * Built in HTML rather than a scaled SVG, so its text stays at reading size from 390 px to 1440 px.
 */
export function BandChart({ bands }: { bands: Band[] }) {
  const { box, bind, layer } = useChartTip();
  return (
    <figure className="m-0">
      <div ref={box} className="relative" role="group" aria-label="Accuracy by confidence band">
        <div className="space-y-2">
          {bands.map((b) => {
            const [lo, hi] = RANGE[b.id] ?? [0, 0];
            const acc = b.n ? b.correct / b.n : 0;
            return (
              <div key={b.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_3rem] items-center gap-3">
                <div className="text-right text-xs leading-tight">
                  <span className="block font-medium">{b.label}</span>
                  <span className="block text-muted tabular-nums">n = {b.n}</span>
                </div>
                <div className="relative h-8 border-l border-ink/60">
                  {[0.25, 0.5, 0.75, 1].map((t) => (
                    <span
                      key={t}
                      aria-hidden="true"
                      className="absolute inset-y-0 w-px bg-rule"
                      style={{ left: pct(t) }}
                    />
                  ))}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 bg-gold/20"
                    style={{ left: pct(lo), width: pct(hi - lo) }}
                  />
                  {b.n > 0 ? (
                    <span
                      {...bind(
                        `${b.correct} of ${b.n} correct (${Math.round(acc * 100)}%)`,
                        `Claims at ${b.label} confidence`,
                      )}
                      className="absolute inset-y-1.5 left-0 block min-w-0.5 rounded-r bg-ink"
                      style={{ width: acc > 0 ? pct(acc) : '2px' }}
                    />
                  ) : (
                    <span className="absolute inset-y-0 left-2 flex items-center text-xs text-muted">
                      no claims
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold tabular-nums">
                  {b.n ? `${Math.round(acc * 100)}%` : '—'}
                </span>
              </div>
            );
          })}
          <div aria-hidden="true" className="grid grid-cols-[5.5rem_minmax(0,1fr)_3rem] gap-3">
            <span />
            <div className="relative h-4 text-[0.75rem] text-muted tabular-nums">
              {[0, 0.5, 1].map((t) => (
                <span
                  key={t}
                  className={`absolute ${t === 0 ? '' : t === 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
                  style={{ left: pct(t) }}
                >
                  {t * 100}%
                </span>
              ))}
            </div>
          </div>
        </div>
        {layer}
      </div>
      <figcaption className="mt-2 text-xs text-ink-soft">
        Bar: share of claims in the band labelled exactly as the key. Shaded zone: the band&apos;s confidence
        range; a bar that ends inside it is well calibrated.
      </figcaption>
      <TableView
        caption="Accuracy by confidence band"
        head={['Confidence band', 'Claims', 'Exactly right', 'Accuracy']}
        rows={bands.map((b) => [
          b.label,
          b.n,
          b.correct,
          b.n ? `${Math.round((b.correct / b.n) * 100)}%` : '—',
        ])}
      />
    </figure>
  );
}
