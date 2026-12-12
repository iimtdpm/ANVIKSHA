/** A single meter (one series): the filled share of a maximum on a lighter track of the same ramp. */
export function MeterBar({ value, max, label }: { value: number | null; max: number; label: string }) {
  if (value === null)
    return (
      <div
        role="img"
        aria-label={`${label}: pending faculty review`}
        className="h-2 w-full rounded-full bg-[repeating-linear-gradient(45deg,#e4ded0_0_4px,#f7f3ea_4px_8px)]"
      />
    );
  const pct = Math.max(0, Math.min(1, value / max)) * 100;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${(Math.round(value * 10) / 10).toFixed(1)} of ${max}`}
      className="h-2 w-full overflow-hidden rounded-full bg-gold-pale"
    >
      <div className="h-full rounded-full bg-gold-deep" style={{ width: `${pct}%` }} />
    </div>
  );
}
