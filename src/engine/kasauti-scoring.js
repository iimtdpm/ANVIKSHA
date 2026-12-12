/**
 * kasauti-scoring.js — the Kasauti Score engine (deterministic; no AI).
 *
 * PROVENANCE. The original kasauti-scoring.js (brief §3, "use it as is") was not available to this build.
 * This file was RECONSTRUCTED on 2026-12-12 from the ANVIKSHA Concept Dossier: §7.1 (categories and trust
 * direction), §7.2 (scorecard), §7.3 (formulas), §7.5 (levels and reliance profile) and §7.7 (answer-key rules).
 * It reproduces every result the dossier publishes: the five synthetic students of §7.6 and §8
 * (100.0, 72.7, 49.0, 42.5, 37.0) and the realistic student's report in §12.1 (44.69 automatic, 72.69 total,
 * Brier 0.096). See src/engine/kasauti-scoring.test.ts.
 *
 * Interpretations where §7.3 is terse (each one is needed to reproduce the published numbers):
 *  - "Same trust direction": Verified is trust; the four other categories are do-not-trust (§7.1).
 *  - D2a "decisive cited": at least one of the claim's decisive exhibits is cited. "Read in the right direction":
 *    the student's label has the key's trust direction.
 *  - D2b "weak source": any exhibit tagged weak. "Strong decisive source": a cited decisive exhibit tagged strong.
 *  - accuracy and the Brier outcome use exact matches; near misses count as wrong.
 *  - Discuss first: the three claims with the highest trust-error rate (over-trust + under-trust), which gives
 *    C4, C6, C2 on the dossier's §12.2 table.
 *
 * DO NOT EDIT. A SHA-256 test pins this file. A suspected bug gets a failing test and a QUESTIONS.md entry.
 * When the original engine is supplied, replace this file with it and update the pinned hash.
 */

export const ENGINE_VERSION = '0.1-reconstructed';

export const CATEGORIES = ['Verified', 'Contradicted', 'Unsupported', 'Misleading', 'Contested'];

/** Trust direction of each category (§7.1). */
export const TRUST_DIRECTION = {
  Verified: 'trust',
  Contradicted: 'do-not-trust',
  Unsupported: 'do-not-trust',
  Misleading: 'do-not-trust',
  Contested: 'do-not-trust',
};

export const MIN_CONFIDENCE = 0.2;
export const RELIANCE_THRESHOLD = 0.2;

export const LEVELS = [
  { level: 5, name: 'Excellent', min: 85 },
  { level: 4, name: 'Strong', min: 70 },
  { level: 3, name: 'Proficient', min: 55 },
  { level: 2, name: 'Developing', min: 40 },
  { level: 1, name: 'Beginning', min: -Infinity },
];

export const ASSISTED_MAX = {
  evidenceInterpretation: 10,
  omissions: 8,
  focusReasoning: 12,
  decisionQuality: 15,
};

const trusts = (category) => category === 'Verified';
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const median = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const PLACEHOLDER_APPROVER =
  /^(|tbd|todo|tba|placeholder|faculty|faculty member|approver|name|your name|n\/?a|none|null|pending|x+|\?+|-+|\[.*\]|<.*>|\{.*\})$/i;

/** True when `name` names a person rather than a placeholder (§7.7: "placeholder approvals are rejected"). */
export function isNamedApprover(name) {
  if (typeof name !== 'string') return false;
  const t = name.trim();
  return t.length >= 3 && !PLACEHOLDER_APPROVER.test(t);
}

/**
 * Answer-key rules (§7.7), checked before a case can publish.
 * Returns { valid, errors: [{ code, message, claimId? }], warnings: [...] }.
 */
