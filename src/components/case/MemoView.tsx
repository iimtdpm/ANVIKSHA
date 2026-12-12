import { Children, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot } from 'lucide-react';

type Props = { memo: string; selected?: string; onSelect?: (claimId: string) => void };

// The AI consultant's memo, with each [Cn] marker rendered as a numbered, clickable claim chip.
export function MemoView({ memo, selected, onSelect }: Props) {
  const chips = (children: ReactNode) =>
    Children.map(children, (child) => {
      if (typeof child !== 'string') return child;
      return child.split(/(\[C\d+\])/g).map((part, i) => {
        const m = /^\[(C\d+)\]$/.exec(part);
        if (!m) return part;
        const id = m[1]!;
        const isSel = selected === id;
        return (
          <button
            key={`${id}-${i}`}
            type="button"
            onClick={() => onSelect?.(id)}
            aria-pressed={isSel}
            aria-label={`Claim ${id}`}
            className={`mx-0.5 inline-flex min-h-7 items-center rounded-md border px-1.5 align-baseline font-sans text-[0.8125rem] font-semibold transition-shadow ${
              isSel
                ? 'border-gold-deep bg-gold-pale text-ink shadow-[0_0_0_4px_rgba(201,162,39,0.35)]'
                : 'border-ink/25 bg-parchment text-ink hover:border-gold-deep'
            }`}
          >
            {id}
          </button>
        );
      });
    });
  return (
    <article className="card overflow-hidden" aria-label="AI-generated memo">
      <header className="flex items-center gap-2 border-b border-rule bg-basalt px-5 py-3 text-xs text-parchment">
        <Bot aria-hidden="true" className="size-4 text-gold" />
        <span>AI-generated memo. Treat every claim as testimony to be tested.</span>
      </header>
      <div className="prose-reading px-6 py-5 font-display text-[1.0625rem] leading-8">
        <ReactMarkdown
          components={{
            p: ({ children }) => <p className="my-3">{chips(children)}</p>,
            li: ({ children }) => <li>{chips(children)}</li>,
          }}
        >
          {memo}
        </ReactMarkdown>
      </div>
    </article>
  );
}
