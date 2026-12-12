import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Search } from 'lucide-react';
import type { Exhibit } from '../../domain/case';
import { askEvidence, buildIndex, type Answer } from '../../domain/retrieval';
import { Markdown } from '../ui/Markdown';
import { Button } from '../ui/Button';
import { CredibilityBadge } from './CredibilityBadge';

type Props = {
  exhibits: Exhibit[];
  queriesLeft: number;
  history: { question: string; answer: Answer }[];
  onAsk: (question: string, answer: Answer) => void;
  idPrefix?: string;
  heading?: string;
};

export function EvidenceRoom({
  exhibits,
  queriesLeft,
  history,
  onAsk,
  idPrefix = 'ev',
  heading = 'Evidence Room',
}: Props) {
  const [active, setActive] = useState(exhibits[0]?.id ?? '');
  const [question, setQuestion] = useState('');
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const index = useMemo(() => buildIndex(exhibits), [exhibits]);
  const current = exhibits.find((e) => e.id === active);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = exhibits.length;
    const next =
      e.key === 'ArrowRight'
        ? (i + 1) % n
        : e.key === 'ArrowLeft'
          ? (i - 1 + n) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    const id = exhibits[next]!.id;
    setActive(id);
    tabs.current[id]?.focus();
  };

  const ask = () => {
    const q = question.trim();
    if (!q || queriesLeft <= 0) return;
    onAsk(q, askEvidence(index, q));
    setQuestion('');
  };

  const last = history[history.length - 1];

  return (
    <section aria-labelledby={`${idPrefix}-title`} className="card flex flex-col">
      <h3 id={`${idPrefix}-title`} className="border-b border-rule px-5 pt-4 pb-3 text-lg">
        {heading}
      </h3>

      <form
        className="border-b border-rule px-5 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <label htmlFor={`${idPrefix}-ask`} className="text-sm font-semibold">
          Ask the evidence
        </label>
        <p className="text-xs text-muted" id={`${idPrefix}-ask-help`}>
          Matches the words of your question against the exhibits and returns up to three sentences quoted word
          for word. {queriesLeft} of 5 questions left.
        </p>
        <div className="mt-2 flex gap-2">
          <input
            id={`${idPrefix}-ask`}
            value={question}
            maxLength={200}
            disabled={queriesLeft <= 0}
            onChange={(e) => setQuestion(e.target.value)}
            aria-describedby={`${idPrefix}-ask-help`}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-ink/30 bg-paper px-3 text-sm"
          />
          <Button type="submit" disabled={queriesLeft <= 0 || !question.trim()}>
            <Search aria-hidden="true" className="size-4" />
            Ask
          </Button>
        </div>
        <div aria-live="polite" className="mt-3 text-sm">
          {last &&
            (last.answer.found ? (
              <ol className="space-y-2">
                {last.answer.quotes.map((q, i) => (
                  <li key={i} className="rounded-md bg-parchment px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setActive(q.exhibitId)}
                      className="mr-2 rounded border border-ink/25 px-1.5 text-xs font-semibold"
                      aria-label={`Open exhibit ${q.exhibitId}`}
                    >
                      {q.exhibitId}
                    </button>
                    {/^["“‘']/.test(q.text) ? <span>{q.text}</span> : <q>{q.text}</q>}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="rounded-md bg-parchment px-3 py-2">
                <p className="font-medium">Not in the evidence.</p>
                <p className="mt-1 text-xs text-muted">
                  No sentence matched your words closely enough. Try other words, or read the exhibits below.
                </p>
              </div>
            ))}
        </div>
      </form>

      <div role="tablist" aria-label="Exhibits" className="flex flex-wrap gap-1 px-5 pt-4">
        {exhibits.map((e, i) => (
          <button
            key={e.id}
            ref={(el) => {
              tabs.current[e.id] = el;
            }}
            role="tab"
            type="button"
            id={`${idPrefix}-tab-${e.id}`}
            aria-selected={active === e.id}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active === e.id ? 0 : -1}
            onClick={() => setActive(e.id)}
            onKeyDown={(k) => onTabKey(k, i)}
            className={`min-h-11 min-w-11 rounded-md border px-2.5 text-xs font-semibold ${
              active === e.id
                ? 'border-ink bg-ink text-parchment'
                : 'border-rule bg-paper text-ink hover:border-ink/40'
            }`}
          >
            {e.id}
          </button>
        ))}
      </div>
      {current && (
        <div
          role="tabpanel"
          id={`${idPrefix}-panel`}
          aria-labelledby={`${idPrefix}-tab-${current.id}`}
          tabIndex={0}
          className="px-5 pt-3 pb-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-sans text-sm font-semibold">
              {current.id}. {current.title}
            </h3>
            <CredibilityBadge level={current.credibility} />
          </div>
          <Markdown className="text-sm">{current.body_md}</Markdown>
        </div>
      )}
    </section>
  );
}
