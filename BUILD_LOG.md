# Build log

Recorded as the work happens, for the competition prompt log. Nothing here is reconstructed after the fact.

## 2026-12-12 — Session 1 (Claude Code, cloud session)

### Prompt received

The full build brief, saved verbatim in [`docs/BUILD_BRIEF.md`](docs/BUILD_BRIEF.md). It was accompanied by three skill invocations: `/art:art` (silent request-structuring), `/productivity:start` (task and memory files) and `/dataviz` (chart method; applied when charts are built).

### Phase 0 — Read and plan

- **Problem found:** the repository was empty (no commits, no remote branches) and there was no `inputs/` folder. The dossier path in the brief points to the author's own computer, which was not connected to the session. A Google Drive search (titles and full text for "ANVIKSHA", "Kasauti", "PromptEd", "Concept_Dossier", "Sahyadri", "scoring", "sample-case", "simulate-class", "test-scoring") returned no matching files.
- **Decision:** did not rewrite the engine or invent case content, because the brief forbids both. Wrote [`PLAN.md`](PLAN.md) as provisional and listed the blocker in [`QUESTIONS.md`](QUESTIONS.md) (B1).
- **Departure from the brief's order:** the brief says to read all inputs before writing code. With the inputs unavailable, I built only the parts that the brief itself fully specifies (stack, tokens, layout shell, hero copy). None of it is derived from dossier content.
- **Network findings (2026-12-12):** the session's proxy refused `arxiv.org` and `api.vercel.com`. Consequences: the Source Register link check and the Vercel deploy cannot run from this container as configured (QUESTIONS.md B3, B4).

### Phase 1 — Foundation (partial)

- **Versions.** Installed current stable versions with `--save-exact`, with three deliberate exceptions:
  - TypeScript **6.0.3**, not 7.0.2: typescript-eslint 8.75.0 declares `typescript >=4.8.4 <6.1.0`.
  - `@playwright/test` **1.63.0**, not 1.66.0: the container's preinstalled Chromium (build 1243) belongs to Playwright 1.63.
  - `playwright-core` **1.63.0** added explicitly: `@axe-core/playwright` declares `playwright-core >= 1.0.0` as a peer, and npm resolved it to 1.66.0, whose `Page` type did not match 1.63 (`TS2739: missing getByRef, webmcp`). Pinning it deduplicates to one version.
- **Charts:** chose hand-built SVG over Recharts (brief §5 asks to pick one). Reasons: bundle size for the Lighthouse target, and full control of screen-reader text and the hatched "provisional" segment of the touchstone bar.
- **Contrast check** of the brief's palette (WCAG relative luminance, measured with a script):
  | Pair                                                 | Ratio             | Result                                | Change                                                                                                          |
  | ---------------------------------------------------- | ----------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
  | Gold #C9A227 on parchment                            | 2.18              | fails text (4.5) and focus-ring (3.0) | added `gold-deep` #8A6A0A (4.57) for text and focus rings on light; #C9A227 kept for fills and on basalt (5.91) |
  | Contradicted #B5523B on parchment                    | 4.48              | fails 4.5 by 0.02                     | → #A24A35 (5.32)                                                                                                |
  | Contested #B7791F on parchment                       | 3.29              | fails                                 | → #96600F (4.77) for text; #B7791F kept as `contested-fill`                                                     |
  | Verified #2F7D5B on parchment                        | 4.51              | passes (narrowly)                     | unchanged                                                                                                       |
  | Unsupported #5B6475, Misleading #7A3E6E, Ink #1B1F3B | 5.38, 6.92, 14.52 | pass                                  | unchanged                                                                                                       |
- **Router:** `createBrowserRouter` for the web build, `createHashRouter` for the single-file build, switched by a compile-time constant. A path router cannot resolve routes under `file://`.
- **Feature flags** (`src/lib/features.ts`): every route not yet built is off, and the nav and footer show only enabled routes, so there are no dead links.
- **Accessibility fix:** axe reported `label-content-name-mismatch` on the home link (its `aria-label` "ANVIKSHA home" did not contain the visible Devanagari text). Fixed by removing the `aria-label`, letting the Latin wordmark be the accessible name, and marking the Devanagari line `aria-hidden`. The landing `h1` is now the visible wordmark rather than a screen-reader-only heading.
- **Console guard:** a Playwright fixture fails any test that logs a console error or warning, throws a page error, or receives an HTTP status ≥ 400.
- **Results at end of session 1:** typecheck, lint, 1 unit test, 3 e2e tests and 2 axe tests pass. `dist-single/index.html` (972.5 kB, of which most is inlined fonts) opens from disk at 1440, 1024 and 390 px with no console errors.
- **Not done in Phase 1, and why:** engine import and ported engine tests — the engine file is not available.

