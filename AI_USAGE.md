# AI usage

Two separate questions: does the app call AI while people use it, and was AI used to build it.

## 1. In-app AI prompts

**None in this build.** `LLM_PROVIDER = none`, so the app calls no language model, in the browser or on a server. There are no `/api` routes and no prompt templates in the code. Brief §11 asks for "every in-app AI prompt with its version"; the honest answer is that the list is empty.

What the app does in place of the AI roles in brief §7.7:

| Role in the brief      | What this build does instead                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Case drafting (Studio) | "Draft with AI" loads a draft case that was generated in advance (see section 2) and labels it as pre-generated.         |
| Memo author            | The memo is fixed text in the case file.                                                                                 |
| Evidence Room          | Keyword ranking (BM25) over the exhibits; answers are exhibit sentences quoted word for word, or "Not in the evidence.". |
| Pushback               | Prewritten lines from the case file, chosen by fixed rules (`src/domain/pushback.ts`).                                   |
| Assisted scoring       | Faculty mark the 45 assisted points in the dashboard. Nothing pre-fills them.                                            |
| Report feedback        | Fixed rules over the answer key and the engine's diagnostics.                                                            |

If Live Mode is built later, each prompt must be added here with its version, its model and the fallback that runs when the call fails.

## 2. AI used to build the app

The app was built with **Claude, by Anthropic**, working as a coding agent in Claude Code (cloud sessions) on 2026-12-12. The prompts it was given are listed in section 3. Claude wrote the code and tests, and produced the items below. None of them has been reviewed by a person yet unless stated.

| Item                                                                                        | Where                                                       | Status                                                                                                                                       |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The Kasauti scoring engine, reconstructed from dossier §7.1–7.7                             | `src/engine/kasauti-scoring.js`                             | The original file was not supplied. The reconstruction reproduces every number the dossier publishes; it should be replaced by the original. |
| Eight pushback lines in the sample case (C1, C2, C3, C5, C7, C8, C9, C10)                   | `src/content/cases/sahyadri-valley-fpo.json`, `draft: true` | Drafts. Shown to students with a "Draft line … awaiting faculty review" note. The C4 and C6 lines are the dossier's.                         |
| Two Debrief prompts (C4, C6), adapted from dossier §12.2                                    | same file, `debrief_prompt`                                 | Adapted wording; not verbatim.                                                                                                               |
| Per-claim difficulty for the SIMULATED class, chosen to reproduce the dossier's §12.2 table | `src/domain/simulate-class.ts`                              | Invented parameters, labelled SIMULATED everywhere they appear.                                                                              |
| The second case, Koravali Weavers (memo, exhibits, key, pushback)                           | `src/content/cases/drafts/koravali-weavers.draft.json`      | Draft, unverified, hidden from Judge Mode; loaded only by "Draft with AI" in the Studio.                                                     |
| UI text that is not quoted from the brief or the dossier                                    | `src/routes/`, `src/components/`                            | Not yet reviewed by a person.                                                                                                                |

The sample case itself (brief, exhibits, memo, claims, key, omissions) is the dossier's §11, used verbatim.

## 3. Prompts given to the coding agent

Verbatim, in order, on 2026-12-12. The decisions and problems that followed each one are in `BUILD_LOG.md`.

1. The full build brief, saved unchanged as [`docs/BUILD_BRIEF.md`](docs/BUILD_BRIEF.md), with three skill invocations: `/art:art`, `/productivity:start` and `/dataviz`.
2. "Deploy my model"
3. "try again"
4. "continue"
5. "yes"
6. "continue"
7. The concept dossier (.docx) attached, with: "From now on wards, I want you to complete everything at once, as per the attached plan Then review the project critically; it should reach all the milestones and requirements, and let me know the outcomes."

The dossier is kept out of the repository because the repository is public; the app uses the parts the brief names.
