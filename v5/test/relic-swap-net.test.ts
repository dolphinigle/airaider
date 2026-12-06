// D-1103 point 1102: the Relic menu's give / swap shows the net change, a skill as its level now + the change ("Tailoring 10 + 1.5").
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { swapNet } from '../src/engine/roster/relics';
import type { Merc, Relic } from '../src/engine/types';

const relic = (id: string, mods: Relic['mods']): Relic => ({ id, mods } as unknown as Relic);

describe('point 1102: a relic swap\'s net change', () => {
  const s = newGame({ seed: 3 });
  const m = s.roster.mercs[0] as Merc;
  m.skills.Tailoring = { star: 3, level: 10, xp: 0 };
  m.worn = { relic: 'old', skills: { Tailoring: 5 }, attrs: {} }; // the relic held now: +0.5 Tailoring
  const old = relic('old', [{ mod: 'skill:Tailoring', star: 1 }]);
  const neu = relic('new', [{ mod: 'skill:Tailoring', star: 3 }, { mod: 'damage', star: 2 }]);
  it('a give: each skill as its level now + what the relic adds; other effects as before', () => {
    m.worn = undefined;
    const g = swapNet(m, neu, undefined);
    expect(g.text).toBe('Tailoring 10 + 1.5, +8% damage');
  });
  it('a swap: the change over the relic held now (its bonus already in the level now); a loss reads −', () => {
    m.worn = { relic: 'old', skills: { Tailoring: 5 }, attrs: {} };
    expect(swapNet(m, neu, old).text).toBe('Tailoring 10.5 + 1, +8% damage');
    expect(swapNet(m, old, neu).text).toBe('Tailoring 10.5 − 1, −8% damage');
    expect(swapNet(m, old, old).text).toBe('no change');
  });
});
