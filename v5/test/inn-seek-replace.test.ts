// D-1103 point 1325 (the designer: "the TICKET should be rolled first, then, if the ticket has guarantees, one of them is randomly replaced
// with the target guarantee", "the guaranteed 3* smithing is replaced with 3* cooking at 75% chance (the lean chance of the building)"):
// the Wanted notice turns the Unknown's guaranteed skill into the Wanted skill at the same star, at the notice's strength.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { INN_SEEK_NODE, innTicket, seekLeans } from '../src/engine/roster';
import type { GameState, Lean } from '../src/engine/types';

function inn(seek: string): GameState {
  const s = newGame({ seed: 7 });
  s.base.buildings.Inn = makeBuilding('Inn');
  s.base.output.Inn = 5;
  s.base.buildings.Inn.jobs[0]!.workers = [s.roster.mercs[0]!.id];
  s.base.buildings.Inn.nodes[INN_SEEK_NODE] = 1;
  s.base.buildings.Inn.seek = seek;
  return s;
}
const sure = (name: string, star: number): Lean => ({ group: 'Skill', name, star, strength: 'guaranteed' });

describe('the Wanted notice replaces the guaranteed skill', () => {
  it('Guaranteed 3★ Smithing becomes 3★ Cooking at the notice strength', () => {
    const s = inn('Cooking');
    const out = seekLeans(s, 'Inn', [sure('Smithing', 3), { group: 'Trait', kind: 'race', name: 'elf', strength: 'probably' }]);
    expect(out).toEqual([{ group: 'Skill', name: 'Cooking', star: 3, strength: P.quest.innSeekStrength }, { group: 'Trait', kind: 'race', name: 'elf', strength: 'probably' }]);
  });
  it('with no guarantee the Wanted skill is added from its lowest star; one already on it stays', () => {
    const s = inn('Cooking');
    const none = seekLeans(s, 'Inn', []);
    expect(none).toEqual([{ group: 'Skill', name: 'Cooking', star: 1.5, strength: P.quest.innSeekStrength }]);
    expect(seekLeans(s, 'Inn', [sure('Cooking', 4)])).toEqual([sure('Cooking', 4)]);
  });
  it("an Inn Unknown of 2★ and up carries the Wanted skill at the roll's star", () => {
    const s = inn('Cooking');
    for (let i = 0; i < 40; i++) {
      const t = innTicket(s, 3);
      const c = t.leans.filter(l => l.name === 'Cooking');
      expect(c).toHaveLength(1); // exactly one Cooking lean: the guaranteed one turned (or already on Cooking), or added
      expect(t.leans.filter(l => l.group === 'Skill' && l.strength === 'guaranteed' && l.name !== 'Cooking')).toEqual([]);
      if (c[0]!.strength !== 'guaranteed') expect(c[0]!.strength).toBe(P.quest.innSeekStrength);
    }
  });
});
