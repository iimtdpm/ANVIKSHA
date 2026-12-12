import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';

/** Reading-page frame for the content pages (About, teaching note, AI transparency, concept note). */
export function Page({
  eyebrow,
  title,
  intro,
  toc,
  actions,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  toc?: { id: string; label: string }[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  useHashScroll();
  return (
    <article className="container-content py-12">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold text-muted">{eyebrow}</p>
        <h1 className="mt-1 text-2xl md:text-3xl">{title}</h1>
        {intro && <div className="mt-4 text-base text-ink-soft">{intro}</div>}
        {actions && <div className="no-print mt-5 flex flex-wrap gap-3">{actions}</div>}
      </header>
      <div className={toc ? 'mt-10 gap-10 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]' : 'mt-10'}>
        {toc && (
          <nav aria-label="On this page" className="no-print mb-8 lg:mb-0">
            <ul className="space-y-1 text-sm lg:sticky lg:top-6">
              {toc.map((t) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    className="block rounded px-2 py-1.5 text-ink no-underline hover:bg-rule/60"
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="min-w-0 space-y-14">{children}</div>
      </div>
    </article>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-6">
      <h2 id={`${id}-h`} className="text-xl">
        {title}
      </h2>
      <div className="prose-reading mt-4 max-w-4xl space-y-4">{children}</div>
    </section>
  );
}

export function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="mt-6 text-lg">{title}</h3>
      {children}
    </div>
  );
}

/**
 * A data table. From 640 px up it is a table in a focusable scroll region, so it never forces the page to
 * scroll sideways; on a phone each row becomes a card of heading–value pairs, so prose is not cut off at the
 * edge. Only one of the two is displayed at a time, so assistive technology meets the content once.
 */
export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <>
      <ul aria-label={caption} className="space-y-3 sm:hidden">
        {rows.map((r, i) => (
          <li key={i} className="rounded-lg border border-rule bg-paper p-4 text-sm">
            <dl className="space-y-2">
              {r.map((c, j) => (
                <div key={j}>
                  <dt className="text-xs font-semibold text-ink-soft">{head[j]}</dt>
                  <dd className="mt-0.5">{c}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <TableRegion caption={caption} head={head} rows={rows} />
    </>
  );
}

function TableRegion({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className="relative hidden overflow-x-auto rounded-lg border border-rule bg-paper sm:block"
    >
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-parchment">
            {head.map((h) => (
              <th key={h} scope="col" className="border-b border-rule px-3 py-2 text-xs font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="align-top">
              {r.map((c, j) => (
                <td key={j} className="border-b border-rule/70 px-3 py-2">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Pages load lazily, so when a link such as /about#sources arrives the section is not yet in the DOM for the
 * router's own scroll handling. Once the page has rendered, scroll to the section the hash names.
 */
function useHashScroll() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
}
