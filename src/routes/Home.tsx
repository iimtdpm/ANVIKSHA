import { HeroTouchstone } from '../components/illustrations/HeroTouchstone';
import { Wordmark } from '../components/brand/Wordmark';
import { EvidenceCards } from '../components/landing/EvidenceCards';

// Hero and verified evidence cards. The other landing sections (brief §7.1) need dossier content and come in Phase 4.
export default function Home() {
  return (
    <>
      <section aria-labelledby="hero-heading" className="relative overflow-hidden">
        <span
          aria-hidden="true"
          className="font-deva pointer-events-none absolute -right-10 -top-24 select-none text-[22rem] leading-none text-ink/[0.03]"
        >
          अ
        </span>
        <div className="container-content grid items-center gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div>
            <h1 id="hero-heading" className="font-normal">
              <Wordmark size="lg" />
            </h1>
            <p className="font-display mt-6 text-xl text-ink md:text-2xl">
              The Managerial Judgement Lab for the AI Age
            </p>
            <p className="mt-3 text-base text-ink-soft">Investigate before you believe — or dismiss.</p>
          </div>
          <HeroTouchstone className="mx-auto w-full max-w-[480px]" />
        </div>
      </section>
      <EvidenceCards />
    </>
  );
}
