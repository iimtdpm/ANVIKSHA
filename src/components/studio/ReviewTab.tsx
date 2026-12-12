import { useEffect, useId, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { CircleAlert, CircleCheck, Lock, LockOpen, TriangleAlert } from 'lucide-react';
import type { CaseEditorProps } from '../../routes/StudioCase';
import { CATEGORY_IDS, type Case, type Claim } from '../../domain/case';
import { approveClaim, checkCase, editClaim, figureChecks, publish, unpublish } from '../../domain/studio';
import type { FigureCheck } from '../../domain/numbers';
import { isNamedApprover, type Issue } from '../../engine/kasauti-scoring';
import { useStudio } from '../../state/studio';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CategoryIcon } from '../case/CategoryIcon';
import { CheckGroup, SelectField, TextField } from './Fields';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function ReviewTab({ kase, readOnly, update }: CaseEditorProps) {
  const check = checkCase(kase);
  const approver = useStudio((s) => s.approver);
  const setApprover = useStudio((s) => s.setApprover);
  const named = isNamedApprover(approver);
  const { hash } = useLocation();
  const nameId = useId();
  const nameHint = useId();

  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);

  const setClaim = (id: string, fn: (c: Claim) => Claim) =>
    update((k) => ({ ...k, claims: k.claims.map((c) => (c.id === id ? fn(c) : c)) }));
  const approved = kase.claims.length - check.unapproved.length;
  const published = check.status === 'published';

  return (
    <div className="space-y-8">
      <section aria-labelledby="gate-h" className="rounded-xl border border-rule bg-parchment p-5">
        <h2 id="gate-h" className="flex items-center gap-2 text-xl">
          {published || check.canPublish ? (
            <LockOpen aria-hidden="true" className="size-5" />
          ) : (
            <Lock aria-hidden="true" className="size-5" />
          )}
          Publish gate
        </h2>
        <p className="mt-2 text-sm">
          A case can be published for students only when <code>validateKey</code> passes and every claim is
          approved by a named faculty member.
        </p>
        <ul className="mt-3 space-y-1 text-sm">
          <GateLine ok={check.ruleErrors.length === 0}>
            Answer-key rules:{' '}
            {check.ruleErrors.length === 0
              ? 'all pass'
              : `${check.ruleErrors.length} ${check.ruleErrors.length === 1 ? 'error' : 'errors'} (listed below)`}
          </GateLine>
          <GateLine ok={check.unapproved.length === 0}>
            Approvals: {approved} of {kase.claims.length} claims approved
            {check.unapproved.length > 0 && ` (waiting: ${check.unapproved.join(', ')})`}
          </GateLine>
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {published ? (
            <>
              <p role="status" className="text-sm font-medium text-verified-ink">
                Published. Students can open it at <Link to={`/play/${kase.id}`}>/play/{kase.id}</Link>.
              </p>
              <Button variant="secondary" disabled={readOnly} onClick={() => update(unpublish)}>
                Unpublish
              </Button>
            </>
          ) : (
            <>
              <Button disabled={readOnly || !check.canPublish} onClick={() => update(publish)}>
                Publish for students
              </Button>
              {!check.canPublish && (
                <p className="text-sm text-ink-soft">
                  {readOnly
                    ? 'The bundled sample is read-only: make an editable copy to approve and publish it.'
                    : 'Publishing unlocks when both lines above pass.'}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {(check.ruleErrors.length > 0 || check.warnings.length > 0) && (
        <section aria-labelledby="issues-h">
          <h2 id="issues-h" className="text-xl">
            validateKey results
          </h2>
          <IssueList issues={check.ruleErrors} tone="error" />
          <IssueList issues={check.warnings} tone="warning" />
        </section>
      )}

      <section aria-labelledby="approver-h" className="max-w-xl space-y-2">
        <h2 id="approver-h" className="text-xl">
          Your name
        </h2>
        <label htmlFor={nameId} className="block text-sm font-medium">
          Approver name (stamped on each approval)
        </label>
        <p id={nameHint} className="text-xs text-muted">
          Placeholders such as &quot;TBD&quot; or &quot;Faculty&quot; are rejected.
        </p>
        <input
          id={nameId}
          type="text"
          autoComplete="name"
          value={approver}
          readOnly={readOnly}
          aria-describedby={nameHint}
          onChange={(e) => setApprover(e.target.value)}
          className="field w-full"
        />
      </section>

      <section aria-labelledby="claims-review-h" className="space-y-4">
        <h2 id="claims-review-h" className="text-xl">
          Per-claim review
        </h2>
        <p className="max-w-3xl text-sm text-ink-soft">
          Check each claim against the exhibits, then approve it. Editing a claim withdraws its approval.
        </p>
        {kase.claims.map((c) => (
          <ClaimCard
            key={c.id}
            kase={kase}
            claim={c}
            readOnly={readOnly}
            issues={check.ruleErrors.filter((e) => e.claimId === c.id)}
            canApprove={named}
            approver={approver}
            onChange={(fn) => setClaim(c.id, fn)}
          />
        ))}
      </section>
    </div>
  );
}

function GateLine({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? (
        <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-verified" />
      ) : (
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-contradicted" />
      )}
      <span>
        <span className="sr-only">{ok ? 'Passes: ' : 'Blocks publishing: '}</span>
        {children}
      </span>
    </li>
  );
}

function IssueList({ issues, tone }: { issues: Issue[]; tone: 'error' | 'warning' }) {
  if (!issues.length) return null;
  return (
    <div className="mt-3">
      <h3 className="text-sm font-semibold">{tone === 'error' ? 'Errors' : 'Warnings'}</h3>
      <ul className="mt-1 space-y-1 text-sm">
        {issues.map((i, n) => (
          <li key={n} className="flex items-start gap-2">
            {tone === 'error' ? (
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-contradicted" />
            ) : (
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-contested" />
            )}
            {i.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

const FIGURE_TEXT: Record<FigureCheck['status'], string> = {
  found: 'in the exhibits',
  derived: 'one step from exhibit figures',
  flagged: 'not found: check it',
};

function FigureList({ label, checks }: { label: string; checks: FigureCheck[] }) {
  if (!checks.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-muted">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {checks.map((f, i) => (
          <li key={i}>
            <Badge tone={f.status === 'flagged' ? 'weak' : 'neutral'}>
              {f.status === 'flagged' ? (
                <TriangleAlert aria-hidden="true" className="size-3.5" />
              ) : (
                <CircleCheck aria-hidden="true" className="size-3.5" />
              )}
              {f.figure.raw}: {FIGURE_TEXT[f.status]}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ClaimCard({
  kase,
  claim: c,
  readOnly,
  issues,
  canApprove,
  approver,
  onChange,
}: {
  kase: Case;
  claim: Claim;
  readOnly: boolean;
  issues: Issue[];
  canApprove: boolean;
  approver: string;
  onChange: (fn: (c: Claim) => Claim) => void;
}) {
  const edit = (patch: Partial<Claim>) => onChange((x) => editClaim(x, patch));
  const figures = figureChecks(kase, c);
  const flagged = [...figures.text, ...figures.explanation].filter((f) => f.status === 'flagged').length;
  const isApproved = isNamedApprover(c.approved_by);
  const exhibits = kase.sources.map((s) => ({ value: s.id, label: `${s.id} (${s.credibility})` }));
  const weak = kase.sources
    .filter((s) => s.credibility === 'weak')
    .map((s) => ({ value: s.id, label: s.id }));
  const sound = c.key === 'Verified';

  return (
    <details id={`claim-${c.id}`} className="scroll-mt-6 rounded-xl border border-rule" open={!isApproved}>
      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-3 px-4 py-3">
        <span className="font-semibold">{c.id}</span>
        <span className="inline-flex items-center gap-1 text-sm text-ink-soft">
          <CategoryIcon id={c.key} /> {c.key}
        </span>
        {isApproved ? (
          <Badge tone="strong">
            <CircleCheck aria-hidden="true" className="size-3.5" /> Approved
          </Badge>
        ) : (
          <Badge>Awaiting approval</Badge>
        )}
        {issues.length > 0 && (
          <Badge tone="weak">
            {issues.length} rule {issues.length === 1 ? 'error' : 'errors'}
          </Badge>
        )}
        {flagged > 0 && (
          <Badge tone="amber">
            {flagged} figure{flagged === 1 ? '' : 's'} to check
          </Badge>
        )}
      </summary>
      <div className="space-y-4 border-t border-rule p-4">
        <TextField
          label={`${c.id} claim text`}
          value={c.text}
          readOnly={readOnly}
          rows={2}
          onChange={(text) => edit({ text })}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            label={`${c.id} key (category)`}
            value={c.key}
            disabled={readOnly}
            options={CATEGORY_IDS.map((k) => ({ value: k, label: k }))}
            onChange={(key) => edit({ key })}
          />
        </div>
        <CheckGroup
          legend={`${c.id} decisive exhibits`}
          hint="The exhibits that settle the claim. Not needed for an Unsupported claim."
          options={exhibits}
          selected={c.decisive_sources}
          disabled={readOnly}
          onChange={(decisive_sources) => edit({ decisive_sources })}
        />
        <CheckGroup
          legend={`${c.id} weak-source traps`}
          hint="Weak exhibits that seem to support the claim. Citing one costs the student the trap check."
          options={weak}
          selected={c.weak_source_traps}
          disabled={readOnly}
          onChange={(weak_source_traps) => edit({ weak_source_traps })}
        />
        <TextField
          label={`${c.id} faculty explanation`}
          value={c.explanation}
          readOnly={readOnly}
          rows={4}
          onChange={(explanation) => edit({ explanation })}
        />
        <TextField
          label={`${c.id} decisive detail (optional)`}
          value={c.decisive_detail ?? ''}
          readOnly={readOnly}
          rows={2}
          onChange={(decisive_detail) => edit({ decisive_detail: decisive_detail || undefined })}
        />
        <div className="space-y-2">
          <TextField
            label={
              sound
                ? `${c.id} pushback: the persona defends this sound claim (shown if a student rejects it)`
                : `${c.id} pushback: the persona defends this flawed claim (tests a correct rejection)`
            }
            value={(sound ? c.pushback.defend_sound : c.pushback.defend_flawed) ?? ''}
            readOnly={readOnly}
            rows={3}
            hint={
              c.pushback.draft
                ? 'Drafted for review: read it before approving. Editing it marks it reviewed.'
                : 'Optional. Leave empty if this claim gets no pushback.'
            }
            onChange={(v) =>
              edit({
                pushback: {
                  ...c.pushback,
                  [sound ? 'defend_sound' : 'defend_flawed']: v || undefined,
                  draft: undefined,
                },
              })
            }
          />
        </div>
        <div className="space-y-2 rounded-lg bg-parchment p-3">
          <p className="text-sm font-medium">Figure check</p>
          <p className="text-xs text-muted">
            A heuristic: it looks for each figure in the exhibits, or one arithmetic step from two exhibit
            figures. It cannot follow longer reasoning, and a wrong figure can match by chance. A flawed claim
            may state a figure on purpose.
          </p>
          <FigureList label="In the claim" checks={figures.text} />
          <FigureList label="In the explanation" checks={figures.explanation} />
          {figures.text.length + figures.explanation.length === 0 && (
            <p className="text-sm text-ink-soft">No figures to check.</p>
          )}
        </div>
        {issues.length > 0 && <IssueList issues={issues} tone="error" />}
        <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-4">
          {isApproved ? (
            <>
              <p className="text-sm">
                Approved by <strong>{c.approved_by}</strong>
                {c.approved_at && ` on ${formatDate(c.approved_at)}`}.
              </p>
              <Button
                variant="quiet"
                disabled={readOnly}
                onClick={() => onChange((x) => ({ ...x, approved_by: null, approved_at: null }))}
              >
                Withdraw approval<span className="sr-only"> of {c.id}</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                disabled={readOnly || !canApprove || issues.length > 0}
                onClick={() => onChange((x) => approveClaim(x, approver))}
              >
                Approve {c.id}
              </Button>
              <p className="text-sm text-ink-soft">
                {readOnly
                  ? 'Read-only sample.'
                  : !canApprove
                    ? 'Enter your name above to approve.'
                    : issues.length > 0
                      ? 'Fix the rule errors for this claim first.'
                      : `Stamps ${approver.trim()} and the time.`}
              </p>
            </>
          )}
        </div>
      </div>
    </details>
  );
}
