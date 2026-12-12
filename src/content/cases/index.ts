import { CaseSchema, type Case } from '../../domain/case';
import koravali from './drafts/koravali-weavers.draft.json';

// Published cases ship in every build. The sample case (Sahyadri Valley FPO) joins this list once inputs/ arrive.
const PUBLISHED: Case[] = [];

// Draft cases are compiled into development and `features` builds only; the production bundle never contains them.
const DRAFTS: Case[] = __FEATURES_PREVIEW__ ? [CaseSchema.parse(koravali)] : [];

export const CASES: Case[] = [...PUBLISHED, ...DRAFTS];
export const getCase = (id: string | undefined) => CASES.find((c) => c.id === id);
export const defaultCaseId = () => CASES[0]?.id;
