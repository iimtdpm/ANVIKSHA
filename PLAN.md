# ANVIKSHA — build plan

Status on 2026-12-12: **provisional.** Written from the build brief alone, because the `inputs/` folder (engine, sample case, dossier) is not yet available to this session — see QUESTIONS.md B1. Sections that depend on the inputs are marked _(pending inputs)_ and will be revised once they are read in full.

## 1. Stack (as decided in the brief, with pinned exceptions)

| Concern        | Choice                                                                                                    | Note                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| App            | Vite 8 + React 19 + TypeScript 6.0 (strict, `noUncheckedIndexedAccess`)                                   | TypeScript 7 is current, but typescript-eslint 8.75 supports only < 6.1                                      |
| Routing        | react-router 8                                                                                            | `createBrowserRouter` on the web; `createHashRouter` in the single-file build (file:// cannot route by path) |
| State          | Zustand 5 + `persist` to localStorage, key prefix `anviksha:v1:`                                          | versioned; migration hook on version bump                                                                    |
| Validation     | Zod 4                                                                                                     | case schema, attempt schema, imported JSON                                                                   |
| Styling        | Tailwind 4 via `@tailwindcss/vite`, tokens in `src/styles/index.css` `@theme`                             |                                                                                                              |
| Icons / motion | lucide-react, framer-motion                                                                               | motion off under `prefers-reduced-motion`                                                                    |
| Charts         | **hand-built SVG everywhere** (no Recharts)                                                               | smaller bundle for Lighthouse; full control of a11y text and the touchstone bar                              |
| Fonts          | @fontsource-variable: Fraunces, Inter, Noto Serif Devanagari                                              | self-hosted; Devanagari to be subset (Phase 7)                                                               |
| Markdown       | react-markdown + remark-gfm, raw HTML off                                                                 | lint rule bans `dangerouslySetInnerHTML`                                                                     |
| Tests          | Vitest + Testing Library; Playwright 1.63 (`e2e`, `a11y` projects) + @axe-core/playwright; Lighthouse CLI | Playwright pinned to the preinstalled Chromium build                                                         |
| Offline        | vite-plugin-singlefile → `dist-single/index.html`                                                         | verified opening from disk with zero console errors in Phase 1                                               |

## 2. Routes

| Route                               | Component                            | Gate     | Flag             |
| ----------------------------------- | ------------------------------------ | -------- | ---------------- |
| `/`                                 | `routes/Home`                        | —        | always on        |
| `/judges`                           | `routes/Judges`                      | —        | `judges`         |
| `/play/:caseId`                     | `routes/Play` (9-step stepper)       | —        | `play`           |
| `/report/:attemptId`                | `routes/Report`                      | —        | `report`         |
| `/studio`, `/studio/:caseId`        | `routes/Studio`                      | passcode | `studio`         |
| `/dashboard/:caseId`                | `routes/Dashboard`                   | passcode | `dashboard`      |
| `/about` (+ `#sources`, `#credits`) | `routes/About`                       | —        | `about`          |
| `/teaching-note`                    | `routes/TeachingNote`                | —        | `teachingNote`   |
| `/ai-transparency`                  | `routes/AiTransparency`              | —        | `aiTransparency` |
| `/concept-note`                     | `routes/ConceptNote` (dossier §21.1) | —        | `about`          |
| `*`                                 | `routes/NotFound`                    | —        | always on        |

A route's nav and footer links appear only when its flag in `src/lib/features.ts` is on. Nothing unfinished is linked.

The passcode gate is demo-grade: the passcode is in the client bundle and the UI says so. It is not authentication.

## 3. Source layout

```
src/
  engine/            kasauti-scoring.js copied byte-for-byte from inputs/ + hand-written .d.ts   (pending inputs)
  content/
    cases/           sahyadri-valley-fpo.json (extended schema, §9.1)                             (pending inputs)
    sources.ts       Source Register S1–S15, S20–S23, with link-check status
    demo/            demo attempt (realistic student), dossier §12.1 sample answers                 (pending inputs)
  domain/
    caseSchema.ts    Zod schema: engine fields + brief, memo_md, sources[].body_md, claims[].pushback, decision_options, illustrative, verified
    attempt.ts       Attempt model: commit-first, per-claim pre/post pushback, notes, omissions, focus reasoning, decision, assisted scores + status
    pushback.ts      selection rule (§7.2 step 6)
    retrieval.ts     deterministic BM25 over exhibit sentences, threshold → "Not in the evidence."
    feedback.ts      rule-based strength / improve / next from diagnostics
    simulate.ts      port of simulate-class.mjs (same seed)                                         (pending inputs)
    numbers.ts       Studio figure check (numbers in claims vs exhibits)
    csv.ts           attempt and per-claim CSV export
  state/             zustand stores: attempts, studio cases, settings; StorageAdapter interface (LocalAdapter default)
  components/
    layout/ brand/ illustrations/
    ui/              Button, Card, Badge, Slider, Tabs, Stepper, Drawer, Dialog, Disclosure
    case/            MemoView, ClaimChip, ClaimCard, CategoryPicker, ConfidenceSlider, EvidencePicker, ExhibitViewer, AskEvidence
    score/           TouchstoneBar, DimensionBars, RelianceQuadrant, ConfidenceBandChart, ClaimReviewTable
    faculty/         CaseList, CaseWizard, ApprovalGate, ClaimHeatmap, DebriefView, RubricPanel
    labels/          SimulatedBanner, ProvisionalBadge, IllustrativeBadge, SourceRef
  routes/
tests/
  unit/              engine port tests, C4/C8 arithmetic, demo attempt = 72.69, simulated class summary
  e2e/               *.e2e.ts and *.a11y.ts; a shared fixture fails any test on console error/warning or HTTP ≥ 400
scripts/             check-links.mjs, grep-secrets.mjs, content-check.mjs, screenshots.mjs
```

## 4. Engine integration _(pending inputs)_

- Copy `kasauti-scoring.js` unchanged into `src/engine/`. A unit test compares its SHA-256 with `inputs/kasauti-scoring/kasauti-scoring.js`, so any edit fails `npm run check`.
- Types live in a separate `kasauti-scoring.d.ts`, written after reading the engine and README.
- Port `test-scoring.mjs` to Vitest assertion by assertion. If any reference test fails against the engine, I write it up in QUESTIONS.md with a proposed fix and do not edit the engine.

## 5. Student loop (brief §7.2) — key rules to implement

- Commit-first: decision + confidence are locked on submit (stored with a timestamp; the UI renders them read-only).
- Card complete = category + confidence. Evidence optional, nudged.
- Pushback selection, up to 3: (a) flawed claims the student correctly rejected, highest confidence first; then (b) sound claims the student rejected. Pre- and post-pushback states stored per claim.
- Submit calls `scoreAttempt(key, response)` with the final (post-pushback) labels.
- Autosave on every change; resume from the last step.

## 6. Phases and gates

| Phase | Deliverable                                                        | Gate                                    | State                                                    |
| ----- | ------------------------------------------------------------------ | --------------------------------------- | -------------------------------------------------------- |
| 0     | PLAN.md, QUESTIONS.md                                              | questions asked once                    | done (provisional)                                       |
| 1     | scaffold, tokens, fonts, shell, nav, footer, single-file build     | `check` green incl. ported engine tests | **partial** — everything except the engine and its tests |
| 2     | extended case JSON, arithmetic test, demo attempt, simulated class | content tests green                     | blocked on inputs                                        |
| 3     | student loop + report (Demo Mode)                                  | e2e student loop green                  | blocked on inputs                                        |
| 4     | landing, about, judge tour, Source Register, credits               | link check, axe green                   | landing hero only; rest needs dossier text               |
| 5     | Studio + dashboard (Demo Mode)                                     | e2e faculty flows green                 | blocked on inputs                                        |
| 6     | Live AI                                                            | —                                       | skipped: `LLM_PROVIDER = none`                           |
| 7     | visual QA, Lighthouse, offline, security                           | all of §11                              | later                                                    |
| 8     | deploy                                                             | production smoke test                   | needs QUESTIONS.md B3                                    |

## 7. Risks I can already see

1. **Inputs missing** (B1). Everything content-bearing waits on it.
2. **Link check and deploy cannot run from this container** (B3, B4). Both need either a network change or a step on your side.
3. **Lighthouse mobile ≥ 90**: the Devanagari font alone is 127 kB for eight glyphs. Plan: subset it to the wordmark glyphs plus अ in Phase 7, and lazy-load Studio and Dashboard routes.
4. **"Flag figures that cannot be derived from the exhibits"** (§7.4) has no general solution. I will implement a bounded check: a number passes if it appears in an exhibit, or equals a sum, difference, product, ratio or percentage change of two exhibit numbers within rounding tolerance. Anything else is flagged for a human, and the UI says the check is heuristic.
5. **Judge credibility**: with `CASE_VERIFIED = no`, the judge tour shows a "pending verification" badge on the very case it demonstrates. That is honest, but a verified key is the single biggest credibility gain available before submission.
