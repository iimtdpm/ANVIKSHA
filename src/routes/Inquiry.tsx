import { useState } from 'react';
export default function Inquiry({
  reason,
  claim,
  reflect = false,
}: {
  reason: string;
  claim: string;
  reflect?: boolean;
}) {
  const [busy, wait] = useState(false);
  const [reply, show] = useState('');
  const [scenario, scenarioSet] = useState('');
  const [input, remember] = useState('');
  async function ask() {
    wait(true);
    remember(reason);
    show('');
    scenarioSet('');
    try {
      const r = await fetch('/api/coach?mode=inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim,
          phase: reflect ? 'reflection' : 'challenge',
          reason: reason.slice(0, 800),
        }),
        signal: AbortSignal.timeout(11000),
      });
      const x = await r.json();
      if (!r.ok || !x.live) throw Error();
      scenarioSet(x.hypothetical || '');
      show(
        'Live AI · ' + x.model + ' · ' + x.version + ' · ' + x.source + ' — “' + x.focus + '” ' + x.message,
      );
    } catch {
      show(
        'Offline prompt · ' +
          (reflect
            ? 'Which exhibit would change your final decision?'
            : 'What would have to be true for the opposite judgement to hold?'),
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="my-3 rounded-xl border border-rule p-4">
      <button
        type="button"
        className="min-h-11 font-semibold underline disabled:opacity-60"
        disabled={busy || reason.trim().length < 5}
        onClick={ask}
      >
        {busy
          ? 'Checking your reasoning…'
          : reflect
            ? 'Ask AI for a reflection question'
            : 'Challenge my reasoning with AI'}
      </button>
      <p className="text-xs">
        Optional · Sends the claim ID and up to 800 characters of your reasoning to the AI provider. Omit
        personal details. No score change.
      </p>
      <p role="status" className="mt-2 font-medium">
        {input === reason && reply}
        {input === reason && scenario && (
          <span className="mt-2 block">
            <strong>Hypothetical · </strong>
            {scenario}
          </span>
        )}
      </p>
    </div>
  );
}
