import { Link } from 'react-router';

export function ForFaculty() {
  return (
    <section aria-labelledby="faculty-heading" id="for-faculty" className="border-t border-rule bg-paper">
      <div className="container-content grid gap-8 py-16 md:grid-cols-2">
        <div>
          <h2 id="faculty-heading" className="text-xl md:text-2xl">
            For faculty
          </h2>
          <p className="mt-3 max-w-prose text-ink-soft">
            You own the truth. GenAI drafts; you approve every claim before a case can reach students; code
            scores against your key.
          </p>
          <p className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/studio"
              className="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-parchment no-underline"
            >
              Open the Case Studio
            </Link>
            <Link
              to="/teaching-note"
              className="inline-flex min-h-11 items-center rounded-lg border border-ink/30 px-4 text-sm font-medium no-underline"
            >
              Read the teaching note
            </Link>
          </p>
        </div>
        <ul className="grid gap-4 text-sm">
          <li className="card p-5">
            <p className="font-semibold">Case Studio</p>
            <p className="mt-1 text-ink-soft">
              Author the brief and exhibits, tag each exhibit strong or weak, set the claim mix, and check the
              key against the publishing rules and the exhibit figures. Publishing stays locked until every
              claim carries your name and the date.
            </p>
          </li>
          <li className="card p-5">
            <p className="font-semibold">Debrief dashboard</p>
            <p className="mt-1 text-ink-soft">
              See which claims fooled the class, outcome by outcome, with a projector-ready debrief view and a
              queue for confirming the 45 rubric points.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
