import { useCallback, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react';

// One hover/focus tooltip per chart (dataviz: per-mark tooltip, same details on keyboard focus as on hover).
// Tooltips enhance, never gate: every value they show is also in the chart's table view or text.
type Tip = { x: number; y: number; value: string; label: string } | null;

export function useChartTip() {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>(null);
  const place = useCallback(
    (rect: DOMRect | { left: number; top: number; width: number }, value: string, label: string) => {
      const host = box.current?.getBoundingClientRect();
      if (!host) return;
      setTip({ x: rect.left - host.left + rect.width / 2, y: rect.top - host.top, value, label });
    },
    [],
  );
  const bind = (value: string, label: string) => ({
    tabIndex: 0,
    role: 'img' as const,
    'aria-label': `${label}: ${value}`,
    onPointerEnter: (e: PointerEvent<Element>) =>
      place(e.currentTarget.getBoundingClientRect(), value, label),
    onPointerLeave: () => setTip(null),
    onFocus: (e: FocusEvent<Element>) => place(e.currentTarget.getBoundingClientRect(), value, label),
    onBlur: () => setTip(null),
  });
  const layer: ReactNode = tip ? (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-ink px-2.5 py-1.5 text-xs text-parchment shadow-lg"
      style={{ left: tip.x, top: tip.y - 6 }}
    >
      <span className="block font-semibold tabular-nums">{tip.value}</span>
      <span className="block text-parchment/80">{tip.label}</span>
    </div>
  ) : null;
  return { box, bind, layer };
}
