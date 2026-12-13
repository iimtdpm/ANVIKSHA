import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// The scoring engine is never edited in place (brief §4). This pins its bytes. If the original kasauti-scoring.js is
// supplied, replace the file and update the hash here, in the same commit, with a note in BUILD_LOG.md.
const PINNED = 'b3378e99a242cc97a0733bb216119383842549468b84450bedf4d37682d20a90';

describe('engine file is frozen', () => {
  it('src/engine/kasauti-scoring.js matches the pinned SHA-256', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/engine/kasauti-scoring.js'));
    expect(createHash('sha256').update(src).digest('hex')).toBe(PINNED);
  });
});
