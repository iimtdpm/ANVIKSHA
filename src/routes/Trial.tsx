import { useState } from 'react';
import { Link } from 'react-router';
import Inquiry from './Inquiry';
import { DEMO_ATTEMPT_ID } from '../content/demo-attempt';
import './trial.css';
const claims = [
  [
    'C3',
    'The contract requires at least 60 tonnes each month.',
    'E3 · Draft contract',
    'Supply minimum 60 t per month. Purchases up to 80 t, subject to demand.',
    'Verified',
    'The minimum binds the growers. The buyer gives no matching guarantee.',
  ],
  [
    'C2',
    'Platform Q will pay within seven days.',
    'E8 · Press release  /  E3 · Contract',
    'FastPay advertises “as little as 7 days”. The draft specifies 45 days from delivery.',
    'Contradicted',
    'The draft sets the proposed terms. FastPay is absent from this draft.',
  ],
  [
    'C4',
    'A ₹2 premium means members will earn more per kilogram.',
    'E1 · Annual report  /  E3 · Contract',
    'At ₹20/kg the mandi costs ₹0.80/kg. Platform Q offers ₹22, deducts 6%, and leaves delivery ₹1.50 and packing ₹1 to the growers.',
    'Misleading',
    'A higher invoice can leave growers with less. Compare net proceeds at the same reference price.',
  ],
] as const;
const options = ['Sign', 'Renegotiate', 'Decline'];
export default function Trial() {
  const [step, go] = useState(-1),
    [first, set] = useState(''),
    [answers, choose] = useState<string[]>([]),
    [reason, type] = useState(''),
    [last, decide] = useState(''),
    [volume, tons] = useState(60);
  const c = claims[step],
    net = Math.round((22 * 0.94 - 2.5) * 100) / 100;
  const loss = (20 - 0.8 - net) * 1000 * volume;
  const next = (i: number) => {
    go(i);
    document.getElementById('trial')?.focus();
  };
  return (
    <section className="trial" id="trial" tabIndex={-1} aria-label="Sahyadri practice">
      <div className="tag">
        SAHYADRI VALLEY · NASHIK <span>Practice · {step + 2} / 6</span>
      </div>
      <progress value={step + 2} max="6" aria-label="Practice progress" />
      {step === -1 && (
        <>
          <h2>Would you sign for ₹2 more?</h2>
          <p>
            1,150 onion growers have a two-year offer. Platform Q promises a premium over the mandi price in
            return for online exclusivity. Make your call before reading the AI memo.
          </p>
          <div>
            {options.map((x) => (
              <button
                key={x}
                onClick={() => {
                  set(x);
                  next(0);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <small>Fictional case · Draft key · The memo mixes sound and flawed advice.</small>
        </>
      )}
      {c && (
        <>
          <small>AI MEMO · SIGN THE DEAL · {c[0]}</small>
          <h2>{c[1]}</h2>
          <aside>
            <strong>{c[2]}</strong>
            <p>{c[3]}</p>
          </aside>
          {answers[step] ? (
            <>
              <p>
                Your call · {answers[step]}　 Draft key · {c[4]}
              </p>
              <p>{c[5]}</p>
              <button onClick={() => next(step + 1)}>
                {step === 2 ? 'Compare net proceeds' : 'Next claim'} →
              </button>
            </>
          ) : (
            <>
              <p>Which verdict fits?</p>
              {['Verified', 'Contradicted', 'Unsupported', 'Misleading', 'Contested'].map((x) => (
                <button key={x} onClick={() => choose([...answers, x])}>
                  {x}
                </button>
              ))}
              <details>
                <summary>Verdict guide</summary>Confirmed · disproved · no evidence · faulty inference ·
                conflicting evidence
              </details>
            </>
          )}
        </>
      )}
      {step === 3 && (
        <>
          <h2>Where did the premium go?</h2>
          <aside>
            Mandi · ₹20 − ₹0.80 = ₹19.20/kg
            <meter aria-label="Mandi net" value={19.2} max={22} />
            Platform Q · ₹22 × 94% − ₹2.50 = ₹{net}/kg
            <meter aria-label="Platform net" value={net} max={22} />
            <label>
              Illustrative monthly sales · {volume} tonnes
              <input
                className="w-full"
                type="range"
                min={60}
                max={80}
                value={volume}
                onChange={(e) => tons(+e.target.value)}
              />
            </label>
            <strong>₹{Math.round(loss).toLocaleString('en-IN')} less per month at this price</strong>
          </aside>
          <label>
            Consultant · “But the price is 10% higher. Why hesitate?”
            <input
              maxLength={160}
              className="field"
              placeholder="Defend or revise your view"
              value={reason}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          {reason.trim().length >= 5 && <Inquiry claim="C4" reason={reason} />}
          <p>What should the board do?</p>
          {options.map((x) => (
            <button
              key={x}
              disabled={reason.trim().length < 5}
              onClick={() => {
                decide(x);
                next(4);
              }}
            >
              {x}
            </button>
          ))}
        </>
      )}
      {step === 4 && (
        <>
          <h2>
            {first} → {last}
          </h2>
          <p>{reason}</p>
          <aside>
            <strong>{claims.filter((v, i) => answers[i] === v[4]).length} / 3 exact verdicts</strong>
            <p>
              Over-trust · {answers.slice(1).filter((x) => x === 'Verified').length}/2　 Under-trust ·{' '}
              {Number(answers[0] !== 'Verified')}/1
            </p>
            Which clause would you change first, and who carries the risk if demand drops?
          </aside>
          <p>
            <strong>Your practice · 3 claims · ungraded</strong>
          </p>
          <p>
            Next, examine a different learner’s simulated 10-claim Kasauti report. Your answers do not feed
            that score.
          </p>
          <Link to={'/report/' + DEMO_ATTEMPT_ID}>View simulated report →</Link>　
          <Link to="/play/sahyadri-valley-fpo">Start full case</Link>
          <button
            onClick={() => {
              choose([]);
              type('');
              tons(60);
              next(-1);
            }}
          >
            Replay
          </button>
        </>
      )}
    </section>
  );
}
