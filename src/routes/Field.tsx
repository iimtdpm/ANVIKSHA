import { download } from '../lib/download';
import Transfer from './Transfer';
import { adjusted, exclusions } from './ReviewTools';
import { Link } from 'react-router';
import { useState } from 'react';
import { useAttempts } from '../state/attempts';
import { BUNDLED_CASES } from '../content/cases';
import { scoreFor } from '../domain/scoring';
import './field.css';

import Signal from './Signal';
import { ArrowRight, ArrowUpRight, Sprout, Factory, Boxes, Sparkles, Timer } from 'lucide-react';
const ids = ['sahyadri-valley-fpo', 'tiruppur'];
export default function Field() {
  const [code, setCode] = useState(() => sessionStorage.getItem('seminar') || '');
  const attempts = useAttempts((s) => s.attempts);
  const order = code.endsWith('-B') ? [1, 0] : [0, 1];
  const results = order.map((i) => {
    const a = Object.values(attempts)
      .filter(
        (a) => a.caseId === ids[i] && a.submittedAt && !a.synthetic && a.classCode === (code || 'JUDGE-DEMO'),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    return a && { a, d: scoreFor(adjusted(BUNDLED_CASES[i]!, exclusions(ids[i])), a).diagnostics };
  });
  return (
    <section className="launch container-content">
      <div className="introAI">
        <Signal />
        <div className="pitch">
          <small>
            <span /> AI judgement lab
          </small>
          <h1>
            Would you
            <br /> <em>trust this AI?</em>
          </h1>
          <p>Audit AI advice. Test the evidence. Defend your decision.</p>
          <div className="launchActions">
            <Link to={'/play/' + ids[order[0]!]}>
              Start {order[0] ? 'Tiruppur' : 'Sahyadri'} <ArrowRight size={18} />
            </Link>
            <Link to="/judges">
              <Sparkles size={17} /> 5-minute demo
            </Link>
          </div>
        </div>
      </div>
      {localStorage.getItem('anviksha:v1:attempts') && (
        <details className="my-4">
          <summary>Earlier case data · saved on this device</summary>
          <p>
            Revision 2 uses new evidence rules and updated exhibits. Older responses remain separate to avoid
            changing grades. Keep your archive private.
          </p>
          <button
            className="underline"
            onClick={() =>
              download(
                'earlier-attempts.json',
                localStorage.getItem('anviksha:v1:attempts') || '{}',
                'application/json',
              )
            }
          >
            Download earlier local records
          </button>
        </details>
      )}
      <div className="seminar">
        <h2>Case library</h2>
        <label>
          Class code (local){' '}
          <input
            placeholder="Optional"
            maxLength={20}
            value={code}
            onChange={(e) => {
              const v = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
              sessionStorage.setItem('seminar', v);
              setCode(v);
            }}
          />
        </label>
      </div>
      <div className="caseGrid">
        {[...order, 2].map((i, n) => {
          const Icon = [Sprout, Factory, Boxes][i]!;
          return (
            <Link key={i} data-case={i} to={i === 2 ? '/lab' : '/play/' + ids[i]}>
              <div>
                <span className="caseIcon">
                  <Icon size={23} />
                </span>
                <small>{['Strategy', 'Operations', 'Finance'][i]}</small>
                <ArrowUpRight className="jump" size={20} />
              </div>
              <h3>{['Sahyadri Valley FPO', 'The Tiruppur Order', 'Quick-Commerce Paradox'][i]}</h3>
              <p>{['Sign an exclusive deal?', 'Take the rush order?', 'Open three more hubs?'][i]}</p>
              <div className="caseTime">
                <Timer size={14} />
                {i === 2 ? 'Separate finance exercise' : '40 min · Round ' + (n + 1)}
              </div>
              <svg viewBox="0 0 170 96" aria-hidden="true">
                {Array.from({ length: 20 }, (_, k) => (
                  <path
                    key={k}
                    d={
                      i === 0
                        ? `M0 100 Q70 ${30 + k * 5} 92 ${72 - k * 2} T180 ${44 + k * 2}`
                        : i === 1
                          ? `M0 100 C80 ${140 - k * 6} 80 ${-40 + k * 6} 180 72`
                          : `M0 110 L65 ${65 + k * 2} L96 ${79 + k} L170 ${6 + k * 3}`
                    }
                  />
                ))}
              </svg>
            </Link>
          );
        })}
      </div>
      <div className="toolRow">
        <Link to="/dashboard/sahyadri-valley-fpo">Dashboard</Link>
        <Link to="/teaching-note">Teaching guide</Link>
        <Link to="/studio">Faculty tools</Link>
      </div>
      <details open={results.some(Boolean)}>
        <summary>Compare rounds</summary>
        <p>
          Use a shared code ending in -A for Sahyadri first or -B for Tiruppur first. Set it before starting a
          new attempt. One learner per browser profile. Codes group work locally and do not sync devices.
          Debrief between cases.
        </p>
        {results.map(
          (r, n) =>
            r && (
              <p key={n}>
                <Link to={'/report/' + r.a.id}>Round {n + 1} report</Link> · Over-trust {r!.d.overTrust.n}/
                {r!.d.overTrust.d} · Under-trust {r!.d.underTrust.n}/{r!.d.underTrust.d} · Confidence gap{' '}
                {Math.round(100 * r!.d.gap)} pp
              </p>
            ),
        )}
        {results[0] && results[1] && (
          <p>
            Change in appropriate reliance, round 2 minus round 1:{' '}
            {Math.round(
              100 *
                results.reduce(
                  (sum, r, i) => sum + (i ? 1 : -1) * (1 - (r!.d.overTrust.n + r!.d.underTrust.n) / r!.d.n),
                  0,
                ),
            )}{' '}
            percentage points. Latest submissions for this code. Different cases may differ in difficulty.
            This comparison cannot establish a learning effect.
          </p>
        )}
      </details>
      <Transfer key={code} code={code} count={results.filter(Boolean).length} />
    </section>
  );
}