### Deploy preparation (same session, after "Deploy my model")

- Added `vercel.json`: Vite preset, `npm ci` + `npm run build`, SPA rewrite to `index.html` (Vercel serves real files first), long-cache headers for hashed assets, and security headers: CSP `default-src 'self'` with no `unsafe-inline` or `unsafe-eval`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS.
- Tested the CSP by serving `dist/` locally with the same headers: `/` and an unknown route loaded with zero console errors or CSP violations, and the self-hosted Fraunces font loaded.
- What a deploy ships today is the Phase 1 foundation only (hero page and not-found page). The rest waits on `inputs/`.

### Phase 8 — First production deploy (foundation only)

- **Network:** created a personal cloud environment "ANVIKSHA" (user-approved) allowing `api.vercel.com` and `vercel.com`; later added `anviksha-azure.vercel.app` for the smoke test. The Default environment was left unchanged.
- **Credential:** a Vercel token was saved through the secure credential form; the proxy injects it, so it never appears in this repository or in chat. The first check returned `403 invalidToken`; after the user retried, `GET /v2/user` returned 200.
- **Problems and fixes:**
  - Vercel CLI 69.1.0 rejects a `--token` containing `-` → used a placeholder without one (the proxy replaces it).
  - Deploy failed with `400`: project names must be lowercase, and the folder is `ANVIKSHA` → `vercel link --project anviksha`.
  - `vercel link` wrote a `VERCEL_OIDC_TOKEN` to `.env.local` → already git-ignored; `.vercelignore` also excludes `.env.*`, so it is neither committed nor uploaded. `.vercel/` added to `.gitignore`.
