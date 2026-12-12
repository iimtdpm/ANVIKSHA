import type { AssistedStatus } from '../../engine/kasauti-scoring';
import { useChartTip } from './useChartTip';
import { STATUS_TEXT } from './status';

const fmt = (x: number) => (Math.round(x * 10) / 10).toFixed(1);

/**
 * The touchstone bar (brief §8): the score drawn as a gold streak on a basalt strip. Automatic points are solid
 * gold; assisted points are hatched gold and labelled with their status. The strip is 100 points long, so the
 * empty basalt is the distance to a full score.
 */
export function TouchstoneBar({
  automatic,
  assisted,
  status,
  id = 'touchstone',
}: {
  automatic: number;
  assisted: number | null;
  status?: AssistedStatus;
  id?: string;
}) {
  const { box, bind, layer } = useChartTip();
  const W = 1000;
  const H = 28;
  const a = (automatic / 100) * W;
  const b = assisted === null ? 0 : (assisted / 100) * W;
  const gap = assisted ? 2 : 0;
  const summary =
    assisted === null
      ? `Automatic ${fmt(automatic)} of 55 points. Assisted points pending faculty review.`
      : `Automatic ${fmt(automatic)} of 55 points, solid gold; assisted ${fmt(assisted)} of 45 points, hatched gold, ${status ? STATUS_TEXT[status] : ''}. Total ${fmt(automatic + assisted)} of 100.`;
  return (
    <figure className="m-0">
      <div ref={box} className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="block h-7 w-full"
          role="group"
          aria-label={summary}
        >
          <defs>
            <pattern
              id={`${id}-hatch`}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="8" height="8" fill="#8a6a0a" />
              <rect width="4" height="8" fill="#c9a227" />
            </pattern>
            <clipPath id={`${id}-clip`}>
              <rect width={W} height={H} rx="6" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}-clip)`}>
            <rect width={W} height={H} fill="#2a2a2e" />
            {/* faint stone grain: two hairlines, decorative only */}
            <path d={`M0 9 H${W} M0 20 H${W}`} stroke="#3a3a40" strokeWidth="1" />
            {a > 0 && (
              <rect
                x="0"
                width={a}
                height={H}
                fill="#c9a227"
                {...bind(`${fmt(automatic)} of 55`, 'Automatic points (engine)')}
              />
            )}
            {b > 0 && (
              <rect
                x={a + gap}
                width={Math.max(0, b - gap)}
                height={H}
                fill={`url(#${id}-hatch)`}
                {...bind(`${fmt(assisted!)} of 45`, `Assisted points, ${status ? STATUS_TEXT[status] : ''}`)}
              />
            )}
            {/* 55-point mark: where the automatic share of the scale ends */}
            <line
              x1={550}
              x2={550}
              y1="0"
              y2={H}
              stroke="#f7f3ea"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          </g>
        </svg>
        {layer}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-3 w-5 rounded-sm bg-gold" /> Automatic (engine),{' '}
          {fmt(automatic)} of 55
        </span>
        <span className="flex items-center gap-1.5">
          <svg aria-hidden="true" width="20" height="12" className="rounded-sm">
            <rect width="20" height="12" fill={`url(#${id}-hatch)`} />
          </svg>
          Assisted (rubric),{' '}
          {assisted === null
            ? 'pending faculty review'
            : `${fmt(assisted)} of 45, ${status ? STATUS_TEXT[status] : ''}`}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-3 w-5 rounded-sm bg-basalt" /> Not earned
        </span>
        <span>Dashed mark: 55 of 100.</span>
      </figcaption>
    </figure>
  );
}
