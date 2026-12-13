import { Assistant } from './Assistant';
import { useRef, type KeyboardEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { FacultyGate } from '../components/faculty/FacultyGate';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { BriefTab } from '../components/studio/BriefTab';
import { ExhibitsTab } from '../components/studio/ExhibitsTab';
import { ClaimsTab } from '../components/studio/ClaimsTab';
import { ReviewTab } from '../components/studio/ReviewTab';
import { BUNDLED_CASES, getBundledCase } from '../content/cases';
import type { Case } from '../domain/case';
import { STATUS_LABEL, checkCase, copyCase, uniqueId } from '../domain/studio';
import { download } from '../lib/download';
import { usePageTitle } from '../lib/usePageTitle';
import { useStudio } from '../state/studio';

const TABS = [
  { id: 'brief', label: 'Brief' },
  { id: 'exhibits', label: 'Exhibits' },
  { id: 'claims', label: 'Memo and claim mix' },
  { id: 'review', label: 'Review and publish' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export type CaseEditorProps = {
  kase: Case;
  readOnly: boolean;
  /** Apply a change. A published case that changes returns to draft, since its approvals no longer cover it. */
  update: (fn: (k: Case) => Case) => void;
};

export default function StudioCase() {
  usePageTitle('Case Studio');
  return (
    <FacultyGate title="Case Studio">
      <Editor />
    </FacultyGate>
  );
}

function Editor() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const custom = useStudio((s) => (caseId ? s.cases[caseId] : undefined));
  const cases = useStudio((s) => s.cases);
  const save = useStudio((s) => s.save);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const bundled = getBundledCase(caseId);
  const kase = bundled ?? custom;
  const readOnly = !!bundled;
  const raw = params.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'brief';

  if (!kase) {
    return (
      <div className="container-content py-16">
        <h1 className="text-2xl">Case not found</h1>
        <p className="mt-3 text-ink-soft">
          There is no case with this ID in this browser. Studio cases are stored locally, so a case made in
          another browser has to be exported and imported here.
        </p>
        <Link to="/studio" className="btn-link mt-6">
          Back to the Case Studio
        </Link>
      </div>
    );
  }

  const check = checkCase(kase);
  const update = (fn: (k: Case) => Case) => {
    if (readOnly) return;
    const next = fn(kase);
    save(
      next.status === 'published' && kase.status === 'published' && next !== kase
        ? { ...next, status: 'draft', verified: false }
        : next,
    );
  };

  const makeCopy = () => {
    const id = uniqueId(`${kase.id}-copy`, [...BUNDLED_CASES.map((c) => c.id), ...Object.keys(cases)]);
    save(copyCase(kase, id));
    navigate(`/studio/${id}?tab=${tab}`);
  };

  const select = (id: TabId) => setParams((p) => ({ ...Object.fromEntries(p), tab: id }), { replace: true });
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const to =
      e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (i + dir + TABS.length) % TABS.length;
    if (!dir && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const next = TABS[to]!.id;
    select(next);
    tabRefs.current[next]?.focus();
  };

  const props: CaseEditorProps = { kase, readOnly, update };

  return (
    <div className="container-content py-10">
      <p className="text-sm">
        <Link to="/studio">Case Studio</Link> <span aria-hidden="true">/</span>{' '}
        <span className="text-muted">{kase.id}</span>
      </p>
      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          <h1 className="text-2xl md:text-3xl">{kase.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge
              tone={check.status === 'published' ? 'strong' : check.status === 'errors' ? 'weak' : 'neutral'}
            >
              {readOnly ? 'Sample (read-only)' : STATUS_LABEL[check.status]}
            </Badge>
            {kase.ai_draft === 'pre-generated' && (
              <Badge tone="amber">AI-drafted example (pre-generated)</Badge>
            )}
            {kase.illustrative && <Badge>Fictional, illustrative case</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {check.status === 'published' && (
            <Link to={`/play/${kase.id}`} className="btn-link">
              Open as a student
            </Link>
          )}
          <Link to={`/dashboard/${kase.id}`} className="btn-link">
            Dashboard
          </Link>
          <Button
            variant="secondary"
            onClick={() => download(`${kase.id}.json`, JSON.stringify(kase, null, 2), 'application/json')}
          >
            Export JSON
          </Button>
        </div>
      </header>

      {readOnly && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rule bg-paper p-4">
          <p className="max-w-2xl text-sm">
            This is the bundled sample case, so it is read-only here. To edit it, approve its claims and
            publish it, make an editable copy in this browser.
          </p>
          <Button onClick={makeCopy}>Make an editable copy</Button>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Case authoring steps"
        className="mt-8 flex flex-wrap gap-1 border-b border-rule"
      >
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => select(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={`-mb-px min-h-11 rounded-t-lg border px-4 py-2 text-sm font-medium ${
              tab === t.id
                ? 'border-rule border-b-paper bg-paper text-ink'
                : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            <span className="text-muted">{i + 1}.</span> {t.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className="rounded-b-xl border border-t-0 border-rule bg-paper p-5 md:p-6"
      >
        {tab === 'brief' && <BriefTab {...props} />}
        {tab === 'exhibits' && <ExhibitsTab {...props} />}
        {tab === 'claims' && <ClaimsTab {...props} />}
        {tab === 'review' && <Assistant k={kase} />}
        {tab === 'review' && <ReviewTab {...props} />}
      </div>
    </div>
  );
}
