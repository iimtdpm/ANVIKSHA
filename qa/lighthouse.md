# Lighthouse results

Lighthouse 13.8.0, Chromium build 1243 (headless), against production. Raw JSON reports are generated into `qa/lighthouse/` and not committed. Each row is a single run; repeated runs vary by a few points, mostly in Performance.

Brief §11 gate: Performance, Accessibility, Best Practices and SEO all at least 90 on `/` and `/play/...`, desktop and mobile presets.

## Current build (Phase 8, 2026-12-12)

| URL                         | Preset  | Performance | Accessibility | Best Practices | SEO | LCP   | CLS | TBT   | Gate |
| --------------------------- | ------- | ----------- | ------------- | -------------- | --- | ----- | --- | ----- | ---- |
| `/`                         | desktop | 100         | 100           | 100            | 100 | 0.3 s | 0   | 0 ms  | pass |
| `/`                         | mobile  | 100         | 100           | 100            | 100 | 0.9 s | 0   | 90 ms | pass |
| `/play/sahyadri-valley-fpo` | desktop | 100         | 100           | 100            | 100 | 0.5 s | 0   | 0 ms  | pass |
| `/play/sahyadri-valley-fpo` | mobile  | 97          | 100           | 100            | 100 | 2.4 s | 0   | 80 ms | pass |

Notes:

- **`/play` desktop CLS** was 0.08 (Performance 99) on the first Phase 8 deploy: on a first visit Play rendered nothing for one frame while it created the attempt, so the footer jumped into view and back. It now holds the page height with the same placeholder as the router; re-measured on production after the redeploy: CLS 0, Performance 100.
- **`/play` mobile** was 80 locally before this phase (LCP 3.2 s, CLS 0.24 from the footer jumping). Fixed by a full-height loading placeholder and by preloading the route's chunk from the entry script. An attempt to bundle the Play route into the entry made it worse (73, TBT 470 ms) and was reverted.
- Lighthouse 13 also reports an "Agentic Browsing" category. It is not one of the brief's four categories and was not looked into.

## Earlier (Phase 1 foundation, 2026-12-12)

| URL | Preset  | Performance | Accessibility | Best Practices | SEO | LCP   | CLS   | TBT  |
| --- | ------- | ----------- | ------------- | -------------- | --- | ----- | ----- | ---- |
| `/` | desktop | 100         | 100           | 100            | 100 | 0.3 s | 0.001 | 0 ms |
| `/` | mobile  | 100         | 100           | 100            | 100 | 0.9 s | 0.003 | 0 ms |

That was the hero page alone, before the student loop existed.
