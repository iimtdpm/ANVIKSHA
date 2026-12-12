# ANVIKSHA · अन्वीक्षा

The Managerial Judgement Lab for the AI Age. Investigate before you believe — or dismiss.

Management students audit an AI consultant's memo claim by claim against an evidence room, face pushback from the AI, and make a decision. A deterministic engine scores them against a faculty answer key (the Kasauti Score); faculty author cases in a Case Studio and debrief the class from a dashboard. Built for PromptEd 2026.

- **Live:** https://anviksha-azure.vercel.app
- **Offline, one file:** `npm run build:single` → `dist-single/index.html` (open it from disk; no network needed)
- **Brief:** [docs/BUILD_BRIEF.md](docs/BUILD_BRIEF.md) · **Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md) · **Build log:** [BUILD_LOG.md](BUILD_LOG.md) · **AI usage:** [AI_USAGE.md](AI_USAGE.md) · **Open questions:** [QUESTIONS.md](QUESTIONS.md)

The sample case (Sahyadri Valley FPO) is fictional and illustrative, and its answer key is pending faculty verification. The class data on the dashboard is SIMULATED, not student data.

## Judge-demo script (5 minutes)

Open https://anviksha-azure.vercel.app/judges. Each step has a "Show me" button; faculty pages open without the passcode from there.

| Time      | Step                | What to show                                                                                                                                                                                                                                 |
| --------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:45 | 1. The problem      | The two verified findings (S1, S4): confidence in AI goes with less critical thinking, and a short literacy text did not stop over-reliance. The point: training must score over-trust and under-trust.                                      |
| 0:45–2:00 | 2. A student round  | The realistic synthetic student's attempt, read-only: commit first, the memo, the audit with the Evidence Room, pushback, the decision. "Or try it yourself" runs the same loop live.                                                        |
| 2:00–3:00 | 3. The report       | 44.7 of 55 automatic points from the engine; the assisted points marked illustrative; the reliance quadrant, calibration and the claim-by-claim key.                                                                                         |
| 3:00–4:00 | 4. The faculty side | The Case Studio review tab: "Publish for students" stays disabled until `validateKey` passes and every claim has a named approver. The sample is read-only; make an editable copy, approve a claim, then edit it: the approval is withdrawn. |
| 4:00–5:00 | 5. The debrief      | The SIMULATED class of 40 in Debrief mode on C4 (the true fact that led to a false conclusion). Reveal the key; then close it and show the heatmap and Discuss first. (The marking queue lists real attempts only, under "This class".)      |

Reset everything with "Reset all demo data" at the bottom of the judge page. Faculty passcode, if asked: `kasauti-2026` (a demo gate kept in the browser, not access control).

## Routes

| Route                                                           | What it is                                                                             |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `/`                                                             | Landing: evidence, failure modes, workflow, the Kasauti Score, for faculty             |
| `/play/:caseId`                                                 | The nine-step student loop                                                             |
| `/review/:attemptId`                                            | A submitted attempt, read-only                                                         |
| `/report/:attemptId`                                            | The Kasauti Score report                                                               |
| `/judges`                                                       | The 5-minute judge tour, documents, reset, credits                                     |
| `/about`, `/teaching-note`, `/ai-transparency`, `/concept-note` | Background pages                                                                       |
| `/studio`, `/studio/:caseId`                                    | Case Studio (passcode)                                                                 |
| `/dashboard/:caseId`                                            | Class dashboard and Debrief mode (passcode); `?data=simulated` for the simulated class |

## Demo Mode and Live Mode

**Original classroom case** runs in Demo Mode and is offline-capable, deterministic, no account and no API key. The Evidence Room answers by keyword retrieval over the exhibits, pushback lines are prewritten in the case file, and "Draft with AI" loads a pre-generated draft. Its data is stored in the browser's `localStorage`.

**Decision Lab** at /lab offers four optional server-side interactions with local fallback. See [teaching engine setup and verification](docs/quick-commerce.md). Live provider verification is pending.

## Setup

Requires Node 20 or later.

```bash
npm ci
```

```bash
npm run dev
```

## Scripts

| Script                        | What it does                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `dev`                         | Vite dev server                                                                                        |
| `build`                       | type-check, then production build to `dist/`                                                           |
| `build:single`                | one self-contained `dist-single/index.html` that runs from disk                                        |
| `preview`                     | serve `dist/` on port 4173                                                                             |
| `test`                        | unit and component tests (Vitest), including the engine tests                                          |
| `test:e2e`, `test:a11y`       | Playwright end-to-end and axe tests (run `npm run build` first)                                        |
| `test:offline`                | builds the single file, then runs the loop with the network off, served and from disk                  |
| `test:prod`                   | the e2e and axe suites against `PLAYWRIGHT_BASE_URL` (production smoke test)                           |
| `qa:screenshots`              | screenshots of every route at 1440, 1024 and 390 px into `qa/screenshots/` (run `npm run build` first) |
| `case:review`                 | renders the draft second case to `docs/cases/koravali-weavers-DRAFT.md` for a reviewer                 |
| `fonts:subset`                | rebuilds the Devanagari wordmark font subset (needs Python fonttools)                                  |
| `lint`, `typecheck`, `format` | ESLint, TypeScript, Prettier                                                                           |
| `check`                       | typecheck + lint + unit + both builds + e2e + axe + offline                                            |

`node scripts/check-links.mjs` checks every Source Register link and writes `qa/link-check.md`.

## Environment variables

Offline practice needs no credentials. Configure the six variables in `.env.example` on the server for provider access. Never prefix them with `VITE_` and never commit `.env`.

## Deployment (Vercel)

`vercel.json` holds the build settings, the single-page-app rewrite and the security headers (CSP without inline or eval exceptions, HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

To deploy from the dashboard, import the GitHub repository (preset Vite, no environment variables). To deploy by hand:

```bash
npx vercel deploy --prod
```

Then run the smoke test against the live site:

```bash
PLAYWRIGHT_BASE_URL=https://anviksha-azure.vercel.app npm run test:prod
```

## Data and privacy

Attempts, Studio cases and the approver's name stay in the browser that made them. The separate Decision Lab stores progress per tab, sends stage metadata and shares selected inputs when help is requested. Use Clear session there to erase progress. "Reset all demo data" on the judge page clears them.
