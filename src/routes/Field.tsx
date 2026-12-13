import Transfer from './Transfer';
import { adjusted, exclusions } from './ReviewTools';
import { Link } from 'react-router';
import { useState } from 'react';
import { useAttempts } from '../state/attempts';
import { BUNDLED_CASES } from '../content/cases';
import { scoreFor } from '../domain/scoring';
import './field.css';

function Landscape() {
  return (
    <svg
      viewBox="0 0 620 470"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Onion fields at sunset beneath the hills of Nashik"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#eb8757" />
          <stop offset=".57" stopColor="#ffe2a3" />
        </linearGradient>
        <pattern id="hatch" width="4" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1H4" stroke="#fff8c7" opacity=".32" />
        </pattern>
      </defs>
      <path fill="url(#sky)" d="M0 0H620V470H0z" />
      <circle cx="382" cy="144" r="101" fill="#fff0b3" />
      <path fill="#b95d41" d="M0 157L137 85L211 137L270 114L430 215L620 105V320H0Z" />
      <path fill="#79444a" d="M0 207L205 165L323 210L535 125L620 171V310H0Z" />
      <path fill="#47786b" d="M0 130Q162 165 328 244L620 177V470H0Z" />
      <path fill="url(#hatch)" d="M0 130Q162 165 328 244L620 177V470H0Z" />
      <path fill="#163f39" d="M0 211Q332 303 620 190V470H0Z" />
      {[64, 96, 120, 515, 541].map((x, i) => (
        <ellipse key={x} cx={x} cy="213" rx="12" ry={38 + (i % 3) * 11} fill="#143931" />
      ))}
      <path fill="#ffe6af" d="M138 247V209L176 182L210 207H254V247Z" />
      <path fill="#a53e32" d="M126 212L173 177H222L265 211H206L173 188L141 212Z" />
      <path fill="#163f39" d="M165 248V220H181V248M211 222H232V235H211Z" />
      {Array.from({ length: 21 }, (_, i) => (
        <path
          key={i}
          fill={['#ebac4f', '#89a76a', '#d56745'][i % 3]}
          d={`M${245 + i * 6} 263 Q${20 + i * 33} 335 ${-500 + i * 85} 490 h49 Q${45 + i * 33} 335 ${249 + i * 6} 263`}
        />
      ))}
      <path fill="#123834" d="M0 285Q173 410 620 405V470H0Z" />
      {[385, 482, 563].map((x, i) => (
        <g key={x} transform={`translate(${x} ${410 - (i % 2) * 44}) rotate(${i * 20 - 20})`}>
          <path d="M0 -24Q-28 -70 -18 -115Q-2 -94 0 -54Q10 -128 29 -134L8 -21" fill="#8fb26e" />
          <path
            fill={i === 1 ? '#f0b374' : '#c85655'}
            d="M0 -61C-8 -30 -59 -41 -59 6A59 46 0 0 0 59 6C59 -35 15 -24 0 -61"
          />
          {[-1, 1].map((n) => (
            <path key={n} d={`M0 -43 Q${n * 58} 10 0 48`} stroke="#ffcf92" strokeWidth="3" fill="none" />
          ))}
        </g>
      ))}
      <path
        d="M100 55q14 -4 24 9q9 -16 25 -17M170 81q11 -4 19 6q7 -12 19 -12"
        stroke="#123834"
        strokeWidth="4"
        fill="none"
      />
    </svg>
  );
}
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
    <section className="orchard container-content">
      <div className="cover">
        <div>
          <small>PromptEd 2026 &nbsp; / &nbsp; Judgement lab</small>
          <h1>ANVIKSHA</h1>
          <p>The Managerial Judgement Lab for the AI Age</p>
          <h2>Investigate before you believe — or dismiss.</h2>
          <Link to={'/play/' + ids[order[0]!]}>Start {order[0] ? 'Tiruppur' : 'Sahyadri'} &nbsp; →</Link>
          <Link to="/judges">Judge’s tour</Link>
        </div>
        <Landscape />
      </div>
      <div className="seminar">
        <h2>Choose your case</h2>
        <label>
          Class code{' '}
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
      <div className="library">
        {order.map((i, n) => (
          <Link key={i} to={'/play/' + ids[i]}>
            <small>Round 0{n + 1} · 40 min</small>
            <h3>{i ? 'The Tiruppur Order' : 'Sahyadri Valley FPO'} →</h3>
            <p>
              {i
                ? 'Can a mill afford to take a rush order for 10,000 shirts?'
                : 'Should 1,150 growers commit to an exclusive buyer for two years?'}
            </p>
          </Link>
        ))}
        <Link to="/lab">
          <small>Decision lab · Transfer</small>
          <h3>Quick-Commerce Paradox →</h3>
          <p>Challenge a growth proposal and tackle a fresh decision without AI.</p>
        </Link>
      </div>
      <div className="tools">
        <Link to="/studio">Faculty studio</Link>
        <Link to="/dashboard/sahyadri-valley-fpo">Class dashboard</Link>
        <Link to="/teaching-note">Teaching guide</Link>
        {!__SINGLE_FILE__ && <a href="/assets/loom/index.html">12-minute mill exercise</a>}
      </div>
      <details open={results.some(Boolean)}>
        <summary>Compare rounds &amp; plan a class</summary>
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
