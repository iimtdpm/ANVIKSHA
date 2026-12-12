import { z } from 'zod';

// Case schema: the engine's answer-key fields (dossier §16.2) plus the brief §9.1 extensions. The engine reads only
// the key fields and ignores the rest.

export const CATEGORY_IDS = ['Verified', 'Contradicted', 'Unsupported', 'Misleading', 'Contested'] as const;
export const CategoryId = z.enum(CATEGORY_IDS);
export type CategoryId = z.infer<typeof CategoryId>;

const ExhibitId = z.string().regex(/^E\d+$/);
const ClaimId = z.string().regex(/^C\d+$/);

export const ExhibitSchema = z.object({
  id: ExhibitId,
  title: z.string().min(1),
  credibility: z.enum(['strong', 'weak']),
  body_md: z.string().min(1),
});

export const ClaimSchema = z.object({
  id: ClaimId,
  text: z.string().min(1),
  key: CategoryId,
  decisive_sources: z.array(ExhibitId),
  weak_source_traps: z.array(ExhibitId),
  // May be empty in a draft; validateKey requires it before a case can publish.
  explanation: z.string(),
  pushback: z.object({
    defend_flawed: z.string().optional(),
    defend_sound: z.string().optional(),
    draft: z.boolean().optional(),
  }),
  decisive_detail: z.string().optional(),
  // A question for the class in Debrief mode (dossier §12.2 for the sample case).
  debrief_prompt: z.string().optional(),
  approved_by: z.string().nullable().optional(),
  approved_at: z.string().nullable().optional(),
});

export const CaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  // sample: bundled demonstration case, playable with an "pending verification" badge; draft: not playable;
  // published: passed validateKey with every claim approved (Studio).
  status: z.enum(['draft', 'sample', 'published']),
  illustrative: z.boolean(),
  verified: z.boolean(),
  hidden_from_judge_mode: z.boolean().optional(),
  notice_md: z.string().optional(),
  source_note: z.string().optional(),
  draft_note: z.string().optional(),
  // Set when a case was drafted by GenAI: 'pre-generated' in Demo Mode, 'live' from /api/draft-case.
  ai_draft: z.enum(['pre-generated', 'live']).optional(),
  updated_at: z.string().optional(),
  brief: z.object({ question: z.string(), role: z.string(), context_md: z.string() }),
  decision_options: z.array(z.string()).min(2),
  sources: z.array(ExhibitSchema).min(1),
  memo_md: z.string().min(1),
  claims: z.array(ClaimSchema).min(1),
  focus_claims: z.array(ClaimId),
  omissions: z.array(
    z.object({ id: z.string(), title: z.string().optional(), text: z.string(), sources: z.array(ExhibitId) }),
  ),
});

export type Exhibit = z.infer<typeof ExhibitSchema>;
export type Claim = z.infer<typeof ClaimSchema>;
export type Case = z.infer<typeof CaseSchema>;
