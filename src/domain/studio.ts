import {
  CATEGORIES as ENGINE_CATEGORIES,
  isNamedApprover,
  validateKey,
  type Issue,
} from '../engine/kasauti-scoring';
import type { Case, CategoryId, Claim, Exhibit } from './case';
import { checkFigures, type FigureCheck } from './numbers';

// Case Studio logic (brief §7.4), kept out of the components so it can be unit-tested. Correctness of the key is
// decided by faculty; these helpers only check the key's rules (validateKey) and the arithmetic of its figures.

export type StudioStatus = 'published' | 'errors' | 'draft';

export type CaseCheck = {
  status: StudioStatus;
  errors: Issue[];
  warnings: Issue[];
  /** Errors other than missing approvals: these must be fixed before approval means anything. */
  ruleErrors: Issue[];
  unapproved: string[];
  canPublish: boolean;
};

export function checkCase(kase: Case): CaseCheck {
  const { valid, errors, warnings } = validateKey(kase);
  const ruleErrors = errors.filter((e) => e.code !== 'not-approved');
  const unapproved = kase.claims.filter((c) => !isNamedApprover(c.approved_by)).map((c) => c.id);
  const status: StudioStatus =
    kase.status === 'published' ? 'published' : ruleErrors.length ? 'errors' : 'draft';
  return { status, errors, warnings, ruleErrors, unapproved, canPublish: valid };
}

export const STATUS_LABEL: Record<StudioStatus, string> = {
  published: 'Published',
  errors: 'Validation errors',
  draft: 'Draft',
};

/** Claim mix against the §7.7 rules, for the live panel in the Claims step. */
export function claimMix(kase: Case) {
  const count = (k: CategoryId) => kase.claims.filter((c) => c.key === k).length;
  const counts = Object.fromEntries(ENGINE_CATEGORIES.map((k) => [k, count(k)])) as Record<
    CategoryId,
    number
  >;
  const nonVerified = ENGINE_CATEGORIES.filter((k) => k !== 'Verified' && counts[k] > 0).length;
  const traps = kase.claims.filter((c) => c.weak_source_traps.length > 0).length;
  const rules = [
    {
      label: '10–12 claims',
      value: kase.claims.length,
      ok: kase.claims.length >= 10 && kase.claims.length <= 12,
    },
    { label: '4–6 Verified', value: counts.Verified, ok: counts.Verified >= 4 && counts.Verified <= 6 },
    { label: '3 or more other categories in use', value: nonVerified, ok: nonVerified >= 3 },
    { label: '2 or more claims with a weak-source trap', value: traps, ok: traps >= 2 },
    { label: 'Exactly 3 focus claims', value: kase.focus_claims.length, ok: kase.focus_claims.length === 3 },
    { label: 'At least 1 omission', value: kase.omissions.length, ok: kase.omissions.length >= 1 },
  ];
  return { counts, rules };
}

/** Figure check for one claim, against every exhibit body (a heuristic; the UI says so). */
export function figureChecks(kase: Case, claim: Claim): { text: FigureCheck[]; explanation: FigureCheck[] } {
  const bodies = kase.sources.map((s) => s.body_md);
  return { text: checkFigures(claim.text, bodies), explanation: checkFigures(claim.explanation, bodies) };
}

/** Any change to a claim's content withdraws its approval: an approval covers the text it was given for. */
export function editClaim(claim: Claim, patch: Partial<Claim>): Claim {
  return { ...claim, ...patch, approved_by: null, approved_at: null };
}

export function approveClaim(claim: Claim, name: string, at = new Date().toISOString()): Claim {
  if (!isNamedApprover(name)) throw new Error('An approval needs a named faculty member.');
  return { ...claim, approved_by: name.trim(), approved_at: at };
}

/** Publishing is allowed only when validateKey passes, which includes every claim being approved. */
export function publish(kase: Case): Case {
  if (!validateKey(kase).valid) throw new Error('This case cannot be published until validateKey passes.');
  return { ...kase, status: 'published', verified: true, hidden_from_judge_mode: false };
}

export const unpublish = (kase: Case): Case => ({ ...kase, status: 'draft', verified: false });

export function nextId(prefix: 'C' | 'E' | 'O', taken: string[]): string {
  const nums = taken.map((t) => Number(t.slice(1))).filter(Number.isFinite);
  return `${prefix}${Math.max(0, ...nums) + 1}`;
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 48) || 'case'
  );
}

export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let i = 2; ; i += 1) if (!used.has(`${base}-${i}`)) return `${base}-${i}`;
}

export function blankExhibit(id: string): Exhibit {
  return { id, title: 'New exhibit', credibility: 'strong', body_md: 'Exhibit content.' };
}

export function blankClaim(id: string): Claim {
  return {
    id,
    text: 'New claim.',
    key: 'Verified',
    decisive_sources: [],
    weak_source_traps: [],
    explanation: '',
    pushback: {},
    approved_by: null,
    approved_at: null,
  };
}

export function blankCase(id: string): Case {
  return {
    id,
    title: 'Untitled case',
    status: 'draft',
    illustrative: true,
    verified: false,
    brief: { question: '', role: '', context_md: '' },
    decision_options: ['Option A', 'Option B'],
    sources: [blankExhibit('E1')],
    memo_md: 'The memo the students audit. Mark each claim with its ID, for example [C1].',
    claims: [blankClaim('C1')],
    focus_claims: [],
    omissions: [],
  };
}

/** A working copy of a case, with approvals cleared so the copy goes through the gate again. */
export function copyCase(kase: Case, id: string, title = `${kase.title} (copy)`): Case {
  return {
    ...structuredClone(kase),
    id,
    title,
    status: 'draft',
    verified: false,
    hidden_from_judge_mode: false,
    claims: kase.claims.map((c) => ({ ...structuredClone(c), approved_by: null, approved_at: null })),
  };
}

/** Claim markers in the memo that have no claim, and claims the memo never marks. */
export function memoMarkers(kase: Case) {
  const marked = [...kase.memo_md.matchAll(/\[(C\d+)\]/g)].map((m) => m[1]!);
  const ids = kase.claims.map((c) => c.id);
  return {
    unknown: [...new Set(marked.filter((m) => !ids.includes(m)))],
    unmarked: ids.filter((id) => !marked.includes(id)),
  };
}
