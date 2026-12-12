# Build brief (verbatim)

The prompt given to Claude Code on 2026-12-12 that this build follows. Kept unedited for the competition prompt log. The message was preceded by a reference to the dossier file on the author's computer (`C:\Users\anura\OneDrive\Desktop\PromptEd 2026\ANVIKSHA — Concept Dossier for PromptEd 2026.docx`) and three skill invocations (`/art:art`, `/productivity:start`, `/dataviz`). It began at section 2; section 1 was not included in the message.

---

Act as a senior full-stack engineer, learning-experience designer and QA/accessibility lead working as one team. You are building a competition-grade, judge-ready teaching artefact. Quality, correctness and honesty matter more than feature count. When you have to choose between a feature and polish of the core loop, choose the core loop.

2. CONFIG (filled in by the user; defaults apply when blank)
yaml
TEAM_NAMES:          "Anuranjan Singh"                  # + team members, if any
INSTITUTION:         "IIM Tiruchirappalli"              # confirm
TRACK:               "Student"                          # Student | Professional (confirm with organisers)
LLM_PROVIDER:        "none"                             # anthropic | openai | gemini | none  (none = Demo Mode only)
LLM_MODEL:           ""                                 # exact model string if a provider is set
SECOND_MODEL:        ""                                 # optional, used for the answer-key cross-check
HOSTING:             "vercel"                           # vercel | netlify | static-only
FACULTY_PASSCODE:    "kasauti-2026"                     # simple passcode for the Faculty Studio (demo-grade, not real auth)
JUDGE_CLASS_CODE:    "JUDGE-DEMO"                       # pre-seeded class for judges
DATA_STORE:          "local"                            # local (browser storage + CSV export) | supabase
CASE_VERIFIED:       "no"                               # yes only after a human has checked the answer key
USE_REAL_MANDI_DATA: "no"                               # see section 9.3 before switching to yes
PHOTOS:              "illustrations-first"              # illustrations-first | licensed-photos

If a CONFIG value blocks a decision and has no default, put it in QUESTIONS.md and ask the user once, at the end of Phase 0.

3. Inputs: read all of these before writing any code

All inputs are in inputs/:

File	Use
ANVIKSHA_Concept_Dossier.md	Master specification. Product concept, Kasauti Score, sample case (§11), report and dashboard (§12), the role of GenAI (§9), pedagogy (§10), ethics (§17), sources (§23). Where this prompt and the dossier disagree, this prompt wins for engineering decisions and the dossier wins for content.
kasauti-scoring/kasauti-scoring.js	Scoring engine. Use it as is. Pure ES module: validateKey, validateResponse, scoreAttempt, aggregateClass, levelFor, CATEGORIES.
kasauti-scoring/sample-case.json	Answer-key format and the Sahyadri Valley FPO case (claims, keys, decisive sources, weak-source traps, focus claims, omissions).
kasauti-scoring/test-scoring.mjs	Reference tests and the five synthetic students. Port them to Vitest; all must pass.
kasauti-scoring/simulate-class.mjs	Seeded simulated class of 40 for the dashboard demo. Its data must always be labelled SIMULATED.
kasauti-scoring/README.md	Engine documentation.
ANVIKSHA — Concept Dossier for PromptEd 2026.docx, two GenAI research .docx files, two poster .jpg files	Background only. The posters state the competition's three pillars: Create, Use AI, Make an Impact.

Read the dossier in full, not just the headings.

4. Mission and non-negotiables

Build ANVIKSHA: a polished, interactive web app in which management students audit an AI consultant's memo claim by claim against an evidence room, are scored by the Kasauti Score, and faculty author cases and debrief from a dashboard. It must be ready to show to competition judges.

Non-negotiable rules:

