// D-1103 point 1236: a quest's Unknown carries the quest's place (quest/board.ts fillRewards stamps it); the recruit writer is told
// where the Stranger was met
import { describe, expect, it } from 'vitest';
import { P, newGame, penCap } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { newTicket, prepareUnit } from '../src/engine/roster';

const foundOf = (s: ReturnType<typeof newGame>, id: string): string =>
  (s.ai.requests.find(x => x.kind === 'recruit' && x.ref === s.roster.hidden![id]!.id) as unknown as { found: string }).found;

describe('D-1103 point 1236: where an Unknown was found', () => {
  it("a quest's Unknown names its place in the recruit call; the Inn's says the Inn", () => {
    const s = newGame({ seed: 7 });
    const q = newTicket(s, 'recruit', 2, 3, 'quest', [], false);
    q.where = 'the Old Mill';
    prepareUnit(s, q);
    expect(foundOf(s, q.id)).toContain('found on a quest at the Old Mill');
    expect(s.roster.hidden![q.id]!.origin).toMatchObject({ from: 'quest', where: 'the Old Mill' });
    const inn = newTicket(s, 'recruit', 2, 3, 'inn', [], false);
    prepareUnit(s, inn);
    expect(foundOf(s, inn.id)).toContain('met at the Inn');
  });
});

describe('D-1103 point 1238: every Prison in the hold has its pens', () => {
  it('a second Prison (another room) adds P.captives.pens pens', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings.Prison = makeBuilding('Prison');
    const free = Object.keys(s.base.hold.slots).filter(k => s.base.hold.slots[k] === '');
    s.base.hold.slots[free[0]!] = 'Prison';
    expect(penCap(s)).toBe(P.captives.pens);
    s.base.hold.slots[free[1]!] = 'Prison';
    expect(penCap(s)).toBe(2 * P.captives.pens);
  });
});