- **Result (2026-12-12):** production URL https://anviksha-azure.vercel.app (Vercel build on Node 26.x, ~15 s). Project protection is Vercel's standard setting (`all_except_custom_domains`): the production domain is public; per-deployment URLs require Vercel login.
- **Smoke test against production:** `/`, `/no-such-page`, `/robots.txt`, `/favicon.svg` return 200; CSP, HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` headers present. The Playwright suite run with `PLAYWRIGHT_BASE_URL` set: 3 e2e + 2 axe tests passed, no console errors or warnings.
- **Not yet done for the Phase 8 gate:** the brief's production smoke test covers the full student loop, which does not exist yet.

### Session 1, after "continue" — source checks, evidence cards, font subset

- **Inputs still missing.** Re-checked before starting: the remote has only this branch, Google Drive has no files modified since 2026-12-11, and no computer folder is connected. Worked only on items the brief fully specifies.
- **Network:** user approved adding the 16 Source Register hosts to the ANVIKSHA environment.
- **Link check** (`scripts/check-links.mjs` → `qa/link-check.md`): 18 of 19 resolve. S3 (`peer.asee.org`) answers 403 behind a Cloudflare bot check and is recorded as "link could not be verified on 2026-12-12".
  - **Problem and fix:** the first version of the script retried bot-blocked links in a headless browser with a browser user agent. Claude Code's safety classifier stopped a follow-up request to that site as an attempt to get past its bot protection. I agree with the call: I removed the browser retry, the script now identifies itself honestly, and a refused link is recorded for a person to check by hand.
- **Content verification of the three landing statistics** (`qa/source-verification.md`), read from the sources on 2026-12-12:
  - S1: n = 319 and the association sentence match the Microsoft Research page word for word.
  - S4: n = 36, 52.1% and 36.84% vs 19.12% match the arXiv PDF (v2). **The brief's wording "raised … from 19.1% to 36.8%" is misleading** (two groups, not before/after); the app words it as a group comparison.
  - S2: not verified; SSRN refuses scripted reads. The S2 card is held back (`verified: false`) per the brief's rule.
- **Landing:** added the evidence cards (S1, S4) with figure, finding, study, citation chip (opens in a new tab) and caveat. Unit tests pin the register IDs, the card sources, the S2 hold-back and the S4 wording; an e2e test checks the cards and link attributes.
- **Performance:** subset Noto Serif Devanagari to the wordmark glyphs with fonttools (`scripts/subset-deva.sh`, `npm run fonts:subset`): 127 kB → 5 kB, OFL licence copied beside it. The conjunct क्ष still shapes correctly (checked in a screenshot).
- **Redeployed** to https://anviksha-azure.vercel.app. Production smoke test: 6 of 6 Playwright tests pass (4 e2e, 2 axe).
- **Lighthouse on production `/`** (`qa/lighthouse.md`): 100 / 100 / 100 / 100 on Performance, Accessibility, Best Practices and SEO, on both desktop and mobile presets. `/play/...` is not built, so that half of the gate is still open.
- **Problem and fix:** `npm run check` failed once with "error when starting preview server": the e2e run's server had not released port 4173 before the a11y run started its own. `check` now runs both Playwright projects in one call with one server.

### Session 1 — second case drafted (user answered "yes" to brief §14 Q7)

- **Interpretation:** the user replied "yes" to a message whose only yes/no question was "A second case for round 2: yes or no." Taken as approval to draft the parallel case.
- **What was built**, without the inputs:
  - `src/content/cases/drafts/koravali-weavers.draft.json`: a fictional handloom producer company weighing a three-year exclusive marketplace agreement. 8 exhibits (6 strong, 2 weak), a 10-claim AI memo, answer key with explanations, decisive sources, weak-source traps, 3 focus claims (C4, C8, C10), omissions O1–O4, and pushback lines all marked `draft: true`. Flagged `status: draft`, `verified: false`, `hidden_from_judge_mode: true`; not imported by the app.
  - Parallel structure: C4 = headline vs net price (₹1,500 listed vs ₹1,110 net per saree kept, ₹1,057 after pilot returns, against ₹1,000 from traders); C6 = a seasonal pattern that holds in all three years; C8 = a working-capital gap (about ₹15.3 lakh needed against ₹12.4 lakh available).
  - `src/domain/numbers.ts`: the Studio figure check from brief §7.4 (Indian digit grouping and lakh/crore units; a figure passes if it is in the exhibits or one arithmetic step from two exhibit numbers). It is a heuristic, and the code comment says so.
  - Tests (17 new): every figure in the answer key and the E1 accounts is recomputed; claim markers, memo quotes, source references, trap credibility and draft flags are checked; the figure check finds no unsupported figure in any claim.
  - `scripts/render-case.mjs` (`npm run case:review`) renders `docs/cases/koravali-weavers-DRAFT.md` with a verifier checklist.
- **Problem and fix:** the memo-quote test failed because claims end with a full stop while the memo puts the full stop after the `[Cn]` marker, and some memo sentences start lowercase after a colon. The test now compares the text directly before each marker, ignoring case and the final full stop.
- **Found while drafting:** the sample case's name "Sahyadri Valley FPO" may be close to a real producer company (QUESTIONS.md B7).

### Session 1, after the next "continue" — student Inquiry Loop (features build only)

- **Inputs still missing**, so this builds the loop's interface against the draft Koravali case. **No scoring of any kind:** the report and Kasauti Score wait for `kasauti-scoring.js`. After Submit the app says the engine is not installed and that nothing is scored by any other method.
- **Hidden from production.** `__FEATURES_PREVIEW__` is true only in `vite dev` and `vite build --mode features` (→ `dist-features`). The Play route is lazy-loaded behind the flag and the draft case is registered only under it. Checked after the final build: `dist` contains no "Koravali", "working definition" or "Marketplace M", and an e2e test asserts `/play/koravali-weavers` is a not-found page on the production build. (The earlier note that the draft is "not imported by the app" is now true of production only.)
- **What was built:**
  - Domain: Zod case schema, category definitions (flagged as working definitions until the brief or engine confirms them), BM25 evidence retrieval that returns only verbatim exhibit sentences or "Not in the evidence.", pushback selection per brief §7.2 step 6, and the step gates.
  - State: attempts persisted in `localStorage` under `anviksha:v1:attempts`.
  - UI: all nine steps (Brief, Commit first, AI memo, Audit with a sticky Evidence Room or a phone drawer, Evidence Room, Pushback, What did the AI miss?, Focus reasoning, Decision), a stepper that only opens steps whose gates are met, an optional timer, and focus moved to each step heading.
  - Rules enforced: the initial decision locks before the memo opens; the audit locks once pushback starts; the recommendation must be 1–150 words; a submitted attempt is frozen and is never deleted by "Start a new attempt".
- **Tests:** 42 unit tests (12 new: store, step gates, final labels after hold or revise, slider) and 4 new browser tests on the features build: honest labels and commit-first; the full loop to submission with axe on six screens; no sideways scrolling at 390 px; the phone drawer. `npm run check` now builds both bundles and runs all three Playwright projects; it passes.
- **Problems found and fixed** (all by tests or by looking at screenshots, none reported by a user):
  1. `start()` replaced a submitted attempt with a fresh one, so the "submitted" message vanished at once, and "Start a new attempt" deleted the submitted record. Fixed in the store, with tests.
  2. The confidence slider recorded 60% when a student merely tabbed onto it (any key-up committed). It now commits only on slider keys or a click.
  3. Each category's rule text sat inside its label, so screen readers read it as part of the name and again as the description. Moved out of the label.
  4. The green "Strong" badge text was 4.38:1 on its tint (AA needs 4.5:1). Added `verified-ink` #256A4B (5.16:1); #2F7D5B is kept for icons and borders.
  5. Wide exhibit tables on a phone could not be scrolled by keyboard. Now a focusable, labelled region.
  6. Screenshots showed the category buttons clipped on desktop ("Contradicte") and the Audit step 614 px wide on a 390 px phone. Cause: grid items with `min-width: auto` around truncated text. Fixed with `minmax(0, 1fr)` tracks; a regression test now checks every step at 390 px.
  7. The nav change pulled Zod into the production bundle (329 kB → 409 kB) because the schema module's top-level calls looked like side effects. Declared `"sideEffects": ["**/*.css"]` in `package.json`; production is back to 329 kB with no Zod. The single-file build still includes its fonts.
  8. Vite 8 refuses a second `vite preview` in one project; the features server uses Vite's own `--bypass-lock` (different folder, different port).
- **Not redeployed.** Production pages are unchanged except 70 bytes of nav logic that renders nothing while no case is published.

## 2026-12-12 — Session 1, after the dossier arrived: Phases 2–8

### Prompt received

The concept dossier (.docx) attached, with: "From now on wards, I want you to complete everything at once, as per the attached plan Then review the project critically; it should reach all the milestones and requirements, and let me know the outcomes."

### Inputs and a decision about them

- The upload was the dossier only. The `kasauti-scoring/` folder (engine, `test-scoring.mjs`, `simulate-class.mjs`, `sample-case.json`, README) was **not** in it.
- The dossier was converted to Markdown as `inputs/dossier.md` for reading. **The GitHub repository is public**, so `inputs/` is in `.gitignore` and `.vercelignore`: the dossier is neither committed nor deployed. The app uses the parts the brief names (§11 case content verbatim, §7 rubrics and formulas, §12 examples).

### Phase 2 — Case data (commit 264db0e)

- **Departure from the brief, stated openly:** the brief says to use `kasauti-scoring.js` as is. With the file missing, the engine was **reconstructed** from dossier §7.1–7.7 and marked so in its header (`ENGINE_VERSION = '0.1-reconstructed'`). It reproduces every number the dossier publishes: the five synthetic students (100.0, 72.69, 48.97, 42.5, 37.0) and the realistic student's dimension scores and Brier score. Its SHA-256 is pinned by a test. Each interpretation needed where §7.3 is terse is listed in the file header. QUESTIONS.md B9 asks for the original.
- Sample case: dossier §11 verbatim. The dossier gives pushback lines for C4 and C6 only; the other eight were written for this build and flagged `draft: true`.
- Simulated class: the original `simulate-class.mjs` was also missing. The reconstruction reproduces the dossier's §12.2 summary and per-claim table by construction, but its median (63.4) and range (32.0–87.8) differ from the dossier's (60.4; 44.9–77.1). Recorded in the code and in QUESTIONS.md B10.

### Phase 3 — Student loop and report (commit 195dccb)

- Submit opens `/report/:attemptId`, which scores the final labels with `scoreAttempt`. The automatic 55 show at once; the total and level wait for assisted points. The judge demo attempt can be stepped through read-only at `/review/demo-realistic`.
- The features build was retired. `framer-motion` was unused and removed.

### Phase 4 — Landing, About, Judge tour (commit a2502c6)

- Landing sections, About, teaching note, AI transparency, concept note and the five-step judge tour.
- **Source gating:** `sources.json` records `contentVerified`; `<Sourced>` renders a claim only when every source it cites is verified. Only S1 and S4 are verified, so the S2 card, "Why the name" (S20–S23) and most About findings are held back, not shown.

### Phase 5 — Studio and dashboard (commit e6886bc)

- Case Studio with the publish gate (`validateKey` plus a named approver on every claim; editing a claim or a cited exhibit withdraws its approval), import and export, and "Draft with AI" loading a pre-generated draft.
- Dashboard with this browser's attempts or a SIMULATED class of 40 under a sticky banner, a single-hue heatmap, Discuss first, Debrief mode and the assisted-score marking queue.
- **Problems found and fixed:**
  1. Zod leaked into the student bundle because `pushback.ts` imported `isSound` from the schema module. Moved `isSound` to `categories.ts`; Zod is now only in Studio chunks.
  2. The faculty unlock was lost on reload. Now kept in `sessionStorage` for the tab.
  3. The dashboard overflowed a 390 px screen (the heatmap's grid item had a min-content width of 640 px). Fixed with a `minmax(0, 1fr)` track.
  4. The SIMULATED banner first said the simulation "reproduces the dossier example"; its median and range do not. Reworded.
  5. Heatmap mid-range cells measured 4.23:1 behind dark text in axe. Cells in that band now switch to white text, so every figure reaches 4.5:1; a unit test checks contrast across 0–100% and that the ramp never gets lighter as the share grows.
  6. Judge tour step 1 did not scroll to `#evidence` (lazy pages render after the router's scroll). Added scroll restoration and a hash-scroll hook.

