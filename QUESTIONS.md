# Questions and items that need a person

First written at the end of Phase 0 on 2026-12-12; updated at the end of Phase 8 the same day. Open items first.

## Open

### B9 — The scoring engine is a reconstruction (needs the original file)

The brief says to use `kasauti-scoring.js` as is. The dossier arrived as a .docx without the `kasauti-scoring/` folder, so the engine in `src/engine/kasauti-scoring.js` was **reconstructed** from dossier §7.1–7.7. It reproduces every number the dossier publishes (100.0, 72.7, 49.0, 42.5, 37.0; the demo attempt's 44.69 automatic and 72.69 total; Brier 0.096), and the file header lists each interpretation needed to get there. Matching the published numbers does not prove the formulas are the same as the original's on every input.

**Action:** send the original `kasauti-scoring/` folder (engine, `test-scoring.mjs`, `simulate-class.mjs`, `sample-case.json`). Replace the file, update the pinned hash in `kasauti-scoring.test.ts`, and run `npm run check`; any difference will show up there.

### B10 — The SIMULATED class differs from the dossier on two figures

`src/domain/simulate-class.ts` is also a reconstruction. It reproduces the dossier's §12.2 summary by construction (n = 40, mean 61.4, accuracy 63% against confidence 83%, profiles 19 / 14 / 4 / 3, 36 of 80 trap opportunities, Discuss first C4, C6, C2, and the per-claim table). Its **median is 63.4 and its range 32.0–87.8**, against the dossier's 60.4 and 44.9–77.1. The dashboard shows the simulator's own numbers, so they are internally consistent, but a judge comparing with the dossier would see the difference. The original `simulate-class.mjs` would settle it.

### B5 — Items marked "confirm" in CONFIG

- **Institution:** "IIM Tiruchirappalli", shown in the credits as given.
- **Track:** "Student", shown as given; please confirm with the organisers.
- **Kautilya verse:** paraphrased via S21 until you verify the wording against Kangle. (The paraphrase sits in "Why the name", which stays hidden until S20–S23 are verified; see B6.)
- **CASE_VERIFIED = no:** the app shows "Illustrative case — pending faculty verification". A faculty member checking the ten keys would remove the badge.

### B6 — Sources that need a person (17 of 19 not verified in content)

Only **S1** and **S4** have been read and checked against the source (`qa/source-verification.md`). Every claim that cites another source is held back by `<Sourced>`, so these parts of the app are hidden today: the S2 evidence card, "Why the name" on the landing page (S20–S23), and most rows of the About page's findings and foundations.

- **Why they were not checked here:** the S2 site (SSRN) and the S3 site (ASEE) refuse scripted reads, and a later attempt to read the remaining source pages from this session was stopped by Claude Code's permission classifier. I did not try to get around either block.
- **Action:** open each link in `qa/link-check.md`, compare the figures with `src/content/sources.json`, and set `contentVerified` to the date for each source you confirm. The gated content then appears with no other code change.
- **S4 title:** the register cites "Short-term AI literacy intervention does not reduce over-reliance…"; the current arXiv version (v2) is "A Brief AI Literacy Intervention Does Not Significantly Reduce Over-Reliance…". Which title should it show?
- **S4 wording:** the brief says the literacy text "raised" rejection of correct suggestions from 19.1% to 36.8%. Those are two groups, not one group before and after, so the app words it as a group comparison.

### B7 — Is "Sahyadri Valley FPO" too close to a real organisation?

The brief forbids real company names in cases. **Sahyadri Farms** is, as far as I know, a real and well-known farmer producer company in Nashik, Maharashtra, trading in grapes and onions. A fictional "Sahyadri Valley FPO" selling onions is close enough that a judge from the sector may read it as a reference. Not checked against a registry (the MCA site is not reachable from here). Renaming means changing the dossier's §11 text, so it is your call.

### B11 — Eight pushback lines in the sample case are drafts

The dossier gives pushback lines for C4 and C6 only. The other eight (C1, C2, C3, C5, C7, C8, C9, C10) were written in this build, are flagged `draft: true` in the case file, and show students a "Draft line … awaiting faculty review" note. A faculty member should approve or rewrite them.

### B12 — Two category colours are hard to tell apart with colour-blindness

The brief's palette gives Misleading #7A3E6E and Unsupported #5B6475. Measured in OKLab, they differ by ΔE 4.3 under simulated deuteranopia and 11.0 with normal vision, below the usual targets (8 and 15). Every place a category appears also shows its icon and its name, so no meaning rests on colour alone. Changing a brand colour is your call.

### B13 — The faculty passcode is a demo gate

`kasauti-2026` is in the client bundle and on the judge page, by design for the demo. Anyone can open the Studio and the dashboard. Because all data lives in the visitor's own browser, nobody can read anyone else's attempts, but a real classroom deployment needs server-side accounts. Not built.

### B8 — Open items in the draft second case (Koravali Weavers)

Now mapped to the case schema: it passes `validateKey` except that no claim is approved, and every figure the key uses is recomputed in its test. Still open:

1. **Keys and explanations** need review by a named faculty member against the dossier's §7.1 definitions. C10 (price-parity clause) is keyed Contested on a legal ambiguity.
2. **C5 (Unsupported) has no decisive exhibit**, because no strong exhibit addresses it. `validateKey` accepts this; check it is what you intend.
3. **Pushback lines** are all drafts.
4. **Names** ("Koravali", "Marketplace M") are invented but not checked against company registries.

## Resolved

- **B1 — inputs not available.** Resolved 2026-12-12: the dossier (.docx) was attached and converted to `inputs/dossier.md` locally. `inputs/` is in `.gitignore` and `.vercelignore` because the repository is public, so the dossier is neither committed nor deployed. The engine folder was not in the upload (see B9).
- **B2 — second case.** Answered yes; drafted (see B8).
- **B3 — deployment.** Resolved: the ANVIKSHA cloud environment allows `api.vercel.com`, a Vercel token is injected by the proxy, and production is live at https://anviksha-azure.vercel.app.
- **B4 — link check.** Done on 2026-12-12: 18 of 19 links resolve; S3 answers 403 behind a bot check (`qa/link-check.md`). Content verification is B6.
