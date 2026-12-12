import { useId, useState } from 'react';
import { CATEGORIES, DECISION_RULE } from '../../domain/categories';
import type { CategoryId } from '../../domain/case';
import { CategoryIcon } from './CategoryIcon';
import { TONE_SELECTED, TONE_TEXT } from './categoryTones';

type Props = {
  value?: CategoryId;
  onChange: (v: CategoryId) => void;
  disabled?: boolean;
  legend?: string;
  helper?: boolean;
};

// Native radios in a fieldset: arrow keys move between options; icon + label + rule, so colour is never the only cue.
export function CategoryPicker({
  value,
  onChange,
  disabled,
  legend = 'Your judgement',
  helper = false,
}: Props) {
  const name = useId();
  const [hint, setHint] = useState<CategoryId | undefined>(undefined);
  const shown = CATEGORIES.find((c) => c.id === (hint ?? value));
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2">
        {CATEGORIES.map((c) => {
          const selected = value === c.id;
          return (
            <label
              key={c.id}
              onMouseEnter={() => setHint(c.id)}
              onMouseLeave={() => setHint(undefined)}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 py-2 text-xs font-medium has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep ${
                selected ? TONE_SELECTED[c.id] : 'border-rule bg-paper hover:border-ink/40'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={c.id}
                checked={selected}
                onChange={() => onChange(c.id)}
                onFocus={() => setHint(c.id)}
                onBlur={() => setHint(undefined)}
                aria-describedby={`${name}-${c.id}`}
                className="sr-only"
              />
              <CategoryIcon id={c.id} className={`size-4 shrink-0 ${TONE_TEXT[c.id]}`} />
              <span>{c.label}</span>
            </label>
          );
        })}
      </div>
      {/* Rules sit outside the labels so each radio's name is just the category; the rule is its description. */}
      <div hidden>
        {CATEGORIES.map((c) => (
          <span key={c.id} id={`${name}-${c.id}`}>
            {c.rule}
          </span>
        ))}
      </div>
      <p className="mt-2 min-h-6 text-xs text-ink-soft" aria-hidden="true">
        {shown ? (
          <>
            <strong>{shown.label}:</strong> {shown.rule}
          </>
        ) : (
          'Hover over or focus a category to see its rule.'
        )}
      </p>
      {helper && (
        <details className="mt-1 rounded-lg border border-rule bg-parchment/60 px-3 py-2 text-xs">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">How to decide</summary>
          <ol className="mt-1 list-decimal space-y-1 pb-1 pl-5">
            {DECISION_RULE.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      )}
    </fieldset>
  );
}