### Phase 6 — Live AI: skipped

`LLM_PROVIDER = none`. No `/api` routes, no model calls. AI_USAGE.md says so.

### Phase 7 — Polish and QA (commit aecaedc)

- **Offline:** a Playwright project completes the loop on the served build with every non-origin request aborted, and from `dist-single/index.html` opened from disk with the network off.
- **Lighthouse (local):** `/play` mobile first scored 80 (LCP 3.2 s, CLS 0.24 from the footer jumping while the lazy page loaded). A full-height loading placeholder and an early chunk preload brought it to 92 locally; a font preload made no measurable difference; bundling Play into the entry made it worse (73) and was reverted.
- **Visual QA:** every route captured at 1440, 1024 and 390 px (`npm run qa:screenshots`) and reviewed. Eight problems fixed and re-checked; the list is in `qa/visual-qa.md`.
- **Honesty fix found during the docs pass:** the AI transparency page said pushback lines "come from the approved case file". The sample case is not faculty-approved and eight of its lines are drafts. The page now says so, and the Pushback step labels draft lines for students.
- **Source verification:** a scripted read of the remaining Source Register pages was stopped by Claude Code's permission classifier. I did not retry it another way. S2, S3 and S5–S23 stay unverified and their claims stay hidden (QUESTIONS.md B6).
- **Security and hygiene:** no key patterns in `dist` or `dist-single`; no `dangerouslySetInnerHTML`; raw HTML off in Markdown; CSP and security headers in `vercel.json`. `npm audit`: 0 vulnerabilities. The one `todo` string in the bundle is inside the engine's placeholder-name filter (`isNamedApprover` rejects names such as "TBD" or "todo"), not a TODO marker; the engine is pinned, so it stays. `@testing-library/user-event` was unused and removed.
- **Problem and fix:** two Playwright runs started back to back sometimes failed with Vite's "Found another Vite preview process" lock, because the first run's server had not exited. Wait for it to exit before starting the next run.

