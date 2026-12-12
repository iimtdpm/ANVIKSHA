import { allVerified, NAME_SOURCES, type SourceId } from '../../content/sources';
import { SourceRef } from '../labels/SourceRef';

// Brief §7.1 "Why the name", dossier §4.1–4.2. Every sentence here cites S20–S23, so the section is shown only once
// those sources have been checked (brief §4). Kautilya's "lamp" verse is paraphrased with S21, never quoted (brief §4).

export function WhyTheName() {
  if (!allVerified(NAME_SOURCES)) return null;
  return (
    <section
      aria-labelledby="name-heading"
      id="why-the-name"
      className="border-t border-rule bg-basalt text-parchment"
    >
      <div className="on-dark container-content grid gap-10 py-16 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 id="name-heading" className="text-xl text-parchment md:text-2xl">
            Why the name
          </h2>
          <p lang="sa" className="font-deva mt-4 text-2xl text-gold">
            अन्वीक्षा
          </p>
          <p className="font-display mt-6 text-xl text-parchment">
            AI advice is testimony — and testimony must be tested.
          </p>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-parchment/90">
          <p>
            Kautilya&apos;s <em>Arthashastra</em> names four sciences: ānvīkṣikī (inquiry), the Vedas, vārtā
            (agriculture, cattle-breeding and trade) and daṇḍanīti (the science of government).{' '}
            <SourceOnDark id="S20" />
          </p>
          <p>
            He describes ānvīkṣikī, in paraphrase, as a lamp for every branch of knowledge, a means in all
            activities and a support of all duties. <SourceOnDark id="S21" /> Anvīkṣā, the act of that
            inquiry, means to look again before accepting.
          </p>
          <p>
            In the Nyāya school, verbal testimony (śabda) is one of the valid means of knowledge.{' '}
            <SourceOnDark id="S22" /> <em>Nyāya Sūtra</em> 1.1.7 defines it as{' '}
            <em lang="sa-Latn">āptopadeśaḥ śabdaḥ</em>: testimony is the instruction of a reliable person.{' '}
            <SourceOnDark id="S23" />
          </p>
          <p>
            Our interpretation, not a claim the tradition makes about machines: an AI memo is fluent testimony
            from a speaker with no first-hand knowledge of the firm. Its reliability has to be established
            claim by claim, against evidence and inference. That is what ANVIKSHA trains.
          </p>
        </div>
      </div>
    </section>
  );
}

function SourceOnDark({ id }: { id: SourceId }) {
  return (
    <span className="[&_a]:border-parchment/40 [&_a]:bg-basalt-2 [&_a]:text-parchment">
      <SourceRef id={id} />
    </span>
  );
}
