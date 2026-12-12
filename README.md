# ANVIKSHA · अन्वीक्षा

The Managerial Judgement Lab for the AI Age. Investigate before you believe — or dismiss.

**Status:** foundation only (Phase 1, partial). The student loop, report, Case Studio and dashboard are not built yet; they wait on the `inputs/` folder (see [QUESTIONS.md](QUESTIONS.md)). The full brief is in [docs/BUILD_BRIEF.md](docs/BUILD_BRIEF.md) and the plan in [PLAN.md](PLAN.md).

## Setup

Requires Node 20 or later.

```bash
npm ci
```

```bash
npm run dev
```

## Scripts

| Script                        | What it does                                                                |
| ----------------------------- | --------------------------------------------------------------------------- |
| `dev`                         | Vite dev server                                                             |
| `build`                       | type-check, then production build to `dist/`                                |
| `build:single`                | one self-contained `dist-single/index.html` that runs from disk (Demo Mode) |
| `preview`                     | serve `dist/` on port 4173                                                  |
| `test`                        | unit and component tests (Vitest)                                           |
| `test:e2e`                    | Playwright end-to-end tests (needs `npm run build` first)                   |
| `test:a11y`                   | Playwright + axe accessibility tests (needs `npm run build` first)          |
| `lint`, `typecheck`, `format` | ESLint, TypeScript, Prettier                                                |
| `check`                       | typecheck + lint + unit + build + e2e + a11y                                |

## Environment variables

None are needed. ANVIKSHA runs in Demo Mode with no API key. `.env.example` lists the variables reserved for the optional Live Mode, which is not built while `LLM_PROVIDER = none`.
