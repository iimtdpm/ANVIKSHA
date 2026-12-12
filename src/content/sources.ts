import register from './sources.json';

export type SourceId =
  | 'S1'
  | 'S2'
  | 'S3'
  | 'S4'
  | 'S5'
  | 'S6'
  | 'S7'
  | 'S8'
  | 'S9'
  | 'S10'
  | 'S11'
  | 'S12'
  | 'S13'
  | 'S14'
  | 'S15'
  | 'S20'
  | 'S21'
  | 'S22'
  | 'S23';

/**
 * A Source Register entry (brief §10). `contentVerified` is the date on which the claims the app attributes to this
 * source were checked against the source itself (qa/source-verification.md), or null if they have not been.
 */
export type Source = { id: SourceId; citation: string; url: string; contentVerified: string | null };

// The Source Register: the only citations the app may show.
export const SOURCES = register as Source[];

export function getSource(id: SourceId): Source {
  const s = SOURCES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown source ${id}`);
  return s;
}

/** Brief §4: "If a source cannot be verified, do not show the claim." Every sourced claim is gated on this. */
export const isVerified = (id: SourceId) => getSource(id).contentVerified !== null;
export const allVerified = (ids: SourceId[]) => ids.every(isVerified);

/** The four sources behind "Why the name" (dossier §4.1–4.2). The section shows only once all four are checked. */
export const NAME_SOURCES: SourceId[] = ['S20', 'S21', 'S22', 'S23'];
