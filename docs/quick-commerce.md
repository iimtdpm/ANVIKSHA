# ANVIKSHA | The Quick-Commerce Paradox

## PromptEd demonstration

Open /lab as a guest. In the first minute choose Pilot and explain the uncertainty in replicating demand. Lock the decision. Show the simulated recommendation, then inspect E1 and E2. Move orders from 40,000 to 60,000. The operating result rises from −₹2,80,000 to ₹80,000. Ask the class whether that surplus covers acquiring 400 new customers at ₹240 each. The resulting ₹96,000 cost exceeds the surplus by ₹16,000. Reset the sliders before checking the historical claims.

Demonstrate the coach with a fictional explanation. Complete the ten claims, answer the board objection and solve the catering problem independently. Print the report and compare the two recommendations. A changed decision alone earns no credit.

## Faculty guide

Allow 5 minutes for commitment, 15 for exhibit review, 5 for the board memo and 5 for transfer. Debrief why a forecast differs from a signed order. Ask which evidence would warrant a different classification for claim four. The provisional answer key and rationales live in src/engine/commerce.ts. Review before graded use. Document defensible overrides on the printed report.

Add up to 60 manual points to the 40 automatic points. Award zero for missing or contradicted reasoning, half for a relevant assertion without justification and full credit for a justified application to the case.

- Evidence (25) — relevant exhibit 7, credibility assessment 6, interpretation 7, explicit link to claim 5.
- Reasoning (20) — assumptions, logical steps, response to objection and limitations each 5.
- Decision (15) — recommendation grounded in evidence 5, trade-offs 4, feasible implementation 3, measurable next step 3.

The transfer item is unscored. Compare whether the learner independently deducts fixed costs and proposes a minimum guarantee. These are fictional data and an unvalidated teaching rubric. The client contains the key and is unsuitable for secure exams.

## Server setup

Use npm ci and npm run build. Run with Vercel functions for provider access. Static hosting and the single-file edition support the complete practice exercise offline.

Set AI_PROVIDER to gemini or groq, AI_MODEL to a model available to the account with JSON output support, and AI_ENABLED to true. Store GOOGLE_GENERATIVE_AI_API_KEY for Gemini or GROQ_API_KEY for Groq in the host secret settings. AI_MAX_REQUESTS_PER_SESSION defaults to 12. Redeploy after changes. Never expose keys through Vite. No production credentials are bundled.

Before classroom use, faculty should review the four fictional exhibits in src/engine/exhibits.mjs, the instructional choices in server/teaching.mjs and the provisional scoring key in src/engine/grading.mjs. Only those four exhibits are allowed as sources. Approval by a specific instructor has not been established.

## Request contract

POST application/json to /api/coach?mode=stage with stage investigate after locking the first response. Send the returned opaque session in X-Lab-Session. Stage changes carry no learner text. Allowed transitions are investigate to board, board back to investigate or forward to transfer, then transfer to report. Clear ends the session. There is no teaching mode for commitment or transfer.

| Mode parameter | Stage | Additional fields | Local fallback |
| --- | --- | --- | --- |
| consultant | investigate | decision, reason | Limited pilot memo |
| mentor | investigate | claim index, reason | One evidence question |
| advocate | board | decision, reason | Decision-specific objection |
| reflection | report | initial, decision, reason, rows | Actual exhibit match count and reflection |

The model returns a constrained JSON plan with a sentence index, evidence ID and corresponding approved move. Rendering quotes the learner and exhibit separately. The server recomputes results from ratings before reflection. Neither ratings nor the key go to a model. No model writes marks. The practice bundle contains scoring code and learners control local responses. This is unsuitable for a secure examination.

Only mode, model, provider, prompt version and status are logged by the handler. Sessions expire after one hour. Limits apply per running function instance, with 40 requests per source per minute. Cold starts or routing to another instance can switch assistance to offline. For multi-instance classes use a shared session store and gateway quotas. Each provider attempt has a four-second timeout. One retry is allowed for network failures or 5xx responses. Invalid plans, throttling and timeouts fall back directly.

## Verification

Run npm test, npm run lint and npm run build. Run npx playwright test --project=e2e tests/e2e/commerce.e2e.ts for the mobile outage scenario. It simulates 503 for all four modes, checks each offline label and verifies a subtotal of 8/40 after transfer.

For a real smoke test, enable one provider on a preview deployment. Use fictional responses, request all four modes and check the live label, selected model, version, quoted sentence and source against E1–E4. Confirm the unaided stages have no teaching controls. Repeat separately for the second provider. Mock tests do not establish live connectivity.
