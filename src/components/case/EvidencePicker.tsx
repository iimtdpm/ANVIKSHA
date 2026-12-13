import type { Exhibit } from '../../domain/case';
import { CredibilityBadge } from './CredibilityBadge';

type Props = { exhibits: Exhibit[]; value: string[]; onChange: (v: string[]) => void; nudge: boolean };

export function EvidencePicker({ exhibits, value, onChange, nudge }: Props) {
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Evidence you relied on</legend>
      <p className="mb-3 text-sm text-ink-soft">
        Select all and only the exhibits that settle the claim. Extra and missing sources cost marks. Use your
        note to discuss rejected or supplementary sources.
      </p>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5 sm:grid-cols-2">
        {exhibits.map((e) => (
          <li key={e.id}>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-rule bg-paper px-3 py-2 text-xs has-[:checked]:border-ink has-[:checked]:bg-parchment">
              <input
                type="checkbox"
                checked={value.includes(e.id)}
                onChange={() => toggle(e.id)}
                className="size-4 accent-[#1b1f3b]"
              />
              <span className="font-semibold">{e.id}</span>
              <span className="min-w-0 flex-1 truncate" title={e.title}>
                {e.title}
              </span>
              <CredibilityBadge level={e.credibility} compact />
            </label>
          </li>
        ))}
      </ul>
      {nudge && (
        <p className="mt-2 text-xs text-ink-soft" role="note">
          If the exhibits are silent, leave this empty. Otherwise cite the records that settle the claim.
        </p>
      )}
    </fieldset>
  );
}
