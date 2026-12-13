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
  const [prediction, predict] = useState('');
  const [confidence, rate] = useState([60, 60, 60]);
  const hits = claims.filter((v, i) => answers[i] === v[4]).length;
  const mean = Math.round(confidence.reduce((a, b) => a + b) / 3);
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
                You chose {answers[step]} at {confidence[step]}% confidence. Draft key · {c[4]}
              </p>
              <p>{c[5]}</p>
              <button onClick={() => next(step + 1)}>
                {step === 2 ? 'Compare net proceeds' : 'Next claim'} →
              </button>
            </>
          ) : (
            <>
              <label>
                Confidence in your verdict · {confidence[step]}%
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={10}
                  value={confidence[step]}
                  onChange={(e) => rate(confidence.map((v, i) => (i === step ? Number(e.target.value) : v)))}
                />
              </label>
              <p>Which verdict fits?</p>
              {['Verified', 'Contradicted', 'Unsupported', 'Misleading', 'Contested'].map((x) => (
                <button key={x} onClick={() => choose([...answers, x])}>
                  {x}
                </button>
              ))}
              <details>
                <summary>Verdict guide</summary>
                <ul>
                  {[
                    'Verified — the evidence supports it.',
                    'Contradicted — the record disproves it.',
                    'Unsupported — no record addresses it.',
                    'Misleading — the facts do not justify the conclusion.',
                    'Contested — credible sources disagree.',
                  ].map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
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
          <p>
            What should the board do?{' '}
            {reason.trim().length < 5 && <small>Enter at least five characters above to continue.</small>}
          </p>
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
            <strong>{hits} / 3 exact verdicts</strong>
            <p>
              Over-trust · {answers.slice(1).filter((x) => x === 'Verified').length}/2 · Under-trust ·{' '}
              {Number(answers[0] !== 'Verified')}/1
            </p>
            <p>
              Mean confidence {mean}% · Accuracy {Math.round((hits * 100) / 3)}%. Three claims give only a
              snapshot.
            </p>
            {hits < 3 ? (
              claims.map((v, i) =>
                answers[i] === v[4] ? null : (
                  <p key={v[0]}>
                    <strong>
                      {v[0]} · {answers[i]} → {v[4]}
                    </strong>{' '}
                    {v[5]}
                  </p>
                ),
              )
            ) : (
              <p>You kept the supply minimum, challenged the payment promise and checked the net price.</p>
            )}
          </aside>
          <aside>
            <strong>Try a new offer · ungraded</strong>
            <p>
              Suppose the buyer raises the premium to ₹3/kg. The mandi price stays at ₹20. Commission is 6% of
              the new invoice. Delivery and packing still cost ₹2.50/kg. Which channel pays more after costs?
            </p>
            {['Platform Q', 'Same net price', 'Mandi'].map((x) => (
              <button
                key={x}
                aria-pressed={prediction === x}
                disabled={!!prediction}
                onClick={() => predict(x)}
              >
                {x}
              </button>
            ))}
            <div role="status">
              {prediction && (
                <>
                  <p>
                    You chose {prediction}.{' '}
                    {prediction === 'Mandi' ? 'Correct.' : 'Check the commission on the higher price.'} The
                    mandi still pays ₹0.08/kg more.
                  </p>
                  <p>
                    Platform Q · ₹23 × 0.94 − ₹2.50 = ₹19.12/kg
                    <br />
                    Mandi · ₹20 − ₹0.80 = ₹19.20/kg
                  </p>
                  <p>Even if the price gap closes, who carries the risk if demand drops?</p>
                </>
              )}
            </div>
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
              predict('');
              rate([60, 60, 60]);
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
