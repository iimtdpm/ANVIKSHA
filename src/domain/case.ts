import { z } from 'zod';

// Provisional case schema: the brief §9.1 extensions plus engine fields under provisional names.
// When inputs/kasauti-scoring/sample-case.json is available, the engine fields are mapped here (QUESTIONS.md B8).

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
  explanation: z.string().min(1),
  pushback: z.object({
    defend_flawed: z.string().optional(),
    defend_sound: z.string().optional(),
    draft: z.boolean().optional(),
  }),
  approved_by: z.string().nullable().optional(),
});

export const CaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  status: z.enum(['draft', 'published']),
  illustrative: z.boolean(),
  verified: z.boolean(),
  hidden_from_judge_mode: z.boolean().optional(),
  brief: z.object({ question: z.string(), role: z.string(), context_md: z.string() }),
  decision_options: z.array(z.string()).min(2),
  sources: z.array(ExhibitSchema).min(1),
  memo_md: z.string().min(1),
  claims: z.array(ClaimSchema).min(1),
  focus_claims: z.array(ClaimId),
  omissions: z.array(z.object({ id: z.string(), text: z.string(), sources: z.array(ExhibitId) })),
});

export type Exhibit = z.infer<typeof ExhibitSchema>;
export type Claim = z.infer<typeof ClaimSchema>;
export type Case = z.infer<typeof CaseSchema>;

export const isSound = (c: Pick<Claim, 'key'>) => c.key === 'Verified';
