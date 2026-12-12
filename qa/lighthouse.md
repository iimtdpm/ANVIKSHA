# Lighthouse results

Lighthouse 13.8.0, Chromium build 1243 (headless), against production. Raw JSON reports are generated into `qa/lighthouse/` and not committed.

| Date       | URL                                | Preset  | Performance | Accessibility | Best Practices | SEO | LCP   | CLS   | TBT  |
| ---------- | ---------------------------------- | ------- | ----------- | ------------- | -------------- | --- | ----- | ----- | ---- |
| 2026-12-12 | https://anviksha-azure.vercel.app/ | desktop | 100         | 100           | 100            | 100 | 0.3 s | 0.001 | 0 ms |
| 2026-12-12 | https://anviksha-azure.vercel.app/ | mobile  | 100         | 100           | 100            | 100 | 0.9 s | 0.003 | 0 ms |

Caveat: this is the landing page with only the hero and two evidence cards. The brief's gate also covers `/play/...`, which does not exist yet, and a fuller landing page will weigh more.

Lighthouse 13 also reports an "Agentic Browsing" category (50 on both presets). It is not one of the four categories in the brief's gate and has not been looked into.
