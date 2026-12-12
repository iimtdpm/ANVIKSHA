type Props = { size?: 'sm' | 'lg'; onDark?: boolean };

// Accessible name is the Latin wordmark; the Devanagari line is decorative for screen readers.
export function Wordmark({ size = 'sm', onDark = false }: Props) {
  const latin = size === 'lg' ? 'text-3xl md:text-[4rem]' : 'text-lg';
  const deva = size === 'lg' ? 'text-lg md:text-xl' : 'text-xs';
  return (
    <span className="inline-flex flex-col leading-none">
      <span
        className={`font-display font-semibold tracking-[0.18em] ${latin} ${onDark ? 'text-parchment' : 'text-ink'}`}
      >
        ANVIKSHA
      </span>
      <span
        aria-hidden="true"
        lang="sa"
        className={`font-deva mt-1 ${deva} ${onDark ? 'text-gold' : 'text-gold-deep'}`}
      >
        अन्वीक्षा
      </span>
    </span>
  );
}
