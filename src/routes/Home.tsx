import { Link } from 'react-router';
import { HeroTouchstone } from '../components/illustrations/HeroTouchstone';
import { Wordmark } from '../components/brand/Wordmark';
import { EvidenceCards } from '../components/landing/EvidenceCards';
import { FailureModes } from '../components/landing/FailureModes';
import { Workflow } from '../components/landing/Workflow';
import { KasautiSection } from '../components/landing/KasautiSection';
import { WhyTheName } from '../components/landing/WhyTheName';
import { ForFaculty } from '../components/landing/ForFaculty';
import { SAMPLE_CASE_ID } from '../content/cases/ids';
import { usePageTitle } from '../lib/usePageTitle';

export default function Home() {
  usePageTitle('');
  return (
    <>
      <section aria-labelledby="hero-heading" className="relative overflow-hidden">
        <span
          aria-hidden="true"
          className="font-deva pointer-events-none absolute -right-10 -top-24 select-none text-[22rem] leading-none text-ink/[0.03]"
        >
          अ
        </span>
        <div className="container-content grid items-center gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <h1 id="hero-heading" className="font-normal">
              <Wordmark size="lg" />
            </h1>
            <p className="font-display mt-6 text-xl text-ink md:text-2xl">
              The Managerial Judgement Lab for the AI Age
            </p>
            <p className="mt-3 text-base text-ink-soft">Investigate before you believe — or dismiss.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/lab"
                className="inline-flex min-h-11 items-center rounded-lg bg-ink px-5 text-sm font-semibold text-parchment no-underline"
              >
                Start Quick-Commerce Paradox
              </Link>
              <Link
                to={`/play/${SAMPLE_CASE_ID}`}
                className="inline-flex min-h-11 items-center rounded-lg bg-ink px-5 text-sm font-semibold text-parchment no-underline hover:bg-ink-soft"
              >
                Try a case
              </Link>
              <Link
                to="/judges"
                className="inline-flex min-h-11 items-center rounded-lg border border-ink/30 bg-paper px-5 text-sm font-semibold no-underline hover:border-ink"
              >
                Judge&apos;s 5-minute tour
              </Link>
              <Link to="/studio" className="inline-flex min-h-11 items-center px-2 text-sm underline">
                For faculty
              </Link>
            </div>
          </div>
          <HeroTouchstone className="mx-auto w-full max-w-[480px]" />
        </div>
        <div className="container-content pb-16">
          <blockquote className="font-display max-w-4xl border-l-4 border-gold pl-5 text-lg leading-relaxed md:text-xl">
            In an era where Generative AI can produce convincing management advice in seconds, ANVIKSHA
            teaches future managers the one capability they cannot afford to outsource: the judgement to know
            when the machine is right, when it is wrong, and when neither the machine nor the available
            evidence provides a sufficient answer.
          </blockquote>
        </div>
      </section>
      <EvidenceCards />
      <FailureModes />
      <Workflow />
      <KasautiSection />
      <WhyTheName />
      <ForFaculty />
    </>
  );
}