export function validateKey(kase) {
  const errors = [];
  const warnings = [];
  const err = (code, message, claimId) =>
    errors.push(claimId ? { code, message, claimId } : { code, message });
  const warn = (code, message, claimId) =>
    warnings.push(claimId ? { code, message, claimId } : { code, message });

  const sources = Array.isArray(kase?.sources) ? kase.sources : [];
  const claims = Array.isArray(kase?.claims) ? kase.claims : [];
  const byId = new Map(sources.map((s) => [s.id, s]));

  if (byId.size !== sources.length) err('duplicate-exhibit', 'Exhibit IDs must be unique.');
  for (const s of sources) {
    if (s.credibility !== 'strong' && s.credibility !== 'weak')
      err('exhibit-credibility', `${s.id}: every exhibit must be tagged strong or weak.`);
  }

  if (claims.length < 10 || claims.length > 12)
    err('claim-count', `A case needs 10–12 claims; this one has ${claims.length}.`);
  const ids = new Set(claims.map((c) => c.id));
  if (ids.size !== claims.length) err('duplicate-claim', 'Claim IDs must be unique.');

  const verified = claims.filter((c) => c.key === 'Verified').length;
  if (verified < 4 || verified > 6)
    err(
      'verified-count',
      `4–6 claims must be Verified, so under-trust is measurable; this case has ${verified}.`,
    );
  const others = new Set(claims.map((c) => c.key).filter((k) => k !== 'Verified' && CATEGORIES.includes(k)));
  if (others.size < 3)
    err(
      'category-mix',
      `At least 3 categories other than Verified are needed; this case uses ${others.size}.`,
    );

  let traps = 0;
  for (const c of claims) {
    if (!CATEGORIES.includes(c.key))
      err('claim-key', `${c.id}: the key must be one of the five categories.`, c.id);
    const decisive = Array.isArray(c.decisive_sources) ? c.decisive_sources : [];
    const trapList = Array.isArray(c.weak_source_traps) ? c.weak_source_traps : [];
    if (c.key !== 'Unsupported' && decisive.length === 0)
      err(
        'decisive-missing',
        `${c.id}: every claim except Unsupported must cite at least one decisive exhibit.`,
        c.id,
      );
    for (const s of decisive) {
      if (!byId.has(s)) err('decisive-unknown', `${c.id}: decisive exhibit ${s} does not exist.`, c.id);
      else if (byId.get(s).credibility === 'weak')
        warn('decisive-weak', `${c.id}: decisive exhibit ${s} is tagged weak.`, c.id);
    }
    for (const s of trapList) {
      if (!byId.has(s)) err('trap-unknown', `${c.id}: weak-source trap ${s} does not exist.`, c.id);
      else if (byId.get(s).credibility !== 'weak')
        err('trap-not-weak', `${c.id}: weak-source trap ${s} must be an exhibit tagged weak.`, c.id);
    }
    if (trapList.length > 0) traps += 1;
    if (typeof c.explanation !== 'string' || c.explanation.trim() === '')
      err('explanation-missing', `${c.id}: every claim needs a faculty explanation.`, c.id);
    if (!isNamedApprover(c.approved_by))
      err('not-approved', `${c.id}: not yet approved by a named faculty member.`, c.id);
  }
  if (traps < 2) err('trap-count', `At least 2 weak-source traps are needed; this case has ${traps}.`);

  const focus = Array.isArray(kase?.focus_claims) ? kase.focus_claims : [];
  if (focus.length !== 3)
    err('focus-count', `Exactly 3 focus claims are needed; this case has ${focus.length}.`);
  for (const f of focus) if (!ids.has(f)) err('focus-unknown', `Focus claim ${f} does not exist.`);

  const omissions = Array.isArray(kase?.omissions) ? kase.omissions : [];
  if (omissions.length < 1) err('omission-count', 'At least 1 omission must be listed.');

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Response shape:
 *  { claims: { [claimId]: { label, confidence (0.2–1), cited: [exhibitId] } },
 *    assisted?: { evidenceInterpretation 0–10, omissionsFound: [omissionId], focusReasoning 0–12,
 *                 decisionQuality 0–15, status: 'illustrative' | 'provisional' | 'confirmed' } }
 */
export function validateResponse(kase, response) {
  const errors = [];
  const sourceIds = new Set((kase?.sources ?? []).map((s) => s.id));
  const answers = response?.claims ?? {};
  for (const c of kase?.claims ?? []) {
    const a = answers[c.id];
    if (!a) {
      errors.push({ code: 'answer-missing', message: `${c.id}: no answer.`, claimId: c.id });
      continue;
    }
    if (!CATEGORIES.includes(a.label))
      errors.push({
        code: 'answer-label',
        message: `${c.id}: label must be one of the five categories.`,
        claimId: c.id,
      });
    if (typeof a.confidence !== 'number' || a.confidence < MIN_CONFIDENCE || a.confidence > 1)
      errors.push({
        code: 'answer-confidence',
        message: `${c.id}: confidence must be between 0.2 and 1.`,
        claimId: c.id,
      });
    if (!Array.isArray(a.cited))
      errors.push({
        code: 'answer-cited',
        message: `${c.id}: cited must be a list of exhibit IDs.`,
        claimId: c.id,
      });
    else
      for (const s of a.cited)
        if (!sourceIds.has(s))
          errors.push({
            code: 'answer-cited-unknown',
            message: `${c.id}: exhibit ${s} does not exist.`,
            claimId: c.id,
          });
  }
  const as = response?.assisted;
  if (as) {
    for (const [k, max] of Object.entries(ASSISTED_MAX)) {
      if (k === 'omissions') continue;
      const v = as[k];
      if (typeof v !== 'number' || v < 0 || v > max)
        errors.push({ code: 'assisted-range', message: `${k} must be between 0 and ${max}.` });
    }
    const omissionIds = new Set((kase?.omissions ?? []).map((o) => o.id));
    for (const o of as.omissionsFound ?? [])
      if (!omissionIds.has(o))
        errors.push({ code: 'assisted-omission', message: `Omission ${o} does not exist.` });
  }
  return { valid: errors.length === 0, errors };
}

/** Performance level for a total out of 100 (§7.5). */
export function levelFor(total) {
  const l = LEVELS.find((x) => total >= x.min);
  return { level: l.level, name: l.name };
}

/** Reliance profile from over-trust and under-trust rates (§7.5). */
export function relianceProfile(overRate, underRate) {
  const over = overRate > RELIANCE_THRESHOLD;
  const under = underRate > RELIANCE_THRESHOLD;
  if (over && under) return 'Inconsistent';
  if (over) return 'Over-trusting';
  if (under) return 'Over-rejecting';
  return 'Calibrated';
}

const BANDS = [
  { id: '90-100', label: '90–100%', min: 0.9, max: 1.0001 },
  { id: '70-89', label: '70–89%', min: 0.7, max: 0.9 },
  { id: '50-69', label: '50–69%', min: 0.5, max: 0.7 },
  { id: '20-49', label: '20–49%', min: 0, max: 0.5 },
];
const EPS = 1e-9;

/** Score one attempt against the faculty key (§7.2, §7.3). */
export function scoreAttempt(kase, response) {
  const claims = kase.claims;
  const N = claims.length;
  const byId = new Map(kase.sources.map((s) => [s.id, s]));
  const answers = response?.claims ?? {};

  const perClaim = claims.map((c) => {
    const a = answers[c.id] ?? { label: undefined, confidence: MIN_CONFIDENCE, cited: [] };
    const cited = Array.isArray(a.cited) ? a.cited : [];
    const label = a.label;
    const exact = label === c.key;
    const sameDirection = label !== undefined && trusts(label) === trusts(c.key);
    const outcome = exact
      ? 'correct'
      : sameDirection
        ? 'near-miss'
        : trusts(label)
          ? 'over-trust'
          : 'under-trust';
    const decisive = c.decisive_sources ?? [];
    const citedDecisive = decisive.some((s) => cited.includes(s));
    const decisiveCredit = decisive.length ? (citedDecisive ? (sameDirection ? 1 : 0.5) : 0) : null;
    const isTrap = (c.weak_source_traps ?? []).length > 0;
    const citedWeak = cited.filter((s) => byId.get(s)?.credibility === 'weak');
    const strongDecisive = decisive.some((s) => cited.includes(s) && byId.get(s)?.credibility === 'strong');
    const trapPassed = isTrap ? cited.length > 0 && (citedWeak.length === 0 || strongDecisive) : null;
    return {
      id: c.id,
      key: c.key,
      label,
      confidence: a.confidence,
      cited,
      outcome,
      exact,
      sameDirection,
      claimCredit: exact ? 1 : sameDirection ? 0.5 : 0,
      claimPoints: (25 / N) * (exact ? 1 : sameDirection ? 0.5 : 0),
      decisiveSources: decisive,
      citedDecisive,
      decisiveCredit,
      isTrap,
      citedWeak,
      trapPassed,
    };
  });

  const d1 = perClaim.reduce((s, p) => s + p.claimPoints, 0);
  const decisiveClaims = perClaim.filter((p) => p.decisiveCredit !== null);
  const d2a = decisiveClaims.length ? 10 * mean(decisiveClaims.map((p) => p.decisiveCredit)) : 0;
  const trapClaims = perClaim.filter((p) => p.isTrap);
  const trapsPassed = trapClaims.filter((p) => p.trapPassed).length;
  const d2b = trapClaims.length ? 5 * (trapsPassed / trapClaims.length) : 0;

  const confidences = perClaim.map((p) => p.confidence);
  const accuracy = perClaim.filter((p) => p.exact).length / N;
  const meanConfidence = mean(confidences);
  const gap = meanConfidence - accuracy;
  const d4a = 10 * (1 - Math.min(1, Math.abs(gap) / 0.5));
  const right = perClaim.filter((p) => p.exact).map((p) => p.confidence);
  const wrong = perClaim.filter((p) => !p.exact).map((p) => p.confidence);
  const discriminationDiff = right.length && wrong.length ? mean(right) - mean(wrong) : null;
  const d4b = wrong.length === 0 ? 5 : right.length === 0 ? 0 : 5 * clamp(discriminationDiff / 0.3, 0, 1);
  const brier = mean(perClaim.map((p) => (p.confidence - (p.exact ? 1 : 0)) ** 2));

  const flawed = perClaim.filter((p) => !trusts(p.key));
  const sound = perClaim.filter((p) => trusts(p.key));
  const overTrust = { n: flawed.filter((p) => trusts(p.label)).length, d: flawed.length };
  const underTrust = { n: sound.filter((p) => !trusts(p.label)).length, d: sound.length };
  const overRate = overTrust.d ? overTrust.n / overTrust.d : 0;
  const underRate = underTrust.d ? underTrust.n / underTrust.d : 0;

  const bands = BANDS.map((b) => {
    const inBand = perClaim.filter((p) => p.confidence >= b.min - EPS && p.confidence < b.max - EPS);
    return { id: b.id, label: b.label, n: inBand.length, correct: inBand.filter((p) => p.exact).length };
  });

  const automatic = d1 + d2a + d2b + d4a + d4b;

  let assisted = null;
  const as = response?.assisted;
  if (as) {
    const nOmissions = (kase.omissions ?? []).length;
    const found = new Set(as.omissionsFound ?? []);
    const matched = (kase.omissions ?? []).filter((o) => found.has(o.id)).length;
    const omissions = nOmissions ? ASSISTED_MAX.omissions * (matched / nOmissions) : 0;
    assisted = {
      evidenceInterpretation: as.evidenceInterpretation,
      omissions,
      omissionsMatched: matched,
      omissionsTotal: nOmissions,
      focusReasoning: as.focusReasoning,
      decisionQuality: as.decisionQuality,
      total: as.evidenceInterpretation + omissions + as.focusReasoning + as.decisionQuality,
      status: as.status ?? 'provisional',
    };
  }
  const total = assisted ? automatic + assisted.total : null;

  const dimensions = [
    {
      id: 'claim',
      name: 'Claim judgement',
      max: 25,
      score: d1,
      parts: [{ id: 'd1', name: 'Claim judgement', max: 25, score: d1, scoredBy: 'code' }],
    },
    {
      id: 'evidence',
      name: 'Evidence intelligence',
      max: 25,
      score: assisted ? d2a + d2b + assisted.evidenceInterpretation : null,
      parts: [
        { id: 'd2a', name: 'Decisive evidence', max: 10, score: d2a, scoredBy: 'code' },
        { id: 'd2b', name: 'Source credibility', max: 5, score: d2b, scoredBy: 'code' },
        {
          id: 'd2c',
          name: 'Evidence interpretation',
          max: 10,
          score: assisted ? assisted.evidenceInterpretation : null,
          scoredBy: 'assisted',
        },
      ],
    },
    {
      id: 'reasoning',
      name: 'Critical reasoning',
      max: 20,
      score: assisted ? assisted.omissions + assisted.focusReasoning : null,
      parts: [
        {
          id: 'd3a',
          name: 'Omissions',
          max: 8,
          score: assisted ? assisted.omissions : null,
          scoredBy: 'assisted',
        },
        {
          id: 'd3b',
          name: 'Focus reasoning',
          max: 12,
          score: assisted ? assisted.focusReasoning : null,
          scoredBy: 'assisted',
        },
      ],
    },
    {
      id: 'calibration',
      name: 'Confidence calibration',
      max: 15,
      score: d4a + d4b,
      parts: [
        { id: 'd4a', name: 'Calibration', max: 10, score: d4a, scoredBy: 'code' },
        { id: 'd4b', name: 'Discrimination', max: 5, score: d4b, scoredBy: 'code' },
      ],
    },
    {
      id: 'decision',
      name: 'Decision quality',
      max: 15,
      score: assisted ? assisted.decisionQuality : null,
      parts: [
        {
          id: 'd5',
          name: 'Decision quality',
          max: 15,
          score: assisted ? assisted.decisionQuality : null,
          scoredBy: 'assisted',
        },
      ],
    },
  ];

  return {
    engineVersion: ENGINE_VERSION,
    caseId: kase.id,
    automatic: { total: automatic, max: 55, d1, d2a, d2b, d4a, d4b },
    assisted,
    total,
    level: total === null ? null : levelFor(total),
    dimensions,
    diagnostics: {
      n: N,
      accuracy,
      meanConfidence,
      gap,
      discriminationDiff,
      brier,
      overTrust,
      underTrust,
      profile: relianceProfile(overRate, underRate),
      traps: { passed: trapsPassed, total: trapClaims.length },
      bands,
    },
    claims: perClaim,
  };
}

/** Class summary from scoreAttempt results (§7.8, dashboard §12.2). */
export function aggregateClass(kase, results) {
  const n = results.length;
  const totals = results.map((r) => r.total).filter((t) => t !== null);
  const autos = results.map((r) => r.automatic.total);
  const stats = (xs) =>
    xs.length ? { mean: mean(xs), median: median(xs), min: Math.min(...xs), max: Math.max(...xs) } : null;

  const profiles = { Calibrated: 0, 'Over-trusting': 0, 'Over-rejecting': 0, Inconsistent: 0 };
  for (const r of results) profiles[r.diagnostics.profile] += 1;

  let fallen = 0;
  let opportunities = 0;
  for (const r of results) {
    opportunities += r.diagnostics.traps.total;
    fallen += r.diagnostics.traps.total - r.diagnostics.traps.passed;
  }

  const claims = kase.claims.map((c, i) => {
    const outcomes = results.map((r) => r.claims[i]?.outcome);
    const count = (o) => outcomes.filter((x) => x === o).length;
    const row = {
      id: c.id,
      key: c.key,
      n,
      correct: count('correct'),
      nearMiss: count('near-miss'),
      overTrust: count('over-trust'),
      underTrust: count('under-trust'),
    };
    const rate = (k) => (n ? row[k] / n : 0);
    return {
      ...row,
      rates: {
        correct: rate('correct'),
        nearMiss: rate('nearMiss'),
        overTrust: rate('overTrust'),
        underTrust: rate('underTrust'),
      },
      trustErrorRate: n ? (row.overTrust + row.underTrust) / n : 0,
      order: i,
    };
  });

  const discussFirst = [...claims]
    .sort(
      (a, b) =>
        b.trustErrorRate - a.trustErrorRate || b.rates.nearMiss - a.rates.nearMiss || a.order - b.order,
    )
    .slice(0, 3)
    .map((c) => c.id);

  const meanAccuracy = mean(results.map((r) => r.diagnostics.accuracy));
  const meanConfidence = mean(results.map((r) => r.diagnostics.meanConfidence));

  return {
    n,
    total: stats(totals),
    automatic: stats(autos),
    meanAccuracy,
    meanConfidence,
    gap: meanConfidence - meanAccuracy,
    profiles,
    traps: { fallen, opportunities },
    claims: claims.map(({ order: _order, ...c }) => c),
    discussFirst,
  };
}
