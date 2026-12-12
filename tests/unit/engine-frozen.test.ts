import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// The scoring engine is never edited in place (brief §4). This pins its bytes. If the original kasauti-scoring.js is
// supplied, replace the file and update the hash here, in the same commit, with a note in BUILD_LOG.md.
const PINNED = 'a8a1d4370c8b189d09b43554bc8da43b2ecf3cd2ddc4a72938e62f0a26bb5866';

describe('engine file is frozen', () => {
  it('src/engine/kasauti-scoring.js matches the pinned SHA-256', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/engine/kasauti-scoring.js'));
    expect(createHash('sha256').update(src).digest('hex')).toBe(PINNED);
  });
});
