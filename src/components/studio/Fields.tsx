import { useId, type ReactNode } from 'react';

type TextProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  readOnly?: boolean;
  rows?: number;
  hint?: ReactNode;
  className?: string;
};

/** A labelled text input, or a textarea when `rows` is given. */
export function TextField({ label, value, onChange, readOnly, rows, hint, className = '' }: TextProps) {
  const id = useId();
  const hintId = useId();
  const common = {
    id,
    value,
    readOnly,
    'aria-describedby': hint ? hintId : undefined,
    className: 'field w-full',
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      <div className="mt-1">
        {rows ? (
          <textarea {...common} rows={rows} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input {...common} type="text" onChange={(e) => onChange(e.target.value)} />
        )}
      </div>
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as T)}
        className="field mt-1 w-full"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A group of checkboxes in a fieldset, for exhibit lists and focus claims. */
export function CheckGroup({
  legend,
  options,
  selected,
  onChange,
  disabled,
  hint,
}: {
  legend: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  hint?: ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      {hint && <p className="text-xs text-muted">{hint}</p>}
      {options.length === 0 ? (
        <p className="mt-1 text-sm text-muted">None available.</p>
      ) : (
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {options.map((o) => (
            <label key={o.value} className="inline-flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4"
                checked={selected.includes(o.value)}
                disabled={disabled}
                onChange={(e) =>
                  onChange(e.target.checked ? [...selected, o.value] : selected.filter((s) => s !== o.value))
                }
              />
              {o.label}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}
