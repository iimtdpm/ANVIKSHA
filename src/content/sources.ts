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
export type Source = { id: SourceId; citation: string; url: string };

// The Source Register (brief §10): the only citations the app may show.
export const SOURCES = register as Source[];

export function getSource(id: SourceId): Source {
  const s = SOURCES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown source ${id}`);
  return s;
}
