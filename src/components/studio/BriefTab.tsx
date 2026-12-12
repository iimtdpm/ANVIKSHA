import { Plus, Trash2 } from 'lucide-react';
import type { CaseEditorProps } from '../../routes/StudioCase';
import { Button } from '../ui/Button';
import { TextField } from './Fields';

export function BriefTab({ kase, readOnly, update }: CaseEditorProps) {
  const setBrief = (patch: Partial<typeof kase.brief>) =>
    update((k) => ({ ...k, brief: { ...k.brief, ...patch } }));
  const options = kase.decision_options;

  return (
    <div className="max-w-3xl space-y-5">
      <h2 className="text-xl">Brief</h2>
      <p className="text-sm text-ink-soft">
        The decision the student faces, and the role they take. Students see this first.
      </p>
      <TextField
        label="Case title"
        value={kase.title}
        readOnly={readOnly}
        onChange={(title) => update((k) => ({ ...k, title }))}
      />
      <TextField
        label="Decision question"
        value={kase.brief.question}
        readOnly={readOnly}
        rows={2}
        onChange={(question) => setBrief({ question })}
      />
      <TextField
        label="Student's role"
        value={kase.brief.role}
        readOnly={readOnly}
        rows={2}
        onChange={(role) => setBrief({ role })}
      />
      <TextField
        label="Context (markdown)"
        value={kase.brief.context_md}
        readOnly={readOnly}
        rows={8}
        onChange={(context_md) => setBrief({ context_md })}
      />
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Decision options (at least 2)</legend>
        {options.map((o, i) => (
          <div key={i} className="flex items-end gap-2">
            <TextField
              className="flex-1"
              label={`Option ${i + 1}`}
              value={o}
              readOnly={readOnly}
              onChange={(v) =>
                update((k) => ({
                  ...k,
                  decision_options: k.decision_options.map((x, j) => (j === i ? v : x)),
                }))
              }
            />
            {!readOnly && (
              <Button
                variant="quiet"
                disabled={options.length <= 2}
                onClick={() =>
                  update((k) => ({ ...k, decision_options: k.decision_options.filter((_, j) => j !== i) }))
                }
              >
                <Trash2 aria-hidden="true" className="size-4" />
                <span className="sr-only">Remove option {i + 1}</span>
              </Button>
            )}
          </div>
        ))}
        {!readOnly && (
          <Button
            variant="secondary"
            onClick={() => update((k) => ({ ...k, decision_options: [...k.decision_options, ''] }))}
          >
            <Plus aria-hidden="true" className="size-4" /> Add an option
          </Button>
        )}
      </fieldset>
    </div>
  );
}
