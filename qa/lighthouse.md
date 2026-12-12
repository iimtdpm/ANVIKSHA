# Lighthouse results

Lighthouse 13.8.0, Chromium build 1243 (headless), against production. Raw JSON reports are generated into `qa/lighthouse/` and not committed. Each row is a single run; repeated runs vary by a few points, mostly in Performance.

Brief §11 gate: Performance, Accessibility, Best Practices and SEO all at least 90 on `/` and `/play/...`, desktop and mobile presets.

## Current build (Phase 8, 2026-12-12)

| URL                         | Preset  | Performance | Accessibility | Best Practices | SEO | LCP   | CLS  | TBT    | Gate |
| --------------------------- | ------- | ----------- | ------------- | -------------- | --- | ----- | ---- | ------ | ---- |
| `/`                         | desktop | 100         | 100           | 100            | 100 | 0.3 s | 0    | 0 ms   | pass |
| `/`                         | mobile  | 100         | 100           | 100            | 100 | 0.9 s | 0    | 40 ms  | pass |
| `/play/sahyadri-valley-fpo` | desktop | 99          | 100           | 100            | 100 | 0.5 s | 0.08 | 0 ms   | pass |
| `/play/sahyadri-valley-fpo` | mobile  | 97          | 100           | 100            | 100 | 2.4 s | 0    | 100 ms | pass |

Notes:

- **`/play` desktop CLS 0.08** comes from the footer moving twice while the lazy route replaces its loading placeholder. It is under the 0.1 "good" threshold; not fixed.
- **`/play` mobile** was 80 locally before this phase (LCP 3.2 s, CLS 0.24 from the footer jumping). Fixed by a full-height loading placeholder and by preloading the route's chunk from the entry script. An attempt to bundle the Play route into the entry made it worse (73, TBT 470 ms) and was reverted.
- Lighthouse 13 also reports an "Agentic Browsing" category. It is not one of the brief's four categories and was not looked into.

## Earlier (Phase 1 foundation, 2026-12-12)

| URL | Preset  | Performance | Accessibility | Best Practices | SEO | LCP   | CLS   | TBT  |
| --- | ------- | ----------- | ------------- | -------------- | --- | ----- | ----- | ---- |
| `/` | desktop | 100         | 100           | 100            | 100 | 0.3 s | 0.001 | 0 ms |
| `/` | mobile  | 100         | 100           | 100            | 100 | 0.9 s | 0.003 | 0 ms |

That was the hero page alone, before the student loop existed.