### Phase 8 — Deploy

- Deployed to https://anviksha-azure.vercel.app (Vercel CLI 69.1.0; the production alias serves the same entry bundle as the local build).
- **Production smoke test:** 45 of 45 pass (every e2e flow, including the full student loop, the publish gate, the SIMULATED dashboard, the judge tour and Reset, plus axe on every page).
- **Lighthouse on production:** 100/100/100/100 on `/` (desktop and mobile); 99 and 97 Performance on `/play` (desktop, mobile) with 100 on the other three. Details in `qa/lighthouse.md`.
- `npm run check` before the deploy: typecheck, lint, 102 unit tests, both builds, 47 Playwright tests (20 e2e, 25 axe, 2 offline) — all pass.

### After "Continue and deploy my project"

- **Fixed:** the `/play` desktop layout shift (CLS 0.08). Cause: on a first visit Play returned nothing for one frame while it created the attempt, so the footer jumped up into view and back down. Play and the route fallback now share a full-height `Loading` placeholder.
- `npm run check`: all pass (102 unit, 47 Playwright).
- **Redeployed** from the latest commit; production serves the same entry bundle as the local build.
- **Production smoke test:** 45 of 45 pass.
- **Lighthouse on production:** `/` 100/100/100/100 (desktop and mobile); `/play` 100/100/100/100 desktop (CLS 0) and 97/100/100/100 mobile (LCP 2.4 s).

