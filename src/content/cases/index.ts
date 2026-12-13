import tiruppur from './tiruppur.json';
import type { Case } from '../../domain/case';
import sahyadri from './sahyadri-valley-fpo.json';

// The bundled sample case (dossier §11). It is validated against CaseSchema in tests rather than at runtime, which
// keeps the schema library out of the student-facing bundle.
export const SAMPLE_CASE = sahyadri as unknown as Case;
export { SAMPLE_CASE_ID } from './ids';
export const BUNDLED_CASES: Case[] = [SAMPLE_CASE, tiruppur as unknown as Case];
export const getBundledCase = (id: string | undefined) => BUNDLED_CASES.find((c) => c.id === id);
