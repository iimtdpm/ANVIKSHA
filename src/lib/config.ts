// Values from the CONFIG block of the build brief (docs/BUILD_BRIEF.md). Items marked "confirm" are tracked in QUESTIONS.md.
export const CONFIG = {
  teamNames: ['Anuranjan Singh'],
  institution: 'IIM Tiruchirappalli',
  track: 'Student',
  competition: 'PromptEd 2026',
  llmProvider: 'none' as 'anthropic' | 'openai' | 'gemini' | 'none',
  facultyPasscode: 'kasauti-2026',
  judgeClassCode: 'JUDGE-DEMO',
  dataStore: 'local' as 'local' | 'supabase',
  caseVerified: false,
  useRealMandiData: false,
  photos: 'illustrations-first' as 'illustrations-first' | 'licensed-photos',
} as const;

export const STORAGE_NAMESPACE = 'anviksha:v1';
