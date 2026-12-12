# Architecture

ANVIKSHA is a static single-page app. In this build there is no server code: Demo Mode is the whole product (`LLM_PROVIDER = none`), so nothing calls a language model and nothing leaves the browser except page and asset requests.

## Layers

| Layer   | Folder                              | What lives there                                                                                                                                                                                 |
| ------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Engine  | `src/engine/`                       | `kasauti-scoring.js` (the Kasauti Score, deterministic, no AI) with its type declarations and tests; the five synthetic students of dossier §7.6.                                                |
| Domain  | `src/domain/`                       | Pure functions with no React: case schema (Zod), categories, attempt rules and step gates, pushback selection, evidence retrieval, the engine bridge, Studio rules, dashboard summaries and CSV. |
| Content | `src/content/`                      | The sample case JSON, the demo attempt, the Source Register (`sources.json`) and its gating helpers, the draft second case.                                                                      |
| State   | `src/state/`                        | Zustand stores persisted to `localStorage`: attempts (`anviksha:v1:attempts`) and Studio cases plus approver (`anviksha:v1:studio`). The faculty unlock is per tab, in `sessionStorage`.         |
| UI      | `src/components/`, `src/routes/`    | React components; one lazy-loaded chunk per route, except the landing page.                                                                                                                      |
| Tests   | `src/**/*.test.ts(x)`, `tests/e2e/` | Vitest unit and component tests; Playwright end-to-end, axe, offline and visual-QA projects.                                                                                                     |
| Scripts | `scripts/`                          | Source Register link check, the draft-case review renderer, the Devanagari font subset.                                                                                                          |

## Where truth comes from

1. **The answer key is faculty data.** Each claim in a case file carries its key, decisive exhibits, weak-source traps, explanation and approval stamp. No code path infers or changes a key.
2. **The 55 automatic points come only from `scoreAttempt`** in `src/engine/kasauti-scoring.js`. `src/domain/scoring.ts` only maps a stored attempt to the engine's input (final labels after pushback, confidence as 0–1, cited exhibits) and passes the faculty's assisted marks through. The report and the dashboard read the engine's result; neither computes a score of its own.
3. **The engine is pinned.** `kasauti-scoring.test.ts` checks its SHA-256, the five synthetic students (100.0, 72.7, 49.0, 42.5, 37.0) and the demo attempt (44.69 automatic, 72.69 total). The file is a reconstruction from the dossier, because the original was not supplied (see `QUESTIONS.md`).
4. **The 45 assisted points come only from faculty**, in the dashboard's marking queue. Until a named person confirms them, the report says "Provisional until faculty confirm".
5. **Publishing is gated.** `src/domain/studio.ts` `publish()` throws unless `validateKey` passes and every claim carries a named approver. Editing a claim, or an exhibit a claim cites, withdraws that claim's approval.

## Student loop

`/play/:caseId` runs the nine steps of brief §7.2 against a case. `src/domain/attempt.ts` holds the step gates (`canAdvance`): the initial decision locks before the memo opens, every claim needs a category and a confidence before pushback, and the audit locks once pushback starts. `src/domain/pushback.ts` picks the claims to push back on from the case file's prewritten lines. `src/domain/retrieval.ts` answers Evidence Room questions by keyword ranking (BM25) over exhibit sentences, with half credit for question words found elsewhere in the same exhibit or in its title, and returns up to three sentences verbatim, or "Not in the evidence." below the threshold. It matches words, not meaning: "tied to one buyer" does not meet "exclusive", and "March" does not meet the table heading "Mar". `src/domain/retrieval.test.ts` holds the labelled question set the threshold was tuned on. Submitting freezes the attempt and opens `/report/:attemptId`.

## Faculty side

`/studio` and `/dashboard/:caseId` sit behind a passcode (`FacultyGate`). The passcode is in the client bundle and on the judge tour; it is a demo convenience, not access control, and the page says so. A real deployment needs server-side authentication.

- **Studio** (`src/routes/Studio*.tsx`, `src/components/studio/`): case list, new case, import and export JSON, "Draft with AI" (loads a pre-generated draft; no model is called), and a four-tab editor ending in the publish gate. The bundled sample is read-only; an editable copy goes through the gate.
- **Dashboard** (`src/routes/Dashboard.tsx`, `src/components/dashboard/`): this browser's submitted attempts, or a seeded SIMULATED class of 40 (`src/domain/simulate-class.ts`) under a persistent banner; summary, reliance profiles, a per-claim heatmap, Discuss first, a full-screen Debrief mode and the assisted-score marking queue. CSV export labels every simulated row.

## Source gating

Every external statistic is cited by a Source Register ID. `sources.json` records `contentVerified` (a date, or null) for each source. `<Sourced ids>` renders its children only when every cited source has a date, so an unverified finding is held back rather than shown. On 2026-12-12 only S1 and S4 are verified.

## Builds

| Command                | Output                   | Router                | Use                                                                                       |
| ---------------------- | ------------------------ | --------------------- | ----------------------------------------------------------------------------------------- |
| `npm run build`        | `dist/`                  | `createBrowserRouter` | Vercel. Fonts are preloaded; route chunks are preloaded for the first page.               |
| `npm run build:single` | `dist-single/index.html` | `createHashRouter`    | One file with everything inlined, fonts included; opens from disk with no network at all. |

`__SINGLE_FILE__` is a compile-time constant that selects the router and skips route preloading.

## Hosting and security

`vercel.json` sets the SPA rewrite, long-cache headers for hashed assets, and the security headers: a CSP of `default-src 'self'` with no `unsafe-inline` or `unsafe-eval`, HSTS, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` and `Permissions-Policy`. Markdown is rendered with react-markdown with raw HTML off; the code has no `dangerouslySetInnerHTML`. There are no `/api` routes in this build, so there are no server inputs to limit; `.env.example` lists the variables a future Live Mode would read server-side only.

## Not built

Live Mode (brief §7.7): the serverless `/api` endpoints, the model calls and their fallbacks. The `liveAi` flag in `src/lib/features.ts` is off while `LLM_PROVIDER = none`, and no UI depends on it.
