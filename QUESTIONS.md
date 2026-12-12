# Questions (blocking items only)

Asked once, at the end of Phase 0, on 2026-12-12. Defaults apply where the CONFIG block gives one.

## B1 — The `inputs/` folder is not available to this session (BLOCKING)

The repository `iimtdpm/ANVIKSHA` was empty when this session started (no commits, no branches on the remote). The dossier path in the brief (`C:\Users\anura\OneDrive\...`) is on your own computer, which is not connected to this cloud session. A search of your Google Drive for "ANVIKSHA", "Kasauti", "PromptEd", "sample-case", "simulate-class" and "test-scoring" found nothing relevant.

Without these files I cannot do Phases 1 (engine tests), 2, 3 or 5, because the brief forbids rewriting the engine and forbids inventing case content:

| File                                         | Why it is needed                                                                                               |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `kasauti-scoring/kasauti-scoring.js`         | Must be used as is. All 55 automatic points come from it.                                                      |
| `kasauti-scoring/test-scoring.mjs`           | Five synthetic students; the 72.69 / 44.69 demo assertion depends on it.                                       |
| `kasauti-scoring/simulate-class.mjs`         | Seeded class of 40; the 61.4 / 19 / 14 / 4 / 3 summary assertion depends on it.                                |
| `kasauti-scoring/sample-case.json`           | Answer-key format, claims, decisive sources, traps, focus claims, omissions.                                   |
| `kasauti-scoring/README.md`                  | Engine documentation.                                                                                          |
| `ANVIKSHA_Concept_Dossier.md` (or the .docx) | §11 case content verbatim, §1 promise paragraph, §3.1 2×2, §6 workflow, §7 rubric, §9, §10, §12.1, §17, §21.1. |
| Two GenAI research .docx, two poster .jpg    | Background only; useful but not blocking.                                                                      |

**Fastest fix:** commit the whole `inputs/` folder to this repository on any branch (or `main`) and tell me the branch. Alternatives: upload the folder to Google Drive (I can read .docx, .md and .js there), or connect your computer through Remote Control in the Claude desktop app.

## B2 — Second, parallel case for round 2 (brief §14 Q7) — answered: yes (2026-12-12)

Drafted as `src/content/cases/drafts/koravali-weavers.draft.json`, with a review copy in `docs/cases/koravali-weavers-DRAFT.md`. It is flagged DRAFT, unverified and hidden from Judge Mode, and nothing in the app loads it yet. Open items are in B8.

## B3 — Deployment to Vercel (brief §14 Q2)

This container's network blocks `api.vercel.com`, so I cannot deploy from here. Two ways forward:

1. **Recommended:** you import the GitHub repository in the Vercel dashboard once (framework preset: Vite; no environment variables needed in Demo Mode). Every push then deploys automatically and I verify the preview URL.
2. You allow `api.vercel.com` for this environment and give me a Vercel token through the secure credential form (never in chat).

**Default if no answer:** I prepare `vercel.json` (SPA rewrites, CSP, security headers) and you import the repo.

## B4 — Source Register link check (brief §10, §11)

The same network policy blocks most Source Register hosts (e.g. `arxiv.org` was refused on 2026-12-12). I will write `scripts/check-links.mjs`; it can run here only if you allow those hosts, otherwise you run it once on your machine with `node scripts/check-links.mjs` and commit `qa/link-check.md`. I will not mark a link verified that I did not check.

## B5 — Items marked "confirm" in CONFIG

- **Institution:** "IIM Tiruchirappalli" — shown in the footer and credits as given.
- **Track:** "Student" — shown as given; please confirm with the organisers.
- **Kautilya verse:** paraphrased via S21 until you verify the wording against Kangle (brief §10).
- **CASE_VERIFIED = no:** judges will see "Illustrative case — pending faculty verification". This is honest but weakens the judge demo. A faculty member checking the ten keys before submission would remove the badge.

## B6 — Source checks that need a person (found 2026-12-12)

- **S2 (Bastani et al.)**: SSRN blocks automated reading, so +48% / −17% / "nearly 1,000 students" are unverified. Please check them against the paper; until then the S2 evidence card stays hidden.
- **S3 (ASEE)**: the link sits behind a Cloudflare bot check. Please open it in a browser and confirm it resolves.
- **S4 title**: the register cites "Short-term AI literacy intervention does not reduce over-reliance…"; the current arXiv version (v2, 18 Sep 2026) is "A Brief AI Literacy Intervention Does Not Significantly Reduce Over-Reliance…". Which title should the register show?
- **S4 wording**: the brief says the literacy text "raised" rejection of correct suggestions from 19.1% to 36.8%. Those are two groups, not before and after, so the app words it as a group comparison. See `qa/source-verification.md`.

## B7 — Is "Sahyadri Valley FPO" too close to a real organisation? (found 2026-12-12)

The brief forbids real company names in cases. As far as I know, **Sahyadri Farms** is a real and well-known farmer producer company in Nashik, Maharashtra, which trades in grapes and onions. A fictional "Sahyadri Valley FPO" that sells onions is close enough that a judge from the sector may read it as a reference. I have not checked this against a registry (the MCA site is not reachable from here). Worth checking, and worth renaming if it is that close.

## B8 — Open items in the draft second case (Koravali Weavers)

1. **Category keys** use working definitions, because the dossier §7.1 rules are not available: Verified = strong evidence supports it as stated; Contradicted = strong evidence shows it is false; Unsupported = no strong evidence either way; Misleading = literally true but framed to imply something false; Contested = credible readings of the evidence disagree. C10 (price-parity clause) is keyed Contested on a legal ambiguity; check that this fits your definition.
2. **Field names** for the engine (`key`, `decisive_sources`, `weak_source_traps`, `focus_claims`, `omissions`) are provisional and must be mapped to the `sample-case.json` format before `validateKey` can run.
3. **C5 (Unsupported) has no decisive source**, because no strong exhibit addresses it. If the engine requires at least one, decide what it should be.
4. **Claim mix**: 4 Verified, 3 Contradicted, 1 Unsupported, 1 Misleading, 1 Contested. The brief gives only "10–12 claims, 4–6 Verified, and so on"; the rest of the rules are in the engine.
5. **Names**: "Koravali" and "Marketplace M" are invented, but not checked against company registries.
6. **Pushback lines** are all marked `draft: true`.
7. **Parallel numbering**: where the brief reveals what a case-1 claim tests, case 2 tests the same skill under the same number (C4 headline vs net price, C6 a seasonal pattern, C8 a working-capital gap). The rest of the mapping can only be aligned once case 1 is available.
