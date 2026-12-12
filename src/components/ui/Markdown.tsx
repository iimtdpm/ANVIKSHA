import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Raw HTML is never rendered: react-markdown ignores it unless rehype-raw is added, and it is not.
const components: Components = {
  // Focusable region so keyboard users can scroll a wide table on a narrow screen (WCAG 2.1.1).
  table: ({ children }) => (
    <div
      role="region"
      aria-label="Table"
      tabIndex={0}
      className="relative my-4 overflow-x-auto rounded-lg border border-rule"
    >
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-rule bg-parchment px-3 py-2 font-semibold">{children}</th>
  ),
  td: ({ children }) => <td className="border-b border-rule px-3 py-2 align-top tabular-nums">{children}</td>,
  p: ({ children }) => <p className="my-3">{children}</p>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-6">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-4 border-rule pl-4 italic text-ink-soft">{children}</blockquote>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
      {children}
    </a>
  ),
};

// For a sentence inside running text (a list item, a table cell): emphasis and links only, no block margins.
const inline: Components = { ...components, p: ({ children }) => <>{children}</> };

export function InlineMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={inline}>
      {children}
    </ReactMarkdown>
  );
}

export function Markdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <div className={`prose-reading ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
