import { describe, expect, it } from 'vitest';
import { SOURCES } from './sources';
import { EVIDENCE_CARDS, shownEvidence } from './evidence';

describe('Source Register', () => {
  it('holds exactly the brief §10 IDs, in order, each with an https URL', () => {
    expect(SOURCES.map((s) => s.id)).toEqual([
      'S1',
      'S2',
      'S3',
      'S4',
      'S5',
      'S6',
      'S7',
      'S8',
      'S9',
      'S10',
      'S11',
      'S12',
      'S13',
      'S14',
      'S15',
      'S20',
      'S21',
      'S22',
      'S23',
    ]);
    for (const s of SOURCES) expect(s.url).toMatch(/^https:\/\//);
  });
});

describe('Evidence cards', () => {
  it('cite only register sources', () => {
    const ids = new Set(SOURCES.map((s) => s.id));
    for (const c of EVIDENCE_CARDS) expect(ids.has(c.sourceId)).toBe(true);
  });

  it('show only cards verified against their source (S2 is held back)', () => {
    expect(shownEvidence().map((c) => c.sourceId)).toEqual(['S1', 'S4']);
  });

  it('keep the S4 figures exactly as the paper reports them, worded as a group comparison', () => {
    const s4 = EVIDENCE_CARDS.find((c) => c.sourceId === 'S4')!;
    expect(s4.figure).toBe('52.1%');
    expect(s4.finding).toContain('36.8%');
    expect(s4.finding).toContain('19.1%');
    expect(s4.finding).not.toMatch(/raised|from 19\.1/);
  });
});
