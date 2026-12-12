---
name: verify
description: Verify ANVIKSHA by driving the real app (live site or single-file build) in Chromium and capturing what it shows.
---

# Verifying ANVIKSHA at its surface

The surface is the web UI. Drive it with Playwright like a user (click, type, press keys) and capture text and
screenshots. Running `npm run check` is CI, not verification.

## Handles

- **Live:** https://anviksha-azure.vercel.app (public). Deploy first if the change is not live:
  `VERCEL_TELEMETRY_DISABLED=1 npx -y vercel@69.1.0 deploy --prod --yes --token proxyinjected`, then compare
  `curl -s <site>/ | grep -o 'assets/index-[^"]*\.js'` with `ls dist/assets` to be sure the build is live.
- **Local:** `npm run build && npx vite preview --port 4180 --strictPort` (stop it after; Vite refuses a second
  preview in the project while one runs).
- **Offline:** `npm run build:single`, open `file://<repo>/dist-single/index.html#/play/sahyadri-valley-fpo` in a
  context with `setOffline(true)`; count requests that are not `file:` or `data:` (expect 0).
- Run scripts from the repo root so `playwright` resolves: `node --input-type=module < script.mjs`.

## Gotchas (each cost a false reading once)

- Routes are lazy: after `goto`, wait for a heading (`#step-heading`, a page `h1`) before reading text, or you
  read "Loading…". During a client-side navigation the old page's `h1` stays until the new one renders.
- Category radios are visually hidden: click the `label` that contains the radio.
- Confidence sliders read "Not set" until a key press or click, even with the thumb at 50%. Use
  `focus()`, `Home`, then one `ArrowRight` per 10% (or `fill` a value other than the current one).
  Revising a pushback also needs the "Revised confidence" slider set.
- The marking queue's name field is shared with the Studio approver name, so it may be pre-filled.
- Faculty pages: passcode `kasauti-2026`; the unlock lives in `sessionStorage` (per tab), so set it in each new tab.
- The Evidence Room allows 5 questions; after that the input is disabled (do not `fill` it).

## Flows worth driving

Student loop to the report (commit-first lock, 9/10 vs 10/10 audit gate, "Not in the evidence.", pushback
draft labels and the audit lock, 150-word cap); report before and after faculty marking (Pending → Provisional
→ Confirmed); Studio copy → placeholder approver names → approve → edit withdraws → publish → play the copy;
dashboard `?data=simulated` (banner, CSV labels, Debrief keys/Escape); judge tour's five buttons; Reset.
Probes that found real bugs: a missing route chunk (stale tab after a redeploy), phone width (390 px), and the
Evidence Room answering the wrong exhibit: check *which* exhibit answers, not only that one does. "When does
Platform Q pay?" must quote E3 "Payment: 45 days from delivery." first; `src/domain/retrieval.test.ts` has more.
