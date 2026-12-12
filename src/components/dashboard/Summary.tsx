import type { ClassSummary, Profile } from '../../engine/kasauti-scoring';
import { pct } from '../../domain/dashboard';
import { useChartTip } from '../charts/useChartTip';

const PROFILES: Profile[] = ['Calibrated', 'Over-trusting', 'Over-rejecting', 'Inconsistent'];
const one = (x: number) => (Math.round(x * 10) / 10).toFixed(1);

function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-sm text-ink-soft">{detail}</p>}
    </div>
  );
}

/** Class summary (brief §7.5): n, score spread, the calibration gap, reliance profiles and weak-source traps. */
export function Summary({ s }: { s: ClassSummary }) {
  const { box, bind, layer } = useChartTip();
  const acc = pct(s.meanAccuracy);
  const conf = pct(s.meanConfidence);
  const gap = conf - acc;
  const scores = s.total ?? s.automatic!;
  const withTotal = s.total !== null;
  const maxProfile = Math.max(1, ...PROFILES.map((p) => s.profiles[p]));
  const trapRate = s.traps.opportunities ? Math.round((100 * s.traps.fallen) / s.traps.opportunities) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Students" value={String(s.n)} />
        <Stat
          label={withTotal ? 'Mean Kasauti Score' : 'Mean automatic score (of 55)'}
          value={one(scores.mean)}
          detail={`Median ${one(scores.median)} · range ${one(scores.min)}–${one(scores.max)}`}
        />
        <Stat
          label="Accuracy against confidence"
          value={`${acc}% vs ${conf}%`}
          detail={
            gap > 0
              ? `Overconfident by ${gap} points`
              : gap < 0
                ? `Underconfident by ${-gap} points`
                : 'Accuracy matches confidence'
          }
        />
        <Stat
          label="Weak-source traps fallen for"
          value={`${s.traps.fallen} of ${s.traps.opportunities}`}
          detail={`${trapRate}% of the chances to cite a weak exhibit`}
        />
      </div>
      {!withTotal && (
        <p className="text-sm text-ink-soft">
          Totals out of 100 appear once assisted points are entered in the marking queue below; until then the
          score shown is the automatic part only.
        </p>
      )}
      <figure className="card m-0 p-5">
        <figcaption className="text-sm font-semibold">Reliance profiles</figcaption>
        <div
          ref={box}
          className="relative mt-3 space-y-2"
          role="group"
          aria-label="Students per reliance profile"
        >
          {PROFILES.map((p) => (
            <div key={p} className="grid grid-cols-[8.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
              <span>{p}</span>
              <div className="h-6 border-l border-ink/60">
                <div
                  {...(s.profiles[p] ? bind(`${s.profiles[p]} of ${s.n}`, p) : {})}
                  className="h-full rounded-r bg-ink outline-offset-2"
                  style={{ width: `${(100 * s.profiles[p]) / maxProfile}%`, minWidth: s.profiles[p] ? 4 : 0 }}
                />
              </div>
              <span className="text-right font-semibold tabular-nums">{s.profiles[p]}</span>
            </div>
          ))}
          {layer}
        </div>
      </figure>
    </div>
  );
}
