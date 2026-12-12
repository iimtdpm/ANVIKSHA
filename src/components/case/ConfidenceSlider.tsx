import { useId } from 'react';

type Props = { value?: number; onChange: (v: number) => void; label?: string; disabled?: boolean };

// 20–100% in steps of 10 (brief §7.2). It starts unset: a value counts only once the student has moved or clicked it.
// The unset thumb rests at 60, so choosing 60 fires no change event: a click (pointer-up) or a slider key commits it.
// Other keys (Tab arriving on the slider, for one) must not, or a student would record 60% without choosing it.
const SLIDER_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);
export function ConfidenceSlider({ value, onChange, label = 'Confidence', disabled }: Props) {
  const id = useId();
  const commit = (el: HTMLInputElement) => onChange(Number(el.value));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {/* The range input already announces its value (aria-valuetext); the visible readout is hidden from AT to avoid a double announcement. */}
        <output htmlFor={id} className="text-sm font-semibold tabular-nums" aria-hidden="true">
          {value === undefined ? 'Not set' : `${value}%`}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={20}
        max={100}
        step={10}
        value={value ?? 60}
        disabled={disabled}
        aria-valuetext={value === undefined ? 'Not set' : `${value}%`}
        aria-describedby={`${id}-help`}
        onChange={(e) => commit(e.currentTarget)}
        onPointerUp={(e) => commit(e.currentTarget)}
        onKeyUp={(e) => {
          if (SLIDER_KEYS.has(e.key)) commit(e.currentTarget);
        }}
        className={`mt-2 w-full accent-[#8a6a0a] ${value === undefined ? 'opacity-60' : ''}`}
      />
      <p id={`${id}-help`} className="mt-1 text-xs text-muted">
        50% = a coin-flip between two options; 20% = pure guess among five.
      </p>
    </div>
  );
}
