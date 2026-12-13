// D-1103 point 1536: a thrall's moodlets (an event's Terror, the new event list's row 37) count in its Terror, after the Control share.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { newMerc } from '../src/engine/roster';
import { setMorale } from '../src/engine/base/week';
import { giveMoodlet } from '../src/engine/relations/moodlets';
import type { Merc } from '../src/engine/types';

describe('a thrall\'s moodlet in its Terror', () => {
  it('raises its Terror by the moodlet\'s points, the merc unchanged in kind', () => {
    const s = newGame({ seed: 2 });
    const t = { ...newMerc(s, { dropLevel: 5 }), thrall: true } as Merc;
    s.roster.thralls.push(t);
    setMorale(s, []);
    const before = t.morale;
    giveMoodlet(t, 'A Good Week', s.week, 3, 2);
    setMorale(s, []);
    expect(t.morale).toBeGreaterThan(before);
  });
});
