import { aggregateClass, scoreAttempt, type ClassSummary, type ScoreResult } from '../engine/kasauti-scoring';
import type { Attempt } from '../state/attempts';
import type { Case } from './case';
import { toEngineResponse } from './scoring';
import { simulateClass } from './simulate-class';

// Data for the faculty dashboard (brief §7.5). Every number comes from scoreAttempt and aggregateClass; this module
// only chooses which attempts go in and formats the export.

export type DataSource = 'class' | 'simulated';

export const SIMULATED_LABEL = 'SIMULATED — not student data';

export type ClassRow = {
  id: string;
  alias: string;
  submittedAt?: string;
  result: ScoreResult;
  attempt?: Attempt;
};

/** Submitted attempts by real students in this browser. Synthetic demo attempts are excluded from class figures. */
export function classRows(kase: Case, attempts: Attempt[]): ClassRow[] {
  return attempts
    .filter((a) => a.caseId === kase.id && a.submittedAt && !a.synthetic)
    .sort((a, b) => (a.submittedAt! < b.submittedAt! ? -1 : 1))
    .map((a) => ({
      id: a.id,
      alias: a.alias,
      submittedAt: a.submittedAt,
      attempt: a,
      result: scoreAttempt(kase, toEngineResponse(kase, a)),
    }));
}

export function simulatedRows(kase: Case): ClassRow[] {
  return simulateClass(kase).map((s, i) => ({
    id: `sim-${i + 1}`,
    alias: s.alias,
    result: scoreAttempt(kase, s.response),
  }));
}

export function summarise(kase: Case, rows: ClassRow[]): ClassSummary | null {
  return rows.length
    ? aggregateClass(
        kase,
        rows.map((r) => r.result),
      )
    : null;
}

/** Percent for display. A small epsilon keeps exact halves (62.5) from rounding down through float error. */
export const pct = (x: number) => Math.round(x * 100 + 1e-9);

// ---------- CSV ----------

// Spreadsheet formula injection: a cell that starts with = + - @ (or a tab/CR) is prefixed with a quote.
function cell(v: unknown): string {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(head: string[], rows: unknown[][]): string {
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

const sourceLabel = (source: DataSource) =>
  source === 'simulated' ? SIMULATED_LABEL : 'This class (browser)';
const round2 = (x: number | null | undefined) =>
  x === null || x === undefined ? '' : Math.round(x * 100) / 100;

export function attemptsCsv(kase: Case, rows: ClassRow[], source: DataSource): string {
  return toCsv(
    [
      'data_source',
      'case_id',
      'attempt',
      'alias',
      'submitted_at',
      'automatic_55',
      'assisted_45',
      'assisted_status',
      'total_100',
      'level',
      'reliance_profile',
      'accuracy',
      'mean_confidence',
      'brier',
      'traps_passed',
      'traps_total',
    ],
    rows.map(({ id, alias, submittedAt, result: r }) => [
      sourceLabel(source),
      kase.id,
      id,
      alias,
      submittedAt ?? '',
      round2(r.automatic.total),
      round2(r.assisted?.total),
      r.assisted?.status ?? 'pending',
      round2(r.total),
      r.level ? `${r.level.level} ${r.level.name}` : '',
      r.diagnostics.profile,
      round2(r.diagnostics.accuracy),
      round2(r.diagnostics.meanConfidence),
      Math.round(r.diagnostics.brier * 1000) / 1000,
      r.diagnostics.traps.passed,
      r.diagnostics.traps.total,
    ]),
  );
}

export function claimsCsv(kase: Case, rows: ClassRow[], source: DataSource): string {
  return toCsv(
    ['data_source', 'case_id', 'attempt', 'alias', 'claim', 'key', 'label', 'confidence', 'outcome', 'cited'],
    rows.flatMap(({ id, alias, result }) =>
      result.claims.map((c) => [
        sourceLabel(source),
        kase.id,
        id,
        alias,
        c.id,
        c.key,
        c.label ?? '',
        Math.round(c.confidence * 100) / 100,
        c.outcome,
        c.cited.join(' '),
      ]),
    ),
  );
}
