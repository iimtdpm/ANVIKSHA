import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { CaseEditorProps } from '../../routes/StudioCase';
import type { Case, Exhibit } from '../../domain/case';
import { blankExhibit, nextId } from '../../domain/studio';
import { Button } from '../ui/Button';
import { CredibilityBadge } from '../case/CredibilityBadge';
import { SelectField, TextField } from './Fields';

const citedBy = (k: Case, id: string) =>
  k.claims
    .filter((c) => c.decisive_sources.includes(id) || c.weak_source_traps.includes(id))
    .map((c) => c.id);

// Changing an exhibit can change what its claims mean, so it withdraws the approval of every claim that cites it.
function editExhibit(k: Case, id: string, patch: Partial<Exhibit>): Case {
  const affected = new Set(citedBy(k, id));
  return {
    ...k,
    sources: k.sources.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    claims: k.claims.map((c) => (affected.has(c.id) ? { ...c, approved_by: null, approved_at: null } : c)),
  };
}

function move(list: Exhibit[], i: number, dir: -1 | 1): Exhibit[] {
  const out = [...list];
  const j = i + dir;
  if (j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j]!, out[i]!];
  return out;
}

export function ExhibitsTab({ kase, readOnly, update }: CaseEditorProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-xl">Exhibits</h2>
      <p className="max-w-3xl text-sm text-ink-soft">
        The Evidence Room. Tag each exhibit strong or weak: weak exhibits are where weak-source traps live.
        Editing an exhibit withdraws the approval of every claim that cites it.
      </p>
      <ol className="space-y-4">
        {kase.sources.map((s, i) => {
          const used = citedBy(kase, s.id);
          return (
            <li key={s.id} className="rounded-xl border border-rule p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-lg">
                  {s.id} <CredibilityBadge level={s.credibility} />
                </h3>
                {!readOnly && (
                  <div className="flex gap-1">
                    <Button
                      variant="quiet"
                      disabled={i === 0}
                      onClick={() => update((k) => ({ ...k, sources: move(k.sources, i, -1) }))}
                    >
                      <ArrowUp aria-hidden="true" className="size-4" />
                      <span className="sr-only">Move {s.id} up</span>
                    </Button>
                    <Button
                      variant="quiet"
                      disabled={i === kase.sources.length - 1}
                      onClick={() => update((k) => ({ ...k, sources: move(k.sources, i, 1) }))}
                    >
                      <ArrowDown aria-hidden="true" className="size-4" />
                      <span className="sr-only">Move {s.id} down</span>
                    </Button>
                    <Button
                      variant="quiet"
                      disabled={used.length > 0}
                      onClick={() =>
                        update((k) => ({ ...k, sources: k.sources.filter((x) => x.id !== s.id) }))
                      }
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      <span className="sr-only">Delete {s.id}</span>
                    </Button>
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-muted">
                {used.length
                  ? `Cited by ${used.join(', ')}. Remove those citations before deleting it.`
                  : 'Not cited by any claim yet.'}
              </p>
              <div className="mt-3 grid gap-4 md:grid-cols-[1fr_12rem]">
                <TextField
                  label={`${s.id} title`}
                  value={s.title}
                  readOnly={readOnly}
                  onChange={(title) => update((k) => editExhibit(k, s.id, { title }))}
                />
                <SelectField
                  label={`${s.id} credibility`}
                  value={s.credibility}
                  disabled={readOnly}
                  options={[
                    { value: 'strong', label: 'Strong' },
                    { value: 'weak', label: 'Weak' },
                  ]}
                  onChange={(credibility) => update((k) => editExhibit(k, s.id, { credibility }))}
                />
              </div>
              <TextField
                className="mt-4"
                label={`${s.id} content (markdown)`}
                value={s.body_md}
                readOnly={readOnly}
                rows={6}
                onChange={(body_md) => update((k) => editExhibit(k, s.id, { body_md }))}
              />
            </li>
          );
        })}
      </ol>
      {!readOnly && (
        <Button
          variant="secondary"
          onClick={() =>
            update((k) => ({
              ...k,
              sources: [
                ...k.sources,
                blankExhibit(
                  nextId(
                    'E',
                    k.sources.map((s) => s.id),
                  ),
                ),
              ],
            }))
          }
        >
          <Plus aria-hidden="true" className="size-4" /> Add an exhibit
        </Button>
      )}
    </div>
  );
}
