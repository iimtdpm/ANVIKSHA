import type { Profile } from '../../engine/kasauti-scoring';
import { TableView } from './TableView';
import { useChartTip } from './useChartTip';

type Rate = { n: number; d: number };
const rate = (r: Rate) => (r.d ? r.n / r.d : 0);
const pct = (x: number) => `${Math.round(x * 100)}%`;

/**
 * Reliance quadrant (brief §7.3): over-trust rate (flawed claims accepted) against under-trust rate (sound claims
 * rejected), with the engine's 20% threshold on each axis. The point is placed from the engine's own counts.
 */
export function RelianceQuadrant({
  over,
  under,
  profile,
  threshold,
}: {
  over: Rate;
  under: Rate;
  profile: Profile;
  threshold: number;
}) {
  const { box, bind, layer } = useChartTip();
  const S = 240; // plot size in viewBox units
  const P = { l: 54, t: 12, r: 22, b: 40 };
  const x = (v: number) => P.l + v * S;
  const y = (v: number) => P.t + (1 - v) * S;
  const ox = rate(over);
  const uy = rate(under);
  const quad = [
    { name: 'Calibrated', x: x(0) + 6, y: y(0) - 8, anchor: 'start' },
    { name: 'Over-trusting', x: x(1) - 6, y: y(0) - 8, anchor: 'end' },
    { name: 'Over-rejecting', x: x(0) + 6, y: y(1) + 16, anchor: 'start' },
    { name: 'Inconsistent', x: x(1) - 6, y: y(1) + 16, anchor: 'end' },
  ] as const;
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1];
  return (
    <figure className="m-0">
      <div ref={box} className="relative mx-auto max-w-[320px]">
        <svg
          viewBox={`0 0 ${P.l + S + P.r} ${P.t + S + P.b}`}
          className="block w-full"
          role="group"
          aria-label={`Reliance quadrant. Over-trust ${over.n} of ${over.d} flawed claims (${pct(ox)}); under-trust ${under.n} of ${under.d} sound claims (${pct(uy)}). Threshold ${pct(threshold)} on each axis. Profile: ${profile}.`}
        >
          <rect
            x={x(0)}
            y={y(threshold)}
            width={threshold * S}
            height={threshold * S}
            fill="#2f7d5b"
            fillOpacity="0.1"
          />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={y(0)} y2={y(1)} stroke="#e4ded0" strokeWidth="1" />
              <line x1={x(0)} x2={x(1)} y1={y(t)} y2={y(t)} stroke="#e4ded0" strokeWidth="1" />
              <text
                x={x(t)}
                y={y(0) + 16}
                textAnchor="middle"
                className="fill-muted text-[11px] tabular-nums"
              >
                {pct(t)}
              </text>
              <text
                x={x(0) - 6}
                y={y(t) + 4}
                textAnchor="end"
                className="fill-muted text-[11px] tabular-nums"
              >
                {pct(t)}
              </text>
            </g>
          ))}
          <line
            x1={x(threshold)}
            x2={x(threshold)}
            y1={y(0)}
            y2={y(1)}
            stroke="#3a3f5c"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <line
            x1={x(0)}
            x2={x(1)}
            y1={y(threshold)}
            y2={y(threshold)}
            stroke="#3a3f5c"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {quad.map((q) => (
            <text
              key={q.name}
              x={q.x}
              y={q.y}
              textAnchor={q.anchor}
              paintOrder="stroke"
              stroke="#ffffff"
              strokeWidth={4}
              className={`text-[11px] ${q.name === profile ? 'fill-ink font-semibold' : 'fill-muted'}`}
            >
              {q.name}
            </text>
          ))}
          <text x={x(0.5)} y={y(0) + 34} textAnchor="middle" className="fill-ink-soft text-[11px]">
            Over-trust: flawed claims accepted
          </text>
          <text
            transform={`translate(10 ${y(0.5)}) rotate(-90)`}
            textAnchor="middle"
            className="fill-ink-soft text-[11px]"
          >
            Under-trust: sound claims rejected
          </text>
          <g {...bind(`${over.n} of ${over.d} over · ${under.n} of ${under.d} under`, `You: ${profile}`)}>
            <circle cx={x(ox)} cy={y(uy)} r="14" fill="transparent" />
            <circle cx={x(ox)} cy={y(uy)} r="6" fill="#1b1f3b" stroke="#ffffff" strokeWidth="2" />
          </g>
        </svg>
        {layer}
      </div>
      <figcaption className="mt-1 text-center text-xs text-ink-soft">
        Dashed lines: the {pct(threshold)} threshold. Shaded corner: Calibrated.
      </figcaption>
      <TableView
        caption="Reliance counts"
        head={['Measure', 'Count', 'Rate']}
        rows={[
          ['Over-trust (flawed claims accepted)', `${over.n} of ${over.d}`, pct(ox)],
          ['Under-trust (sound claims rejected)', `${under.n} of ${under.d}`, pct(uy)],
        ]}
      />
    </figure>
  );
}
