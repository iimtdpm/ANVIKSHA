import { Assistant } from './Assistant';
import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { FilePlus2, LockKeyhole, Sparkles, Upload } from 'lucide-react';
import { FacultyGate } from '../components/faculty/FacultyGate';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { BUNDLED_CASES } from '../content/cases';
import { CaseSchema, type Case } from '../domain/case';
import { STATUS_LABEL, blankCase, checkCase, slugify, uniqueId } from '../domain/studio';
import { download } from '../lib/download';
import { usePageTitle } from '../lib/usePageTitle';
import { useStudio } from '../state/studio';

export default function Studio() {
  usePageTitle('Case Studio');
  return (
    <FacultyGate title="Case Studio">
      <CaseList />
    </FacultyGate>
  );
}

type Row = { kase: Case; bundled: boolean };

function CaseList() {
  const navigate = useNavigate();
  const cases = useStudio((s) => s.cases);
  const save = useStudio((s) => s.save);
  const remove = useStudio((s) => s.remove);
  const lock = useStudio((s) => s.lock);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string; detail?: string[] } | null>(
    null,
  );
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const taken = [...BUNDLED_CASES.map((c) => c.id), ...Object.keys(cases)];
  const rows: Row[] = [
    ...BUNDLED_CASES.map((kase) => ({ kase, bundled: true })),
    ...Object.values(cases)
      .sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))
      .map((kase) => ({ kase, bundled: false })),
  ];

  const create = () => {
    const id = uniqueId('untitled-case', taken);
    save(blankCase(id));
    navigate(`/studio/${id}?tab=brief`);
  };

  // Demo Mode stands in for /api/draft-case with a draft generated in advance, and says so (brief §7.4).
  const draftWithAi = async () => {
    const mod = await import('../content/cases/drafts/koravali-weavers.draft.json');
    const draft = CaseSchema.parse(mod.default);
    const id = uniqueId(draft.id, taken);
    save({ ...draft, id, status: 'draft', hidden_from_judge_mode: false, ai_draft: 'pre-generated' });
    navigate(`/studio/${id}?tab=review`);
  };

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let json: unknown;
    try {
      json = JSON.parse(await file.text());
    } catch {
      setMessage({ tone: 'error', text: `${file.name} is not valid JSON.` });
      return;
    }
    const parsed = CaseSchema.safeParse(json);
    if (!parsed.success) {
      setMessage({
        tone: 'error',
        text: `${file.name} does not match the case format, so nothing was imported.`,
        detail: parsed.error.issues.slice(0, 6).map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`),
      });
      return;
    }
    // An imported case always starts as a draft here: it must pass this browser's publish gate itself.
    const id = uniqueId(slugify(parsed.data.id), taken);
    save({
      ...parsed.data,
      claims: parsed.data.claims.map((c) => ({ ...c, approved_by: null, approved_at: null })),
      id,
      status: 'draft',
      verified: false,
    });
    setMessage({
      tone: 'ok',
      text: `Imported "${parsed.data.title}" as a draft${id !== parsed.data.id ? ` with the ID ${id}` : ''}.`,
    });
  };

  return (
    <div className="container-content py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-muted">For faculty</p>
          <h1 className="mt-1 text-2xl md:text-3xl">Case Studio</h1>
          <p className="mt-3 text-base text-ink-soft">
            Author a case, check its answer key against the rules, approve each claim by name, then publish it
            for students. Cases you create are stored in this browser only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={create}>
            <FilePlus2 aria-hidden="true" className="size-4" /> New case
          </Button>
          <Button variant="secondary" onClick={draftWithAi}>
            <Sparkles aria-hidden="true" className="size-4" /> Draft with AI
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" className="size-4" /> Import case JSON
          </Button>
          <Button variant="quiet" onClick={lock}>
            <LockKeyhole aria-hidden="true" className="size-4" /> Lock faculty pages
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Import case JSON file"
            onChange={importFile}
          />
        </div>
      </header>
      <Assistant
        k={BUNDLED_CASES[0]!}
        save={(c) => {
          const id = uniqueId(slugify(c.title) || 'draft', taken);
          save({ ...c, id });
          navigate('/studio/' + id + '?tab=review');
        }}
      />
      <p className="mt-4 max-w-2xl text-sm text-muted">
        The demo button loads an example that was drafted with AI in advance. It arrives as a draft, with no
        claim approved.
      </p>

      <div role="status" aria-live="polite" className="mt-4">
        {message && (
          <div
            className={`rounded-xl border p-4 text-sm ${message.tone === 'ok' ? 'border-verified/40 bg-verified/10' : 'border-contradicted/40 bg-contradicted/10'}`}
          >
            <p>{message.text}</p>
            {message.detail && (
              <ul className="mt-2 list-disc pl-5">
                {message.detail.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <h2 className="mt-8 text-xl">Cases</h2>
      <ul className="mt-4 space-y-3">
        {rows.map(({ kase, bundled }) => {
          const check = checkCase(kase);
          const status = bundled ? 'Sample (read-only)' : STATUS_LABEL[check.status];
          return (
            <li key={kase.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <h3 className="text-lg">
                  <Link to={`/studio/${kase.id}`}>{kase.title}</Link>
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge
                    tone={
                      check.status === 'published' ? 'strong' : check.status === 'errors' ? 'weak' : 'neutral'
                    }
                  >
                    {status}
                  </Badge>
                  {kase.ai_draft === 'pre-generated' && (
                    <Badge tone="amber">AI-drafted example (pre-generated)</Badge>
                  )}
                  {kase.illustrative && <Badge>Fictional, illustrative</Badge>}
                </div>
                <p className="mt-2 text-sm text-ink-soft">
                  {check.ruleErrors.length > 0
                    ? `${check.ruleErrors.length} rule ${check.ruleErrors.length === 1 ? 'error' : 'errors'} to fix. `
                    : ''}
                  {check.status === 'published'
                    ? 'Students can play it.'
                    : `${kase.claims.length - check.unapproved.length} of ${kase.claims.length} claims approved.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/studio/${kase.id}`} className="btn-link">
                  {bundled ? 'View' : 'Edit'}
                  <span className="sr-only"> {kase.title}</span>
                </Link>
                <Link to={`/dashboard/${kase.id}`} className="btn-link">
                  Dashboard<span className="sr-only"> for {kase.title}</span>
                </Link>
                <Button
                  variant="quiet"
                  onClick={() =>
                    download(`${kase.id}.json`, JSON.stringify(kase, null, 2), 'application/json')
                  }
                >
                  Export JSON<span className="sr-only"> for {kase.title}</span>
                </Button>
                {!bundled &&
                  (confirmDelete === kase.id ? (
                    <>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          remove(kase.id);
                          setConfirmDelete(null);
                          setMessage({ tone: 'ok', text: `Deleted "${kase.title}".` });
                        }}
                      >
                        Confirm delete<span className="sr-only"> {kase.title}</span>
                      </Button>
                      <Button variant="quiet" onClick={() => setConfirmDelete(null)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button variant="quiet" onClick={() => setConfirmDelete(kase.id)}>
                      Delete<span className="sr-only"> {kase.title}</span>
                    </Button>
                  ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
