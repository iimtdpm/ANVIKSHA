# Visual QA

Brief §11: screenshots of every route at 1440, 1024 and 390 px, reviewed against §8, problems fixed, then re-captured.

## How

`npm run build && npm run qa:screenshots` captures 19 views (10 public pages, 8 faculty pages past the passcode, and all nine steps of the student loop as the judge demo attempt) at three widths: 57 full-page images in `qa/screenshots/<width>/`. They are **not committed** (31 MB of PNG in a public repository); the command regenerates them in about 35 seconds.

## Review on 2026-12-12

Reviewed by looking at the images (Claude, in the build session). Earlier in the build, an automated check of 17 routes at the three widths found no sideways page overflow and no console errors; a Playwright test keeps every loop step free of sideways overflow at 390 px.

Problems found in the screenshots and fixed, then re-captured and checked:

| Width | Where                                 | Problem                                                                   | Fix                                                                                       |
| ----- | ------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 390   | Debrief mode                          | "Close debrief" cut off at the right edge                                 | The control row wraps; a test checks all three controls fit at 390 px                     |
| all   | Evidence Room                         | Quoted speech shown with doubled quotation marks (`""…""`)                | Sentences that are already quotations are not wrapped in a second pair                    |
| 390   | Pushback                              | "Your judgement: ⊗ Contradicted , 90% confident" broken across a flex row | Rendered as one sentence with an inline icon                                              |
| 390   | Stepper                               | From step 5 on, the current step was scrolled out of view                 | The stepper scrolls sideways to keep the current step centred                             |
| all   | Review of an attempt                  | Pushback reasons and omissions cut off inside one-line boxes              | Text boxes; they grow with their text where the browser supports `field-sizing`           |
| 390   | About, Teaching note, AI transparency | Prose tables cut off at the right edge (scrollable, but with no cue)      | Below 640 px each row is a card of heading–value pairs; axe runs at 390 px on these pages |
| 390   | Every page                            | Header 215 px tall (nav stacked beside the wordmark)                      | Nav moves under the wordmark in two rows (about 150 px)                                   |
| 390   | Report, claim-by-claim                | Claim text squeezed to one word per line                                  | Claim column has a minimum width inside the scroll region                                 |

Seen and left as they are:

- The dashboard heatmap and the marking queue scroll sideways on a phone. They are faculty tools for a laptop or a projector; the scroll region is keyboard-focusable and labelled.
- Exhibit titles in the Audit step's "Evidence you relied on" list are truncated with an ellipsis at 1024 px; the exhibit ID and credibility stay visible, and the full title is in the Evidence Room beside it.
- In Debrief mode on a phone the outcome bars are short, because the bar column is narrow; the percentages are printed beside them.