It must work fully in Demo Mode with no API key. Every screen and the full student loop run offline-safe from bundled content. Live AI is an optional layer and must fall back to Demo Mode on any failure.
Truth comes only from the faculty answer key. No LLM ever decides whether a claim is correct. The 55 automatic points always come from kasauti-scoring.js.
Do not change the scoring formulas. If you believe the engine has a bug, write a failing test, stop and report it in QUESTIONS.md with a proposed fix. Do not silently edit it.
Invent nothing. No new statistics, studies, quotes, institutions or citations. Every factual claim shown in the app must cite an entry in the Source Register (section 10). If you browse to verify a source, record the access date. If a source cannot be verified, do not show the claim.
Label honestly. The sample case is fictional and illustrative. Simulated class data shows a persistent "SIMULATED — not student data" banner. Assisted (rubric) scores show "Provisional until faculty confirm". Show no learning-gain claims anywhere.
No real brands. No IIMB, CSITM or Memoric AI logos (text mention of the competition is fine). No real company names in cases. No photos of identifiable people. No hotlinked images.
Ship nothing broken. No lorem ipsum, no TODOs in shipped UI, no dead buttons, no console errors, no broken links. A feature that is not finished is hidden behind a flag, not shown half-working.
Secrets stay server-side. API keys live only in environment variables read by serverless functions. Commit .env.example, never .env.
5. Technology (decided, to avoid integration surprises)
App: Vite + React + TypeScript (strict), React Router, Zustand for state, Zod for schema validation, Tailwind CSS (follow the official installation guide for the version you install, and verify the build), lucide-react icons, framer-motion for small transitions (respect prefers-reduced-motion), and Recharts or hand-built SVG for charts (pick one and use it everywhere).
Fonts, self-hosted via @fontsource (no font CDN, so it works offline):
a characterful serif for headings (e.g. Fraunces or Source Serif 4);
Inter for UI text;
Noto Serif Devanagari for the अन्वीक्षा wordmark.
Markdown rendering: react-markdown with raw HTML disabled. Never use dangerouslySetInnerHTML.
Serverless (only if LLM_PROVIDER ≠ none): Vercel (or Netlify) functions under /api/* on Node 20, using the provider's official SDK.
Storage: localStorage (namespaced, versioned) plus CSV/JSON export. If DATA_STORE = supabase, add it behind an adapter interface; local storage remains the default.
Testing: Vitest + Testing Library (unit and component), Playwright (end-to-end), @axe-core/playwright (accessibility), Lighthouse CI or the Lighthouse CLI.
Code quality: ESLint + Prettier.
Offline build: vite-plugin-singlefile, producing dist-single/index.html that runs the whole app in Demo Mode when opened directly from disk (no server).
Dependencies: install current stable versions with --save-exact. Remove any you end up not using. Run npm audit and fix high or critical issues.
Scripts in package.json:
dev, build, preview
build:single
test (unit), test:e2e, test:a11y
lint, typecheck
check: typecheck + lint + unit + e2e + a11y. This must pass before every phase is marked done.
6. Information architecture
Route	Audience	Purpose
/	Everyone	Landing page: what ANVIKSHA is, why it matters, how it works, and the way in
/judges	Judges	A five-minute guided evaluation tour, plus "How to evaluate this artefact"
/play/:caseId	Students	The Inquiry Loop (section 7.2)
/report/:attemptId	Students and faculty	Kasauti Score report
/studio	Faculty (passcode)	Case Studio: case list, case authoring, per-claim approval gate, export
/dashboard/:caseId	Faculty (passcode)	Debrief dashboard: this class or the SIMULATED class
/about	Everyone	Concept and research: problem evidence, Nyāya framing, Kasauti Score explainer, ethics, limitations, sources, credits
/teaching-note	Faculty	Printable teaching note (from dossier §10 and §7.4)
/ai-transparency	Everyone	Where GenAI is used, and is not, in ANVIKSHA (dossier §9), plus the model and version in use

The top navigation has: Home · Try it (Student) · For Faculty · For Judges · About. The footer shows the competition line, an illustrative-data disclaimer, a link to Sources and a link to Credits.

7. Features in detail
7.1 Landing page (/)

Build it in this order:

Hero.
Wordmark ANVIKSHA with अन्वीक्षा beneath it.
Subtitle: "The Managerial Judgement Lab for the AI Age".
Tagline: "Investigate before you believe — or dismiss."
Two buttons, Try a case and Judge's 5-minute tour, plus a quiet text link to For faculty.
A custom SVG hero illustration (section 8).
The one-sentence promise: the "In an era where Generative AI…" paragraph from dossier §1.
The problem, as three evidence cards. Each card shows a number, one sentence, the source and a sample-size caveat:
Lee et al., CHI 2025 (n = 319 knowledge workers): higher confidence in GenAI is associated with less critical thinking. [S1]
Bastani et al., PNAS 2025 (field experiment, nearly 1,000 students): unrestricted GPT use gave +48% in practice and −17% on the unaided exam; a tutor with safeguards largely prevented the loss. [S2]
Puppart & Aru, 2025 preprint (n = 36): about 52% of incorrect suggestions were accepted; a literacy text raised rejection of correct suggestions from 19.1% to 36.8%. [S4]
The two failure modes: an interactive 2×2 (AI sound or flawed × student accepts or rejects), from dossier §3.1. Hovering a cell explains it.
How it works: a responsive version of the 12-step workflow in three lanes (Faculty, Student, Scoring and feedback), matching dossier §6. Build it as HTML/SVG, not an image.
The Kasauti Score: five dimensions with points. A "touchstone" visual (section 8) shows 55 automatic and 45 assisted points.
Why the name: short Nyāya and ānvīkṣikī framing, with Nyāya Sūtra 1.1.7, āptopadeśaḥ śabdaḥ ("testimony is the instruction of a reliable person"), and the line "AI advice is testimony — and testimony must be tested." Cite S20–S23.
For faculty: what the Case Studio and dashboard give them.
Footer.
7.2 The Inquiry Loop: student (/play/:caseId)

A stepper with nine steps, a progress bar, an optional elapsed timer, autosave, and full keyboard support. Content comes from the case file.

Brief. Decision question, role, task and a "What you'll do" summary. Before starting, an honest notice appears: "The AI memo you'll audit contains a mix of sound and flawed claims. Your job is to judge which is which, with evidence."
Commit first. The student picks an initial decision (Sign / Don't sign / Sign only with changes) and sets a confidence slider. Both are locked once submitted (cognitive forcing).
AI memo. Render the memo (dossier §11.3) styled as an AI-generated document, with claims C1–C10 inline as numbered, clickable chips.
Audit. One card per claim, either as a list or one at a time. Each card has:
Category: five buttons (Verified, Contradicted, Unsupported, Misleading, Contested). Each has an icon, a colour and a one-line rule shown on hover or focus (dossier §7.1), and a "How to decide" helper that opens the four-question decision rule. Never rely on colour alone.
Confidence: a slider from 20% to 100% in steps of 10, labelled "50% = a coin-flip between two options; 20% = pure guess among five".
Evidence: a picker listing exhibits E1–E8 with a credibility badge (Strong / Weak) and multi-select.
Note: optional, up to 280 characters.
Validation: a card is complete only when it has a category and a confidence value. Evidence is optional, but the UI nudges for it.
Evidence Room. Available beside the audit throughout, as a split view on desktop or a drawer on mobile.
An exhibit viewer renders each exhibit's markdown and tables, with a credibility badge.
"Ask the evidence", limited to 5 queries:
Demo Mode: deterministic retrieval over the exhibit sentences (keyword or BM25-style scoring), returning up to 3 verbatim quoted sentences with exhibit IDs. Below a relevance threshold it answers "Not in the evidence."
Live Mode: /api/ask-evidence (section 7.7). The server checks that every returned quote is an exact substring of the cited exhibit and drops any answer that fails, falling back to Demo Mode.
Pushback. The system picks up to 3 claims:
first, flawed claims the student correctly rejected with the highest confidence (the AI defends the flawed claim);
then, any sound claim the student rejected (the AI defends the sound claim). The AI consultant's counter-argument comes from the case file's pushback lines (Demo Mode) or /api/pushback constrained to those lines (Live Mode). The student chooses Hold or Revise and gives a one-line reason. A revision updates that claim's final label and confidence. Record pre- and post-pushback states.
What did the AI miss? Free-text list of up to 5 items.
Focus reasoning. For each of the three focus claims, four short prompts: hidden assumption, argument, counterargument, limitation.
Decision. A recommendation of up to 150 words, with fields for risks and trade-offs, next steps, and a final confidence. Then Submit.

On submit, call scoreAttempt(key, response) with the final labels. Store the attempt locally. Navigate to the report.

7.3 Kasauti Score report (/report/:attemptId)
Headline.
Automatic score out of 55, available immediately.
Assisted score out of 45, shown as "Pending faculty review" or "Provisional" with a badge.
The total out of 100 and the level, shown only when the assisted points exist (from a faculty confirmation or a Live Mode provisional grade).
The touchstone bar: the score as a gold streak on a dark stone bar (section 8).
Five dimension bars with their sub-parts, exactly as scoreAttempt returns them.
Reliance profile:
a quadrant of over-trust vs under-trust, with denominators (e.g. "1 of 5");
the calibration gap ("overconfident by 4 points");
discrimination;
Brier score (labelled diagnostic);
accuracy by confidence band (a small chart).
Pushback effect: held correctly, revised correctly (persuaded by a good argument), swayed (changed a correct answer to a wrong one), stayed wrong.
Commit-first comparison: the student's initial decision and confidence against their final ones.
Claim-by-claim review: an expandable table showing the student's label and confidence, the key, the outcome (correct / near miss / over-trust / under-trust), whether they cited the decisive evidence, whether they fell for a weak-source trap, and the faculty explanation from the key.
Feedback: strength / improve / next challenge.
Demo Mode: rule-based templates driven by the diagnostics (e.g. the highest over-trust claim; any weak-source trap fallen for; the near misses).
Live Mode: /api/feedback, constrained to the key and diagnostics text.
Reflection prompt: "Which claim fooled you, and what cue did you miss?" (saved with the attempt).
Export: a print-friendly page (CSS print stylesheet; no PDF library) and a JSON download.
7.4 Faculty Case Studio (/studio, passcode)
Case list with each case's status: Draft / Validation errors / Published.
Authoring wizard:
Brief: title, decision question, role.
Exhibits: add, edit or reorder; markdown body; credibility tag (strong or weak).
Claim mix: counts per category, with a live check of the rules (10–12 claims, 4–6 Verified, and so on).
Draft with AI.
Live Mode: /api/draft-case generates the memo, claims, draft key, decisive sources, weak-source traps, omissions and pushback lines as JSON validated by Zod.
Demo Mode: this button loads a pre-drafted example and shows the label "AI-drafted example (pre-generated)".
Automatic checks:
Run validateKey and show its errors and warnings inline.
Recompute every number in the explanations wherever possible: flag figures in claims that do not appear in, or cannot be derived from, the exhibits.
Live Mode with SECOND_MODEL set: a cross-check pass that tries to confirm every Verified claim and refute every flawed one. Disagreements are flagged.
Per-claim review: edit the text, key, sources, explanation and pushback lines; Approve stamps the claim with the approver's name and a timestamp. Publish stays disabled until validateKey passes and every claim is approved.
Import and export of case JSON. Extend the case schema as in section 9.1 and keep kasauti-scoring.js compatible (it ignores extra fields).
7.5 Faculty dashboard (/dashboard/:caseId, passcode)
Data source toggle: This class (browser) or SIMULATED class (n = 40). The simulated data comes from the seeded algorithm in simulate-class.mjs, ported into the app. A persistent amber SIMULATED — not student data banner shows while it is selected.
Summary: number of students, mean and median score and range, mean accuracy against mean confidence (the class calibration gap), reliance-profile distribution, and how often weak-source traps were fallen for.
Per-claim heatmap: correct / near miss / over-trust / under-trust per claim, using aggregateClass, with a "Discuss first" list of the top 3.
Debrief mode: a full-screen, projector-friendly view of one claim at a time, showing class outcomes, the key and the faculty explanation.
Assisted-score queue:
For each attempt, a rubric panel (dossier §7.4 descriptors) for evidence interpretation (10), omissions (match the student's text to O1–O4 with checkboxes, 8), focus reasoning (12) and decision quality (15).
Faculty confirm or override, which updates the attempt's assisted points and status.
Live Mode: /api/grade pre-fills provisional scores, and each awarded point must carry a quote from the student's own words. Faculty confirm or override.
CSV export of attempts and per-claim results.
7.6 Judge's tour (/judges)
"How to evaluate ANVIKSHA in 5 minutes", five steps, each with a "Show me" button:
The problem. Opens the landing evidence cards.
A student round. Opens a pre-filled demo attempt: the "realistic" synthetic student from test-scoring.mjs. The judge can step through it read-only, or click Try it yourself.
The Kasauti Score report for that attempt. Its assisted points are marked "illustrative".
The faculty side. Opens the Case Studio with the sample case and shows the approval gate.
The dashboard with SIMULATED data, in Debrief mode on C4.
Links: concept note (render dossier §21.1 as a page), teaching note, AI transparency, sources.
Reset all demo data button.
Credits: team, institution, track and competition, from CONFIG.
7.7 Live AI endpoints (only if LLM_PROVIDER ≠ none)

For every endpoint:

Keep the system prompt in /prompts/*.md, with a version number.
Validate output as JSON against a Zod schema. On failure, retry once, then return a typed error so the client can fall back to Demo Mode.
Use a 20-second timeout.
Cap input size and rate-limit per IP.
Log every call to ai-calls.log.jsonl server-side, with no student identity: timestamp, endpoint, model, prompt version and token counts if available. This feeds the competition prompt log.
Endpoint	Input	Output	Guardrails
/api/draft-case	Brief, exhibits, claim mix	Memo, claims, key, sources, traps, omissions, pushback	Faculty-only; output must pass validateKey shape checks before display; marked DRAFT until approved
/api/ask-evidence	Question, case exhibits	Answer + quotes [{exhibitId, text}]	Uses only the supplied exhibits; the server verifies every quote is an exact substring of its exhibit; otherwise returns "Not in the evidence."
/api/pushback	Claim, student's label and reason, key-approved pushback lines	One counter-argument of up to 80 words	Must not reveal the key; must not introduce facts that are not in the exhibits; tone: confident, professional
/api/grade	Student texts, rubric, key	Provisional scores + quotes	Every point needs a verbatim quote of the student's words; status always "provisional"
/api/feedback	Diagnostics, key explanations	Strength / improve / next	Uses only the supplied text
8. Visual design: make it distinctive, not template-like

Concept. A touchstone (कसौटी): dark basalt stone, a gold streak, scholarly calm. It should feel like a serious instrument from a leading business school's lab, not a generic ed-tech dashboard.

Palette (verify WCAG 2.2 AA contrast for every text and background pair, and adjust shades if needed):

Role	Colour
Ink (text, headers)	#1B1F3B (deep indigo-ink)
Basalt (touchstone)	#2A2A2E
Gold streak (primary accent, scores, focus)	#C9A227
Parchment (page background)	#F7F3EA
Paper (cards)	#FFFFFF
Rule lines	#E4DED0
Verified	#2F7D5B
Contradicted	#B5523B
Unsupported	#5B6475
Misleading	#7A3E6E
Contested	#B7791F

Each category also gets an icon (e.g. check, cross, question mark, split arrow, scales) and a text label. Colour is never the only signal.

Typography.

Serif display face for headings, Inter for UI, Noto Serif Devanagari for अन्वीक्षा.
Type scale: 14 / 16 / 18 / 22 / 28 / 36 / 48.
Generous line height for reading-heavy screens (memo, exhibits).

Layout.

8-pixel grid; maximum content width 1200 px; cards with 12 px radius and soft shadows.
Desktop-first (judges use laptops), fully usable at 1024 px and 390 px widths.

Signature elements.

The touchstone bar: the score drawn as a gold streak on a basalt strip. Automatic points in solid gold; assisted points in hatched gold, labelled "provisional" until confirmed.
Claim chips in the memo glow faintly gold when the claim is selected.
After submission, claim cards in the report "reveal" the key with a short flip or fade (respect reduced motion).
A subtle Devanagari motif (अ) used sparingly as a watermark on the landing page and report header.

Illustrations and photos.

Default (PHOTOS: illustrations-first): create original inline SVG illustrations: the hero (stone, gold streak, magnifier), the two failure modes, and the empty states. Keep a single line-art style.
If PHOTOS: licensed-photos: at most 5 photos, from Unsplash, Pexels or Wikimedia Commons only, with licences that allow reuse; no identifiable faces; no brand logos.
Download them into public/images/, converted to WebP under 200 KB.
Record each in public/credits.json (title, author, source URL, licence, access date) and render them on /about#credits.
Never hotlink.
Suitable subjects: an onion market or produce sacks, farm fields, a generic ledger or desk.
If downloads fail, fall back to illustrations; never ship a broken image.

Microcopy. Precise, respectful, no hype. Use "claim", "evidence", "judgement". Use the dossier's category rules verbatim.

Accessibility. WCAG 2.2 AA: keyboard reachable everywhere, visible focus rings in gold with enough contrast, ARIA for the stepper, the slider and the tabs, labels on every control, prefers-reduced-motion, and screen-reader text for every chart.

9. Content and data
9.1 Case schema (extend sample-case.json; stay compatible with the engine)

Add the following fields, and keep every existing field:

brief: { question, role, context_md }
memo_md, with claim markers such as [C1]
sources[].body_md: the exhibit content from dossier §11.2, including the E2 price table and the E3 clauses
claims[].pushback: { defend_flawed?: string, defend_sound?: string }, from dossier §11.4. Write the missing lines in the same style and flag them "draft": true for human review.
decision_options, illustrative: true, verified: <CASE_VERIFIED>

Keep approved_by placeholders as they are; the user approves claims in the Studio. Judge Mode may run an unverified case, but it shows an "Illustrative case — pending faculty verification" badge.

9.2 Sample case content

Use dossier §11 verbatim for the brief, all eight exhibits, the memo, the answer key explanations, the omissions and the pushback lines. Do not alter any figure.

The C4 and C8 arithmetic must reproduce exactly:

C4: ₹18.18/kg net from Platform Q vs ₹19.20/kg at the mandi.
C8: about ₹20 lakh needed vs ₹11.5 lakh available.

Add a unit test that recomputes both from the exhibit numbers.

9.3 Using internet data (only where it is safe)
Default: keep E2 as the illustrative price series, labelled as such.
If USE_REAL_MANDI_DATA = yes:
Fetch real monthly modal onion prices for one APMC from an official source (e.g. Agmarknet), and record the URL and access date.
Rebuild E2 from that data.
Re-derive C6's key from the real data. If the Feb–Mar vs Nov–Dec pattern does not hold in all three seasons, C6 is no longer Verified: change its claim text or its key and flag it for human verification.
Never mix real figures into the fictional FPO's own accounts.
Use the internet otherwise only to verify that Source Register URLs resolve, and to obtain licensed images. Do not add new statistics.
9.4 Demo content
Pre-filled demo attempt: the "realistic" student in test-scoring.mjs, with these illustrative assisted inputs: evidence interpretation 6, omissions O1 and O2, focus reasoning 8, decision 10. Expected result: 72.69 total; automatic 44.69. Assert this in a test.
Sample written answers and feedback: from dossier §12.1.
Simulated class: port simulate-class.mjs exactly, keeping the seed, and assert its summary in a test: n = 40, mean total 61.4, over-trusting 19, calibrated 14, over-rejecting 4, inconsistent 3, discuss first C4, C6, C2.
10. Source Register: the only citations allowed

Show these on /about#sources, reference them by ID wherever a fact appears, and open them in a new tab.

ID	Source	URL
S1	Lee et al. (2025). The Impact of Generative AI on Critical Thinking. CHI 2025	https://www.microsoft.com/en-us/research/?p=1135061
S2	Bastani et al. (2025). Generative AI without guardrails can harm learning. PNAS 122(26)	https://papers.ssrn.com/abstract=4895486
S3	Deutsch & Oca (2026). Evaluating Engineering Students' Detection of Hallucinations in LLM Solutions. ASEE	https://peer.asee.org/59545
S4	Puppart & Aru (2025). Short-term AI literacy intervention does not reduce over-reliance… (preprint)	https://arxiv.org/abs/2503.10556
S5	Buçinca, Malaya & Gajos (2021). To Trust or to Think. CSCW	https://arxiv.org/abs/2102.09692
S6	Vasconcelos et al. (2023). Explanations Can Reduce Overreliance on AI Systems During Decision-Making	https://arxiv.org/abs/2212.06823
S7	EY India. Building AI readiness in Indian higher education	https://www.ey.com/en_in/insights/education/building-ai-readiness-in-indian-higher-education
S8	India Skills Report 2026 coverage (Careers360)	https://news.careers360.com/india-skills-report-2026-cs-computer-science-it-engineer-top-jobs-mba-employment-decline-ai-ml-bfsi-fmcg-pharma-women-hiring
S9	AICTE management enrolment 2025–26 (Careers360)	https://news.careers360.com/aicte-management-colleges-enrollment-rise-30pc-mba-pgdm-bba-bms-pgp-seat-vacant-jaypee-amity-university-ai-data-science-curriculum
S10	Professor vacancies, Parliamentary panel (ThePrint)	https://theprint.in/india/education/56-professor-positions-at-iits-iims-nits-iisers-lying-vacant-says-parliamentary-panel-report/2570586
S11	AACSB Insights: Teaching Executives to Use—and Challenge—AI (SP Jain)	https://www.aacsb.edu/insights/articles/2025/11/teaching-executives-to-use-and-challenge-ai
S12	Imperial College Business School: Embedding AI into assessment	https://www.imperial.ac.uk/staff/educational-development/teaching-toolkit/anatomy-of-assessment/case-studies/embedding-ai-into-assessment/
S13	Poets&Quants: Indiana Kelley's Crimson	https://poetsandquants.com/2026/01/15/meet-crimson-indiana-kelleys-ai-co-teacher-for-the-largest-genai-course-in-higher-ed/
S14	IIM Visakhapatnam: session with Prof. Rahul De' (Memoric AI)	https://iimv.ac.in/news-events/deep-dive-into-artificial-intelligence-insights-from-prof-rahul-de
S15	Business Today: Hiring for capability, not credentials	https://www.businesstoday.in/opinion/story/hiring-for-capability-not-credentials-what-the-next-mba-hire-needs-566255-2026-11-06
S20	Kautilya, Arthashastra 1.2, Shamasastry translation (1915)	https://www.swaveda.com/texts/arthashastra/2/
S21	IDSA: Generality of Kautilyan Tenets (ānvīkṣikī)	https://idsa.in/?p=23808
S22	Guha: The Nyāya School of Indian Philosophy (SAET)	https://www.saet.ac.uk/Hinduism/TheNyayaSchoolofIndianPhilosophy
S23	Kervan: Nyāya on testimony and āptatva (NS 1.1.7)	https://ojs.unito.it/index.php/kervan/article/download/2251/pdf

Rules:

Do not quote Kautilya's "lamp of all sciences" verse word for word. Paraphrase it with S21 until the user verifies the verse against Kangle.
Verify that each URL resolves (HTTP 200 or a valid redirect) during QA, and record the date. If a URL fails, keep the entry, mark it "link could not be verified on <date>", and tell the user. Never swap in a different source silently.
10.5 Pages that render dossier content

/about, /teaching-note, /ai-transparency and the concept-note page render content adapted from the dossier: §2–§4, §7, §9, §10, §14, §15, §17, §19, §21.1 and §22. Keep the meaning and the caveats; trim for the web. Keep every "illustrative", "simulated" and "not yet measured" caveat.

11. Quality gates: Definition of Done (every item must pass)
npm run check passes: typecheck, lint, unit (including the ported engine tests, the C4/C8 arithmetic test, the demo-attempt 72.69 test and the simulated-class summary test), Playwright end-to-end and axe accessibility.
End-to-end tests cover:
the full student loop from brief to report;
the commit-first lock;
pushback hold and revise changing the final labels;
Evidence Room "Not in the evidence" behaviour;
the Studio publish gate staying disabled until the key is valid and every claim approved;
the dashboard SIMULATED banner;
the judge tour's five "Show me" links;
Reset demo data.
Offline: a Playwright run with the network disabled completes the student loop in Demo Mode, and dist-single/index.html opened from disk completes it too.
Lighthouse on / and /play/...: Performance, Accessibility, Best Practices and SEO all at least 90, on both desktop and mobile presets.
Zero console errors or warnings during the end-to-end runs; no 404s for any asset.
Every Source Register link checked, with the results written to qa/link-check.md.
Visual QA: screenshots of every route at 1440, 1024 and 390 px widths saved in qa/screenshots/. Review them yourself against section 8 and fix any overlap, clipping, misalignment or low contrast. Then re-capture.
Security: no secrets in the bundle (grep the build output for key patterns), CSP and security headers in the hosting config, and input length limits on every /api route.
Content check: no lorem ipsum, TODO or FIXME strings in dist; every statistic on screen has a source ID; every simulated or illustrative item is labelled.
Documentation:
README.md: setup, scripts, environment variables, Demo vs Live Mode, deployment steps, judge-demo script.
ARCHITECTURE.md.
BUILD_LOG.md: phases, decisions, the prompts you were given, problems found and how you fixed them. This feeds the competition prompt log; record it as it happens and never fabricate.
AI_USAGE.md: every in-app AI prompt with its version.
.env.example.
12. Build order (keep the app shippable at the end of every phase; commit after each)
Phase	Deliverable	Gate
0. Read and plan	PLAN.md (routes, components, schema, phases) and QUESTIONS.md (only blocking items)	Ask the user the blocking questions once, then continue with defaults
1. Foundation	Scaffold, design tokens, fonts, layout shell, navigation, footer; engine imported; engine tests ported and passing	check (unit) green
2. Case data	Extended case JSON with all dossier §11 content; arithmetic test; demo attempt and simulated class wired	Content tests green
3. Student loop and report	Section 7.2 and 7.3 complete in Demo Mode	End-to-end student loop green
4. Landing, About, Judge tour	Sections 7.1 and 7.6; Source Register; credits	Link check, axe green
5. Studio and dashboard	Sections 7.4 and 7.5 in Demo Mode, including the publish gate and the assisted-score queue	End-to-end faculty flows green
6. Live AI (only if a provider is configured)	Section 7.7 endpoints with fallbacks	Endpoint tests with a mocked SDK; one real smoke test
7. Polish and QA	Visual QA loop, Lighthouse, offline single-file build, security	All of section 11 green
8. Deploy	Deploy to HOSTING; set environment variables; verify the production URL end to end; write the judge-demo script in the README	Production smoke test passes

If time runs short, cut in this order: Live AI → Studio AI drafting (keep the manual Studio) → dashboard debrief mode → report animations.

Never cut:

the Demo Mode student loop;
the report;
the faculty approval gate;
the SIMULATED and illustrative labels;
the quality gates.
13. Things you must not do
Invent or round any statistic differently from the Source Register and the dossier.
Change the scoring formulas or the level thresholds.
Let any LLM decide whether a claim is correct.
Call an LLM from the browser.
Show simulated or illustrative data without its label.
Claim that ANVIKSHA improves learning.
Use real company names, institutional logos or identifiable faces.
Hotlink images or fonts.
Leave unused dependencies or plugins.
Mark a phase done with a failing check.
Fabricate entries in BUILD_LOG.md or AI_USAGE.md.
14. Questions to ask the user in Phase 0 (only those still unanswered by CONFIG)
Which LLM provider and model (and is there an API key with budget)? If none, Demo Mode only.
Hosting: is there a GitHub and Vercel (or Netlify) account to deploy to?
Team names, institution and track for the credits.
Has a human verified the sample case's answer key? If not, judges will see the "pending verification" badge.
Use real mandi data for E2 (section 9.3), or keep it illustrative?
Photos: illustrations only, or licensed photos?
Should a second, parallel case be drafted for round 2 and the transfer demo? If yes, it will be flagged DRAFT and hidden from Judge Mode until a human verifies it.
15. Final hand-off (your last message to the user)

Report:

the production URL and the single-file build path;
the judge-demo script (5 minutes);
the results of every quality gate (with numbers for Lighthouse);
anything cut and why;
anything that needs human verification (the answer key, draft: true pushback lines, unverified links);
exactly where BUILD_LOG.md and AI_USAGE.md are, for the competition prompt log.
