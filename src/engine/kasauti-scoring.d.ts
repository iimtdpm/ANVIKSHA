// Types for kasauti-scoring.js. The engine stays plain JavaScript so it can run unchanged in the browser and in Node.

export type Category = 'Verified' | 'Contradicted' | 'Unsupported' | 'Misleading' | 'Contested';
export type Outcome = 'correct' | 'near-miss' | 'over-trust' | 'under-trust';
export type Profile = 'Calibrated' | 'Over-trusting' | 'Over-rejecting' | 'Inconsistent';
export type AssistedStatus = 'illustrative' | 'provisional' | 'confirmed';

export const ENGINE_VERSION: string;
export const CATEGORIES: Category[];
export const TRUST_DIRECTION: Record<Category, 'trust' | 'do-not-trust'>;
export const MIN_CONFIDENCE: number;
export const RELIANCE_THRESHOLD: number;
export const LEVELS: { level: number; name: string; min: number }[];
export const ASSISTED_MAX: {
  evidenceInterpretation: number;
  omissions: number;
  focusReasoning: number;
  decisionQuality: number;
};

export interface KeySource {
  id: string;
  credibility: 'strong' | 'weak' | string;
}
export interface KeyClaim {
  id: string;
  key: Category | string;
  decisive_sources: string[];
  weak_source_traps: string[];
  explanation: string;
  approved_by?: string | null;
}
export interface KeyCase {
  id: string;
  sources: KeySource[];
  claims: KeyClaim[];
  focus_claims: string[];
  omissions: { id: string }[];
}

export interface Issue {
  code: string;
  message: string;
  claimId?: string;
}

export interface ClaimAnswer {
  label: Category | undefined;
  confidence: number;
  cited: string[];
}
export interface AssistedInput {
  evidenceInterpretation: number;
  omissionsFound: string[];
  focusReasoning: number;
  decisionQuality: number;
  status: AssistedStatus;
}
export interface EngineResponse {
  claims: Record<string, ClaimAnswer>;
  assisted?: AssistedInput;
}

export interface ScoredClaim {
  id: string;
  key: Category;
  label: Category | undefined;
  confidence: number;
  cited: string[];
  outcome: Outcome;
  exact: boolean;
  sameDirection: boolean;
  claimCredit: number;
  claimPoints: number;
  decisiveSources: string[];
  citedDecisive: boolean;
  coverage: number;
  precision: number;
  decisiveCredit: number | null;
  isTrap: boolean;
  citedWeak: string[];
  trapPassed: boolean | null;
}
export interface DimensionPart {
  id: string;
  name: string;
  max: number;
  score: number | null;
  scoredBy: 'code' | 'assisted';
}
export interface Dimension {
  id: string;
  name: string;
  max: number;
  score: number | null;
  parts: DimensionPart[];
}
export interface ScoreResult {
  engineVersion: string;
  caseId: string;
  automatic: { total: number; max: number; d1: number; d2a: number; d2b: number; d4a: number; d4b: number };
  assisted: {
    evidenceInterpretation: number;
    omissions: number;
    omissionsMatched: number;
    omissionsTotal: number;
    focusReasoning: number;
    decisionQuality: number;
    total: number;
    status: AssistedStatus;
  } | null;
  total: number | null;
  level: { level: number; name: string } | null;
  dimensions: Dimension[];
  diagnostics: {
    n: number;
    accuracy: number;
    meanConfidence: number;
    gap: number;
    discriminationDiff: number | null;
    brier: number;
    overTrust: { n: number; d: number };
    underTrust: { n: number; d: number };
    profile: Profile;
    traps: { passed: number; total: number };
    bands: { id: string; label: string; n: number; correct: number }[];
  };
  claims: ScoredClaim[];
}

export interface ClassClaimRow {
  id: string;
  key: Category;
  n: number;
  correct: number;
  nearMiss: number;
  overTrust: number;
  underTrust: number;
  rates: { correct: number; nearMiss: number; overTrust: number; underTrust: number };
  trustErrorRate: number;
}
export interface Stats {
  mean: number;
  median: number;
  min: number;
  max: number;
}
export interface ClassSummary {
  n: number;
  total: Stats | null;
  automatic: Stats | null;
  meanAccuracy: number;
  meanConfidence: number;
  gap: number;
  profiles: Record<Profile, number>;
  traps: { fallen: number; opportunities: number };
  claims: ClassClaimRow[];
  discussFirst: string[];
}

export function isNamedApprover(name: unknown): boolean;
export function validateKey(kase: KeyCase): { valid: boolean; errors: Issue[]; warnings: Issue[] };
export function validateResponse(
  kase: KeyCase,
  response: EngineResponse,
): { valid: boolean; errors: Issue[] };
export function levelFor(total: number): { level: number; name: string };
export function relianceProfile(overRate: number, underRate: number): Profile;
export function scoreAttempt(kase: KeyCase, response: EngineResponse): ScoreResult;
export function aggregateClass(kase: KeyCase, results: ScoreResult[]): ClassSummary;