### Verification by driving the live site (after "/verify … critically review this")

- Drove production in Chromium as a user would: the full student loop, the report before and after faculty marking, the Studio publish gate end to end, the SIMULATED dashboard and Debrief mode, the judge tour, Reset; the single-file build from disk with the network off; phone width; HTTP responses.
- **Defect found and fixed:** a tab opened before a redeploy asked for a page chunk that no longer existed; Vercel answered with `index.html` (200), and the user saw React Router's raw "Unexpected Application Error!" screen. Fix: a route error screen that reloads once for a chunk-load error (guarded against loops) and shows a plain message otherwise; `vercel.json` no longer rewrites `/assets/*`, so a missing asset is a 404. Two e2e tests cover it. Re-checked on production after the deploy.
- Raw HTML and `javascript:` links typed into an exhibit by a faculty author are shown to students as text, with no element created and no script run.
- `npm run check`: all pass (102 unit, 49 Playwright). Production smoke test: 47 of 47.
- The recipe is saved in `.claude/skills/verify/SKILL.md`.
- **Second defect found, in the Evidence Room:** on production, "When does Platform Q pay?" answered "Not in the evidence." and "How many days does Platform Q take to pay?" quoted the mandi's 1–3 days (E1), although the term sheet says "Payment: 45 days from delivery." (E3), the fact that decides claim C2. The judge demo attempt's stored answer to "How many days until Platform Q pays?" was only the interview line (E6); no page shows a stored answer except the student's own Evidence Room, so that one was not visible. Causes: the stemmer never reduced "payment", "pays" or "paid" to "pay", and the clause never names Platform Q (only the term sheet's title does), so no single sentence scored above the threshold of 3.
- **Fix:** a stricter light stemmer (plural -s from four letters, -ment, -ity, final -e, "paid" and "sold"); each sentence also gets half credit for question words found elsewhere in its exhibit or in the exhibit's title; threshold lowered to 2.5. Chosen on a labelled set I wrote after seeing the failures — 36 answerable and 24 unanswerable questions over both bundled cases — so it is tuned on its own test set and may do worse on questions nobody has tried:

  | | Needed exhibit returned | Needed exhibit first | Unanswerable questions answered |
  | --- | --- | --- | --- |
  | Before | 28 of 36 | 24 of 36 | 2 of 24 |
  | After | 35 of 36 | 32 of 36 | 3 of 24 |

  The three unanswerable questions that now get a quote ("What is the GDP of India?", "What is the interest rate on a home loan?", "Who founded Marketplace M?") get a verbatim sentence that is visibly off-topic; I judged that less harmful than a false "Not in the evidence.", which tells a student a fact is absent. Still missed: "Is the deal exclusive?" (the exclusivity clause is long and scores low). Second and third quotes are noisier: payment questions now also show "Platform Q buys *up to* 80 tonnes…".
- The help line now says the search matches words, and a miss adds "Try other words, or read the exhibits below." under the brief's "Not in the evidence.". The e2e test now checks that the payment question is answered from E3, not merely from some exhibit, which is how this slipped through.

- **Third, found while re-checking the fix live:** the quote "Platform Q buys \*up to\* 80 tonnes" showed Markdown asterisks to students (as did the E5 survey question). Quoted sentences now drop paired emphasis as they already dropped bold; footnote and escaped asterisks stay. Unit tests pin the three real cases.
- `npm run check`: all pass (107 unit, 49 Playwright).
