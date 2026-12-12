// D-1103 point 1438 (the designer: "add a new merc comment end of week: commenting on being sent on loans"): a merc back from a loan
// speaks of it at the week's end, with the company's news: who it worked for, at what, and what the company was paid.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { topSkillOf } from '../src/engine/roster';
import { OFFICE } from '../src/engine/contracts';
import { resolveWeek } from '../src/engine/week';
import type { LoanOffer, Merc } from '../src/engine/types';

describe('a loaned merc comments on its loan', () => {
  it('speaks of the client, the skill and the pay', () => {
    const s = newGame({ seed: 5 });
    s.phase = 'plan'; s.screen = { name: 'base' };
    s.base.buildings[OFFICE] = makeBuilding(OFFICE);
    const m = s.roster.mercs[0] as Merc;
    const sk = topSkillOf(m)!; // its own best skill, its bar far from full: the week holds no level-up to speak of first
    m.skills[sk]!.level = 3; m.skills[sk]!.xp = 0; m.level = 3;
    const o: LoanOffer = { id: 'o902', kind: 'loan', status: 'accepted', client: 'the village reeve', text: 'x', skill: sk, level: 1, fee: 40, xp: 0, unit: m.id };
    s.contracts.offers = [o];
    s.week = 4;
    resolveWeek(s, [], []);
    const n = s.report?.notes?.find(x => x.kind === 'loan');
    expect(n?.unit).toBe(m.id);
    expect(n?.why).toBe(`was sent out on loan to the village reeve for the week, doing ${sk} work; the company was paid 40 gold for it`);
    expect(n?.topic).toBe('company');
  });
});
