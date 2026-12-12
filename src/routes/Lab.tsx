import { ask, stageOf, transition } from '../engine/teaching';
import { useEffect, useState } from 'react';
import { claims, evidence, labels, model, score } from '../engine/commerce';
import './lab.css';
import { usePageTitle } from '../lib/usePageTitle';
const base = [95, 77, 40000, 1000000];
const fresh = {
  step: 0,
  assistance: [] as string[],
  rows: [] as number[][],
  notes: [] as string[],
  inputs: base,
  first: '',
  initial: '',
  final: '',
  memo: '',
  transfer: '',
};
const storage = 'commerce-v1';
const options = ['Approve', 'Pilot', 'Reject'];
const money = (v: number) =>
  v.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
function restore() {
  try {
    const data = JSON.parse(sessionStorage.getItem(storage) || 'null');
    if (
      data &&
      Array.isArray(data.rows) &&
      data.step >= 0 &&
      data.step <= 13 &&
      data.rows.length >= Math.min(data.step - 1, 10)
    )
      return { ...fresh, ...data } as typeof fresh;
  } catch {
    /* private browsing */
  }
  return fresh;
}
export default function Lab() {
  usePageTitle('The Quick-Commerce Paradox');
  const [s, set] = useState(restore);
  const [notice, tell] = useState<{ mode: string; reason: string; text: string }>();
  const [busy, wait] = useState(false);
  const [saved, save] = useState(true);
  useEffect(() => {
    try {
      sessionStorage.setItem(storage, JSON.stringify(s));
    } catch {
      save(false);
    }
  }, [s]);
  const { step, rows, notes, inputs } = s;
  const i = step - 1;
  const row = rows[i] ?? [-1, -1, -1];
  const note = notes[i] ?? '';
  const update = (patch: Partial<typeof fresh>) => set((old) => ({ ...old, ...patch }));
  function move(step: number) {
    tell(undefined);
    transition(s.step, step);
    update({ step });
    document.getElementById('case-title')?.focus();
    window.scrollTo(0, 0);
  }
  function change(k: number, n: number) {
    const next = [...rows];
    next[i] = [...row];
    next[i]![k] = n;
    update({ rows: next });
  }
  function select(title: string, choices: string[], index: number, onChange: (n: number) => void) {
    return (
      <label>
        {title}
        <select disabled={busy} value={index} onChange={(e) => onChange(Number(e.target.value))}>
          <option disabled value={-1}>
            Choose…
          </option>
          {choices.map((x, j) => (
            <option key={x} value={j}>
              {x}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function field(title: string, value: string, onChange: (v: string) => void) {
    return (
      <label>
        {title}
        <textarea
          disabled={busy}
          maxLength={800}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    );
  }
  function next(text: string, ok: boolean) {
    return (
      <button disabled={!ok || busy} onClick={() => move(step + 1)}>
        {text} →
      </button>
    );
  }
  const { margin, result, threshold } = model(inputs);
  const report = step === 13 ? score(rows) : null;
  const challenge =
    s.first === 'Approve'
      ? 'What if acquisition spending consumes the entire surplus?'
      : s.first === 'Reject'
        ? 'What if delay lets a rival secure the best sites?'
        : 'What if pilot customers behave differently from the next city’s customers?';
  function teaching(mode: 'consultant' | 'mentor' | 'advocate' | 'reflection') {
    const stage = stageOf(step);
    const reason = mode === 'mentor' ? note : mode === 'consultant' ? s.initial : s.memo;
    const title = {
      consultant: 'AI Consultant',
      mentor: 'Socratic Mentor',
      advocate: 'Devil’s Advocate',
      reflection: 'Reflective Coach',
    }[mode];
    const action = {
      consultant: 'Request an alternative memo',
      mentor: 'Request question',
      advocate: 'Challenge my recommendation',
      reflection: 'Review my reasoning',
    }[mode];
    const details =
      mode === 'mentor'
        ? { claim: i }
        : mode === 'consultant'
          ? { decision: s.first }
          : mode === 'advocate'
            ? { decision: s.final }
            : { decision: s.final, initial: s.first, rows };
    async function request() {
      wait(true);
      let text: string;
      let kind = 'offline';
      try {
        const r = await ask(mode, { stage, reason, ...details });
        kind = 'live';
        text = [
          'Live AI · ' + r.provider + ' / ' + r.model + ' · ' + r.version,
          'Your reasoning · “' + r.focus + '”',
          r.message,
          r.evidenceId + ' · ' + r.source,
        ].join('\n\n');
      } catch {
        const fallback = {
          consultant:
            'Consider a limited pilot before opening three hubs. Compare the pilot ledger (E1) with the fixed commitments in E2.',
          mentor: 'What evidence would lead you to revise your reading of this statement?',
          advocate:
            s.final === 'Approve'
              ? 'If demand falls short of the E3 target, what would stop further spending?'
              : s.final === 'Reject'
                ? 'Could a reversible trial address your concern before a rival enters (E4)?'
                : 'Which result would justify ending the pilot before adding fixed commitments (E2)?',
          reflection:
            'You chose ' +
            s.first +
            ' → ' +
            s.final +
            '. Primary exhibit matches · ' +
            report?.matched +
            '/10. Compare your memo with the ledger in E1. What would change your decision?',
        };
        text = 'Offline prompt · No live AI response. ' + fallback[mode];
      } finally {
        wait(false);
      }
      tell({ mode, reason, text });
      update({ assistance: [...s.assistance, title + ' · ' + kind] });
    }
    return (
      <details className="teaching" key={mode + step}>
        <summary>{title}</summary>
        <p>
          {mode === 'mentor'
            ? 'Write your interpretation first. Ask for one question without a solution.'
            : mode === 'advocate'
              ? 'Draft your recommendation and reasoning first. Test the case against it.'
              : mode === 'consultant'
                ? 'Compare your locked judgement with a second investment proposal. The scored memo remains fixed.'
                : 'Review your submitted reasoning against your recorded results.'}
        </p>
        <p>
          Optional. This sends{' '}
          {mode === 'reflection'
            ? 'your decisions, memo and claim ratings'
            : mode === 'mentor'
              ? 'this statement and your explanation'
              : mode === 'consultant'
                ? 'your initial choice and reasoning'
                : 'your decision and memo'}{' '}
          to the configured provider. Keep personal details out. Assistance never changes your marks.
        </p>
        <button disabled={busy || !reason.trim() || (mode === 'advocate' && !s.final)} onClick={request}>
          {action}
        </button>
        <p role="status" className="reply">
          {notice?.mode === mode && notice.reason === reason ? notice.text : ''}
        </p>
      </details>
    );
  }
  return (
    <article className="commerce">
      <header>
        <small>ANVIKSHA &nbsp; / &nbsp; STRATEGY + FINANCE &nbsp; / &nbsp; SIMULATED CASE</small>
        <h1 id="case-title" tabIndex={-1}>
          The Quick-Commerce Paradox
        </h1>
        <p>
          {
            [
              'Independent judgement',
              'Evidence room',
              'Board decision',
              'Unaided transfer',
              'Judgement report',
            ][step === 0 ? 0 : step <= 10 ? 1 : step - 9]
          }{' '}
          {step > 0 && step <= 10 && ' · Claim ' + step + ' of 10'}
        </p>
        <progress value={step} max={13} aria-label="Case progress" />
      </header>
      {!saved && <p role="alert">Storage unavailable. Refreshing will lose progress.</p>}
      {step === 0 && (
        <section>
          <h2>Should SwiftCart open three more hubs?</h2>
          <p>
            You are Chief Strategy Officer. Each new hub would replicate April’s pilot economics. The board
            meets tomorrow. You can approve all three, run a limited pilot or reject expansion.
          </p>
          <p>
            {evidence[0]} {evidence[1]}
          </p>
          {select('Your initial decision', options, options.indexOf(s.first), (j) =>
            update({ first: options[j]! }),
          )}
          {field('What drives your choice? Name one assumption.', s.initial, (initial) =>
            update({ initial }),
          )}
          <p>
            Your first answer locks before the consultant memo appears. Progress stays in this tab. Use
            fictional information only.
          </p>
          {next('Lock judgement and open memo', !!s.first && !!s.initial.trim())}
        </section>
      )}
      {step >= 1 && step <= 11 && (
        <>
          <section>
            <h2>Consultant memo · simulated AI</h2>
            <p>“Approve all three hubs. Positive contribution makes expansion attractive.”</p>
            {step <= 10 && teaching('consultant')}
            <details open={step === 1}>
              <summary>Inspect the four exhibits</summary>
              {evidence.map((x, j) => (
                <p key={x}>
                  <b>E{j + 1}</b> · {x}
                </p>
              ))}
            </details>
            <details>
              <summary>Test monthly economics per hub</summary>
              {['Net revenue ₹', 'Variable cost ₹', 'Orders', 'Fixed costs ₹'].map((x, j) => (
                <label key={x}>
                  {x} · {inputs[j]?.toLocaleString('en-IN')}
                  <input
                    type="range"
                    min={0}
                    max={[150, 130, 65000, 2000000][j]}
                    step={[1, 1, 1000, 10000][j]}
                    value={inputs[j]}
                    onChange={(e) =>
                      update({ inputs: inputs.map((v, k) => (j === k ? Number(e.target.value) : v)) })
                    }
                  />
                </label>
              ))}
              <p aria-live="polite">
                Contribution {money(margin)} × {inputs[2]} orders less fixed costs = <b>{money(result)}</b>.
                Break-even{' '}
                {inputs[3] === 0
                  ? 'at zero orders'
                  : threshold === null
                    ? 'unreachable'
                    : threshold > 65000
                      ? 'outside capacity'
                      : threshold.toLocaleString('en-IN') + ' orders'}
                .
              </p>
              <button onClick={() => update({ inputs: base })}>Reset assumptions</button>
              <p>Experiments do not change the exhibits. Excludes acquisition, financing and tax.</p>
            </details>
          </section>
          {step <= 10 ? (
            <section>
              <h2>{claims[i]![0]}</h2>
              <p>
                Use Verified for direct support, Contradicted for direct conflict and Misleading for a
                distorted truth. Use Unsupported for a claimed measurement without support and Indeterminate
                for unresolved outcomes.
              </p>
              {select('Classification', labels, row[0]!, (j) => change(0, j))}
              {select(
                'Most relevant exhibit',
                ['E1 · Ledger', 'E2 · Finance', 'E3 · Growth', 'E4 · Market'],
                row[1]!,
                (j) => change(1, j),
              )}
              {field('How does the evidence bear on this claim?', note, (v) => {
                const a = [...notes];
                a[i] = v;
                update({ notes: a });
              })}
              {select(
                'Probability your classification is right',
                Array.from({ length: 11 }, (_, j) => j * 10 + '%'),
                row[2]! < 0 ? -1 : row[2]! / 10,
                (j) => change(2, j * 10),
              )}
              {teaching('mentor')}
              {step > 1 && (
                <button disabled={busy} onClick={() => move(step - 1)}>
                  Previous
                </button>
              )}
              {next(
                step === 10 ? 'Prepare decision' : 'Next claim',
                row.every((n) => n >= 0) && !!note.trim(),
              )}
            </section>
          ) : (
            <section>
              <h2>Defend your recommendation</h2>
              <p>
                You chose {s.first}. {s.initial}
              </p>
              <p>
                <b>Board challenge</b> · {challenge}
              </p>
              {select(
                'Final decision',
                options,
                options.indexOf(s.final),
                (j) => (tell(undefined), update({ final: options[j]! })),
              )}
              {field(
                'Cite an exhibit, answer the challenge and specify a trigger for changing course.',
                s.memo,
                (memo) => update({ memo }),
              )}
              {teaching('advocate')}
              <button disabled={busy} onClick={() => move(10)}>
                Review claims
              </button>
              {next('Lock decision and work unaided', !!s.final && !!s.memo.trim())}
            </section>
          )}
        </>
      )}
      {step === 12 && (
        <section>
          <h2>Independent task · Campus catering</h2>
          <p>
            A catering contract pays ₹120 per meal. Each meal costs ₹90 to produce. Monthly kitchen rent is
            ₹90,000. The college expects 2,500 meals a month and guarantees none.
          </p>
          {field(
            'Would you sign? Calculate the monthly result and propose a negotiation condition.',
            s.transfer,
            (transfer) => update({ transfer }),
          )}
          {next('Finish and see report', !!s.transfer.trim())}
        </section>
      )}
      {report && (
        <section>
          <h2>
            {s.first} → {s.final}
          </h2>
          <p>{s.initial}</p>
          <p>{s.memo}</p>
          <h3>Objective subtotal · {(report.accuracy + report.confidence).toFixed(1)} / 40</h3>
          <p>
            Classification {report.accuracy}/25 · Probability accuracy {report.confidence.toFixed(1)}/15 ·
            Primary exhibit matches {report.matched}/10.
          </p>
          <p>
            Each correct choice earns 2.5. Probability points equal 15 × (1 − mean squared error against 1 for
            correct and 0 otherwise). One case cannot establish stable calibration.
          </p>
          <p>
            Faculty review pending for evidence (25), reasoning (20) and decision (15). Discuss alternative
            readings with your instructor. This draft key is for practice.
          </p>
          <p>
            Assistance requests · {s.assistance.length} (
            {s.assistance.filter((x) => x.endsWith('live')).length} live). Transfer completed independently.
          </p>
          {teaching('reflection')}
          <h3>Transfer check</h3>
          <p>{s.transfer}</p>
          <p>
            ₹30 × 2,500 − ₹90,000 = −₹15,000. A minimum of 3,000 paid meals would cover rent at this margin.
          </p>
          {claims.map(([text, key, ref, why], j) => (
            <section key={text}>
              <b>
                {j + 1}. {text}
              </b>
              <p>
                You · {labels[rows[j]![0]!]} · E{rows[j]![1]! + 1} · {rows[j]![2]}% — {notes[j]}
              </p>
              <p>
                Key · {labels[key]} · E{ref + 1} · {why}
              </p>
            </section>
          ))}
          <button onClick={() => window.print()}>Print / save PDF</button>
        </section>
      )}
      <button
        className="reset"
        disabled={busy}
        onClick={() => {
          if (confirm('Erase this case and restart?')) {
            transition(s.step, 0);
            set(fresh);
            tell(undefined);
            window.scrollTo(0, 0);
          }
        }}
      >
        Clear session
      </button>
    </article>
  );
}
