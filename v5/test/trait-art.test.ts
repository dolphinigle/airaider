// E-0384: every unit trait the game deals has a painted icon that ships (public/img/traits); the GUI's TraitArt falls back to the
// emoji only for a trait with no picture (an injury).
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TRAIT_ART, traitImg } from '../src/web/TraitArt';
import { newGame } from '../src/engine';
import { newMerc } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';

describe('E-0384: trait icons', () => {
  it('every trait with a picture names a file that ships', () => {
    for (const [kind, names] of Object.entries(TRAIT_ART)) for (const n of names) expect(existsSync(`public/${traitImg(kind, n)}`), `${kind} ${n}`).toBe(true);
  });
  it('every trait a rolled merc carries has a picture', () => {
    const s = newGame({ seed: 7 }), rng = seedRng(11);
    // D-1212: the Body type (kind 'build') has no picture; it shows its emoji
    for (let i = 0; i < 80; i++) for (const t of newMerc(s, { rng }).traits) if (t.kind !== 'build') expect(TRAIT_ART[t.kind]?.includes(t.name), `${t.kind} ${t.name}`).toBe(true);
  });
});
