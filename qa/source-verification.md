# Content verification of the landing-page statistics

Checked on 2026-12-12 against the sources themselves, not from memory. Only claims marked **verified** may be shown in the app (brief §4: "If a source cannot be verified, do not show the claim").

## S1 — Lee et al. (2025), CHI 2025 — **verified**

Source read: the Microsoft Research publication page that the S1 URL redirects to.

| Brief says                                                           | Source says                                                                                                                                    | Verdict               |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| n = 319 knowledge workers                                            | "We survey 319 knowledge workers"                                                                                                              | matches               |
| higher confidence in GenAI is associated with less critical thinking | "higher confidence in GenAI is associated with less critical thinking, while higher self-confidence is associated with more critical thinking" | matches word for word |

Caveat shown in the app: a self-reported survey; the finding is an association, not a cause.

## S4 — Puppart & Aru (2025), arXiv:2503.10556 — **verified, with one wording fix**

Source read: the abstract page and the full PDF (current version, v2, dated 18 Sep 2026).

| Brief says                                                                      | Source says                                                                                                           | Verdict                         |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| n = 36                                                                          | "(n = 36)"; t-tests reported with df = 34                                                                             | matches                         |
| about 52% of incorrect suggestions were accepted                                | "incorrect recommendations adopted in 52.1% of the trials"                                                            | matches                         |
| a literacy text **raised** rejection of correct suggestions from 19.1% to 36.8% | "under-reliance was higher in the intervention group (M = 36.84 …) than in the control group (M = 19.12 …)", p = .025 | figures match; wording does not |

**Wording fix applied in the app.** 19.1% and 36.8% belong to two different groups (control and intervention), not one group before and after. "Raised … from … to" implies a before/after change that the study did not measure. The app says instead that students who read the literacy text rejected correct suggestions in 36.8% of trials, against 19.1% in the control group.

Context from the paper, shown as the caveat: participants were 12th-grade Estonian high-school students solving eight maths puzzles, a setting far from a management classroom.

**Citation title to confirm.** The Source Register lists "Short-term AI literacy intervention does not reduce over-reliance…". The current arXiv version (v2) is titled "A Brief AI Literacy Intervention Does Not Significantly Reduce Over-Reliance…". The register entry is unchanged; QUESTIONS.md B6 asks which to cite.

## S2 — Bastani et al. (2025), PNAS — **not verified in this session**

The S2 URL resolves (302 to the SSRN abstract page), but SSRN answers 403 to scripted requests, so the page content could not be read. The brief's figures (+48% in practice, −17% on the unaided exam, nearly 1,000 students, a tutor with safeguards largely prevented the loss) were therefore **not** checked against the source here.

Following the brief, the S2 evidence card is **hidden** until a person confirms the figures against the paper and switches the `evidenceS2` flag on (QUESTIONS.md B6).

## S3 — link not verified

`peer.asee.org` returns 403 behind a Cloudflare bot check. Recorded in `qa/link-check.md` as "link could not be verified on 2026-12-12". The entry stays in the register; S3 is not cited on any page yet.
