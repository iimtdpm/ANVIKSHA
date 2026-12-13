import { ReviewTools, adjusted, exclusions } from './ReviewTools';
import { useState, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Download, Presentation, TriangleAlert } from 'lucide-react';
import { FacultyGate } from '../components/faculty/FacultyGate';
import { Button } from '../components/ui/Button';
import { Summary } from '../components/dashboard/Summary';
import { Heatmap } from '../components/dashboard/Heatmap';
import { Debrief } from '../components/dashboard/Debrief';
import { MarkingQueue } from '../components/dashboard/MarkingQueue';
import { useAnyCase } from '../content/cases/usePlayableCase';
import { SAMPLE_CASE_ID } from '../content/cases/ids';
import {
  SIMULATED_LABEL,
  attemptsCsv,
  claimsCsv,
  classRows,
  pct,
  simulatedRows,
  summarise,
  type DataSource,
} from '../domain/dashboard';
import { download } from '../lib/download';
import { usePageTitle } from '../lib/usePageTitle';
import { useAttempts } from '../state/attempts';

export default function Dashboard() {
  usePageTitle('Debrief dashboard');
  return (
    <FacultyGate title="Debrief dashboard">
      <Board />
    </FacultyGate>
  );
}

function Board() {
  const { caseId } = useParams();
  const original = useAnyCase(caseId);
  const [excluded, setExcluded] = useState(() => exclusions(caseId));
  const [code, setCode] = useState('');
  const [params, setParams] = useSearchParams();
  const attempts = useAttempts((s) => s.attempts);
  // The simulated class reproduces the dossier's figures for the sample case, so it exists for that case only.
  const canSimulate = original?.id === SAMPLE_CASE_ID;
  const source: DataSource = params.get('data') === 'simulated' && canSimulate ? 'simulated' : 'class';
  const simulated = source === 'simulated';
  const kase = useMemo(
    () => original && (simulated ? original : adjusted(original, excluded)),
    [original, excluded, simulated],
  );

  const sim = useMemo(() => (kase && canSimulate ? simulatedRows(kase) : []), [kase, canSimulate]);
  const own = useMemo(
    () =>
      kase
        ? classRows(
            kase,
            Object.values(attempts).filter((a) => !code || a.classCode === code),
          )
        : [],
    [kase, attempts, code],
  );
  const rows = simulated ? sim : own;
  const summary = useMemo(() => (kase ? summarise(kase, rows) : null), [kase, rows]);

  if (!kase) {
    return (
      <div className="container-content py-16">
        <h1 className="text-2xl">Case not found</h1>
        <p className="mt-3 text-ink-soft">There is no case with this ID in this browser.</p>
        <Link to="/studio" className="btn-link mt-6">
          Back to the Case Studio
        </Link>
      </div>
    );
  }

  const setParam = (key: string, value: string | null) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (value === null) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: key === 'debrief' },
    );
  const debriefId = params.get('debrief');
  const debriefOpen = !!summary && !!debriefId && kase.claims.some((c) => c.id === debriefId);
  const csvName = (what: string) => `anviksha-${kase.id}-${simulated ? 'SIMULATED-' : ''}${what}.csv`;

  return (
    <div className="pb-16">
      {simulated && (
        <div
          role="note"
          className="sticky top-0 z-30 border-b border-[#e2c068] bg-simulated-bg px-6 py-2 text-center text-sm font-semibold text-simulated"
        >
          <TriangleAlert aria-hidden="true" className="mr-1.5 inline size-4 align-[-3px]" />
          {SIMULATED_LABEL}. A seeded simulation with invented per-claim difficulty, used to show what the
          dashboard displays.
        </div>
      )}
      <div className="container-content py-10">
        <p className="text-sm">
          <Link to="/studio">Case Studio</Link> <span aria-hidden="true">/</span>{' '}
          <span className="text-muted">Dashboard</span>
        </p>
        <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-2xl md:text-3xl">Debrief dashboard</h1>
            <p className="mt-2 text-base text-ink-soft">{kase.title}</p>
          </div>
          <fieldset>
            <legend className="text-xs font-semibold text-muted">Data source</legend>
            <div className="mt-1 inline-flex rounded-lg border border-ink/30 bg-paper p-1">
              {(
                [
                  ['class', `This class (this browser, n = ${own.length})`],
                  ['simulated', 'SIMULATED class (n = 40)'],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`inline-flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-deep ${
                    source === value ? 'bg-ink text-parchment' : 'text-ink'
                  } ${value === 'simulated' && !canSimulate ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                  <input
                    type="radio"
                    name="data-source"
                    value={value}
                    checked={source === value}
                    disabled={value === 'simulated' && !canSimulate}
                    onChange={() => setParam('data', value === 'simulated' ? 'simulated' : null)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
            {!canSimulate && (
              <p className="mt-1 text-xs text-muted">The simulated class exists for the sample case only.</p>
            )}
          </fieldset>
        </header>

        {!simulated && original && (
          <ReviewTools
            k={original}
            excluded={excluded}
            setExcluded={setExcluded}
            code={code}
            setCode={setCode}
          />
        )}
        {!summary ? (
          <section className="card mt-8 p-6">
            <h2 className="text-xl">No submitted attempts yet</h2>
            <p className="mt-2 text-ink-soft">
              This dashboard reads attempts submitted in this browser (DATA_STORE = local). None has been
              submitted for this case yet.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {canSimulate && (
                <Button onClick={() => setParam('data', 'simulated')}>See the SIMULATED class</Button>
              )}
              <Link to={`/play/${kase.id}`} className="btn-link">
                Open the case as a student
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section aria-labelledby="summary-h" className="mt-8">
              <h2 id="summary-h" className="sr-only">
                Class summary
              </h2>
              <Summary s={summary} />
            </section>

            <section aria-labelledby="heat-h" className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id="heat-h" className="text-xl">
                    Per-claim outcomes
                  </h2>
                  <p className="mt-1 max-w-3xl text-sm text-ink-soft">
                    Over-trust: a flawed claim accepted. Under-trust: a sound claim rejected. Near miss: a
                    flaw spotted but given the wrong category. Select a claim to open it in Debrief mode.
                  </p>
                </div>
                <Button onClick={() => setParam('debrief', summary.discussFirst[0] ?? kase.claims[0]!.id)}>
                  <Presentation aria-hidden="true" className="size-4" /> Start Debrief mode
                </Button>
              </div>
              <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <Heatmap
                  rows={summary.claims}
                  discussFirst={summary.discussFirst}
                  onOpen={(id) => setParam('debrief', id)}
                />
                <aside aria-labelledby="discuss-h" className="card h-fit p-5">
                  <h3 id="discuss-h" className="text-lg">
                    Discuss first
                  </h3>
                  <p className="mt-1 text-xs text-muted">The three claims with the most trust errors.</p>
                  <ol className="mt-3 space-y-3">
                    {summary.discussFirst.map((id) => {
                      const row = summary.claims.find((r) => r.id === id)!;
                      const claim = kase.claims.find((c) => c.id === id)!;
                      const err =
                        row.key === 'Verified'
                          ? `${pct(row.rates.underTrust)}% under-trust`
                          : `${pct(row.rates.overTrust)}% over-trust`;
                      return (
                        <li key={id} className="text-sm">
                          <button
                            type="button"
                            onClick={() => setParam('debrief', id)}
                            className="min-h-11 text-left font-semibold underline underline-offset-4"
                          >
                            {id}: {err}
                          </button>
                          <p className="text-ink-soft">{claim.text}</p>
                        </li>
                      );
                    })}
                  </ol>
                </aside>
              </div>
            </section>
          </>
        )}

        {!simulated && (
          <section aria-labelledby="queue-h" className="mt-12">
            <h2 id="queue-h" className="text-xl">
              Assisted-score queue
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-ink-soft">
              The 45 assisted points are marked here against the dossier rubrics. In this Demo Mode build no
              AI pre-fills them: faculty enter, then confirm. The synthetic demo attempt is not listed; its
              marking is illustrative and fixed.
            </p>
            <div className="mt-4">
              <MarkingQueue kase={kase} rows={own} />
            </div>
          </section>
        )}

        {summary && (
          <section aria-labelledby="export-h" className="mt-12">
            <h2 id="export-h" className="text-xl">
              Export
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              CSV files for a spreadsheet. {simulated && 'Every row is labelled SIMULATED.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button
                variant="secondary"
                onClick={() => download(csvName('attempts'), attemptsCsv(kase, rows, source), 'text/csv')}
              >
                <Download aria-hidden="true" className="size-4" /> Attempts (CSV)
              </Button>
              <Button
                variant="secondary"
                onClick={() => download(csvName('claims'), claimsCsv(kase, rows, source), 'text/csv')}
              >
                <Download aria-hidden="true" className="size-4" /> Per-claim results (CSV)
              </Button>
            </div>
          </section>
        )}
      </div>

      {debriefOpen && summary && (
        <Debrief
          kase={kase}
          rows={summary.claims}
          claimId={debriefId}
          simulated={simulated}
          onMove={(id) => setParam('debrief', id)}
          onClose={() => setParam('debrief', null)}
        />
      )}
    </div>
  );
}
