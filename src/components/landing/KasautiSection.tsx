import { useMemo } from 'react';
import { scoreAttempt } from '../../engine/kasauti-scoring';
import { SYNTHETIC_STUDENTS } from '../../engine/synthetic-students';
import { SAMPLE_CASE } from '../../content/cases';
import { TableView } from '../charts/TableView';
import { useChartTip } from '../charts/useChartTip';

// Dossier §3.5 and §7.2.
const DIMENSIONS = [
  {
    name: 'Claim judgement',
    q: 'Can the student tell reliable claims from unreliable ones?',
    pts: 25,
    auto: 25,
  },
  { name: 'Evidence intelligence', q: 'Can the student find and evaluate evidence?', pts: 25, auto: 15 },
  { name: 'Critical reasoning', q: 'Can the student explain why?', pts: 20, auto: 0 },
  { name: 'Confidence calibration', q: 'Does confidence match judgement?', pts: 15, auto: 15 },
  { name: 'Decision quality', q: 'Can the student make a defensible decision?', pts: 15, auto: 0 },
];

const HATCH = 'repeating-linear-gradient(45deg,#8a6a0a 0 3px,#c9a227 3px 6px)';

export function KasautiSection() {
  return (
    <section aria-labelledby="kasauti-heading" id="kasauti" className="border-t border-rule">
      <div className="container-content py-16">
        <h2 id="kasauti-heading" className="text-xl md:text-2xl">
          The Kasauti Score: five dimensions, 100 points
        </h2>
        <p className="mt-3 max-w-prose text-ink-soft">
          A kasauṭī is the touchstone on which gold is rubbed to test it. Fifty-five points are scored by code
          against the faculty answer key; forty-five come from a rubric that faculty confirm.
        </p>

        <figure className="card mt-8 p-5">
          <div
            role="img"
            aria-label="55 automatic points scored by code, then 45 assisted points from the faculty rubric"
            className="flex h-7 overflow-hidden rounded-md bg-basalt"
          >
            <div className="h-full bg-gold" style={{ width: '55%' }} />
            <div className="ml-0.5 h-full flex-1" style={{ backgroundImage: HATCH }} />
          </div>
          <figcaption className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-ink-soft">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block h-3 w-5 rounded-sm bg-gold" /> 55 automatic:
              code against the faculty key, available at once
            </span>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-5 rounded-sm"
                style={{ backgroundImage: HATCH }}
              />
              45 assisted: rubric points, provisional until faculty confirm
            </span>
          </figcaption>
        </figure>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {DIMENSIONS.map((d) => (
            <li key={d.name} className="card flex flex-col p-5">
              <p className="font-display text-3xl font-semibold">{d.pts}</p>
              <p className="mt-1 font-semibold">{d.name}</p>
              <p className="mt-2 text-xs text-ink-soft">{d.q}</p>
              <p className="mt-auto pt-4 text-xs text-muted">
                {d.auto === d.pts
                  ? 'Scored by code'
                  : d.auto === 0
                    ? 'Faculty rubric'
                    : `${d.auto} by code, ${d.pts - d.auto} by rubric`}
              </p>
            </li>
          ))}
        </ul>

        <SyntheticStudents />
      </div>
    </section>
  );
}

/** Dossier §8, recomputed in the browser by the engine on the sample case: blanket strategies score below 50. */
function SyntheticStudents() {
  const { box, bind, layer } = useChartTip();
  const rows = useMemo(
    () =>
      SYNTHETIC_STUDENTS.map((s) => {
        const r = scoreAttempt(SAMPLE_CASE, s.response);
        return {
          name: s.name,
          auto: r.automatic.total,
          assisted: r.assisted?.total ?? 0,
          total: r.total ?? 0,
        };
      }),
    [],
  );
  const f1 = (x: number) => x.toFixed(1);
  return (
    <figure className="card mt-8 p-5">
      <p className="inline-flex rounded-full border border-[#e2c068] bg-simulated-bg px-2.5 py-0.5 text-xs font-semibold text-simulated">
        SYNTHETIC — engine tests on the sample case, not student data
      </p>
      <h3 className="mt-3 text-lg">Blanket trust, blanket rejection and hedging all score below 50</h3>
      <p className="mt-1 text-xs text-ink-soft">
        Kasauti Score of five synthetic students, out of 100, computed in your browser by kasauti-scoring.js.
        The four non-perfect students share the same illustrative assisted points (28 of 45), so every
        difference between them comes from the 55 points scored by code.
      </p>
      <div
        ref={box}
        className="relative mt-5 space-y-3"
        role="group"
        aria-label="Scores of five synthetic students"
      >
        {rows.map((r) => (
          <div
            key={r.name}
            className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_3rem] items-center gap-3"
          >
            <span className="text-xs">{r.name}</span>
            <div className="relative h-6">
              <span
                aria-hidden="true"
                className="absolute inset-y-[-4px] left-1/2 border-l border-dashed border-ink-soft"
              />
              <div className="flex h-full">
                <span
                  {...bind(`${f1(r.auto)} of 55`, `${r.name}: automatic`)}
                  className="block h-full rounded-l-sm bg-gold"
                  style={{ width: `${r.auto}%` }}
                />
                <span
                  {...bind(`${f1(r.assisted)} of 45`, `${r.name}: assisted (illustrative)`)}
                  className="ml-0.5 block h-full rounded-r-sm"
                  style={{ width: `${r.assisted}%`, backgroundImage: HATCH }}
                />
              </div>
            </div>
            <span className="text-right text-sm font-semibold tabular-nums">{f1(r.total)}</span>
          </div>
        ))}
        {layer}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-3 w-5 rounded-sm bg-gold" /> Automatic (max 55)
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-3 w-5 rounded-sm"
            style={{ backgroundImage: HATCH }}
          />
          Assisted, illustrative inputs (max 45)
        </span>
        <span>Dashed line: 50.</span>
      </figcaption>
      <TableView
        caption="Scores of five synthetic students"
        head={['Synthetic student', 'Automatic / 55', 'Assisted / 45', 'Total / 100']}
        rows={rows.map((r) => [r.name, f1(r.auto), f1(r.assisted), f1(r.total)])}
      />
    </figure>
  );
}
