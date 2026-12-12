# ANVIKSHA — project memory

## Who

Anuranjan Singh (IIM Tiruchirappalli — institution and track still to confirm). Entry for PromptEd 2026 (Student track, to confirm with organisers).

## What

ANVIKSHA (अन्वीक्षा): a web app where management students audit an AI consultant's memo claim by claim against an evidence room, are scored by the Kasauti Score, and faculty author cases and debrief from a dashboard. The full build brief is the user's message of 2026-12-12, saved as `docs/BUILD_BRIEF.md`.

## Non-negotiables (from the brief)

- Works fully in Demo Mode with no API key. LLM_PROVIDER = none for now.
- Truth comes only from the faculty answer key. No LLM decides correctness. 55 automatic points come only from `kasauti-scoring.js`.
- Never edit the scoring engine. Suspected bug → failing test + entry in QUESTIONS.md.
- Invent nothing: no statistics, quotes or citations outside the Source Register (S1–S15, S20–S23) and the dossier.
- Label honestly: sample case is fictional/illustrative; simulated class shows "SIMULATED — not student data"; assisted scores "Provisional until faculty confirm"; no learning-gain claims.
- No real brands, logos, identifiable faces, hotlinked images or fonts.
- No secrets in the client. `.env.example` only.
- `npm run check` must pass before a phase is marked done.

## Terms

| Term          | Meaning                                                               |
| ------------- | --------------------------------------------------------------------- |
| Kasauti Score | 100-point score: 55 automatic (engine) + 45 assisted (faculty rubric) |
| Demo Mode     | offline, deterministic, no LLM                                        |
| Live Mode     | optional serverless LLM layer, falls back to Demo Mode                |
| E1–E8         | exhibits in the evidence room                                         |
| C1–C10        | claims in the AI memo                                                 |
| O1–O4         | omissions in the answer key                                           |

## Environment notes (cloud session)

- The dossier was attached on 2026-12-12 and lives in `inputs/` (git- and Vercel-ignored: the repo is PUBLIC, never commit it). The `kasauti-scoring/` folder never arrived: engine and simulator are reconstructions (QUESTIONS.md B9, B10).
- Visual QA: `npm run build && npm run qa:screenshots` (57 images in qa/screenshots/, not committed). Wait for any earlier `vite preview` to exit before a new Playwright run (Vite lock).
- Cloud environment "ANVIKSHA" allows api.vercel.com, vercel.com and anviksha-azure.vercel.app; a Vercel token is injected by the proxy for api.vercel.com (use `--token proxyinjected`). Source Register hosts (e.g. arxiv.org) are still blocked → link check cannot run here yet.
- Production: https://anviksha-azure.vercel.app (Vercel project `anviksha`). Deploy: `VERCEL_TELEMETRY_DISABLED=1 npx -y vercel@69.1.0 deploy --prod --yes --token proxyinjected`. Smoke test: `PLAYWRIGHT_BASE_URL=https://anviksha-azure.vercel.app npm run test:prod`.
- Playwright pinned to 1.63.0 to match the preinstalled Chromium (build 1243).
- TypeScript pinned to 6.0.x: typescript-eslint 8.75 supports TS < 6.1.
