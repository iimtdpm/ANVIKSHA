/**
 * Full-height placeholder while a page or a new attempt loads, so the footer does not jump up into view and back
 * down again (layout shift).
 */
export function Loading() {
  return <p className="container-content min-h-[100svh] py-16 text-sm text-ink-soft">Loading…</p>;
}
