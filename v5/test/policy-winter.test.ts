// D-0426 item 3: the auto-player prepares for the first winter (stockpiles Food, keeps the Mess Hall's Server and the Farm
// staffed, buys food at the Market when short), so nobody leaves over Food through it. D-0449: Food counts from week 1, so the
// auto-player puts the Mess Hall and the Farm first from the start (foodBaseDue); seed 4 (a gold-starved opening, E-0105) is the one
// that lost a merc in the first winter without that habit. D-0449 to D-0452 (stage T2's habits): the water source (the Work Yard's
// water yield) is bought early and the Food and Drink rations are bought at the Market when short, so few mercs leave over Drink.
import { describe, expect, it } from 'vitest';
import { choices, isHalt, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { makeBuilding } from '../src/engine/base';
import type { Ware } from '../src/engine/types';

describe('D-0426: the auto-player survives the first winter', () => {
  for (const seeds of [[1, 2, 3], [4, 5, 6]]) {
    it(`seeds ${seeds.join(', ')} play through week 12 (the winter is weeks 9 to 11) and no merc leaves over Food`, () => {
      for (const seed of seeds) {
        let s = newGame({ seed }), guard = 0;
        while (s.week <= 12 && guard++ < 6000) s = step(s, autoPick(s, choices(s))!.cmd).state;
        expect([9, 10, 11].every(w => isHalt(s, w))).toBe(true);
        // D-0451 (D-0456 item 1): the ration draws vegetables with no Mess Hall, so the Farm is what keeps Food in; the Mess Hall is Morale
        expect(s.base.buildings.Farm, `seed ${seed}: the Farm stands`).toBeTruthy();
        expect(s.roster.fallen.filter(f => f.cause === 'hunger'), `seed ${seed}`).toEqual([]);
      }
    }, 120_000);
  }
});

describe('D-0449 to D-0452: the auto-player keeps the Drink ration stocked', () => {
  it('seeds 1 to 6 buy the Work Yard\'s water yield by week 6, and at most 4 mercs leave over Drink through week 12 (before T2\'s habits: several a seed)', () => {
    let thirst = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      let s = newGame({ seed }), guard = 0, waterBy: number | null = null;
      while (s.week <= 12 && guard++ < 6000) {
        s = step(s, autoPick(s, choices(s))!.cmd).state;
        if (waterBy == null && s.base.buildings['Work Yard']?.nodes['yield:water']) waterBy = s.week;
      }
      expect(waterBy, `seed ${seed}: the water yield`).not.toBeNull();
      expect(waterBy!, `seed ${seed}: the water yield's week`).toBeLessThanOrEqual(6);
      thirst += s.roster.fallen.filter(f => f.cause === 'thirst').length;
    }
    expect(thirst).toBeLessThanOrEqual(4);
  }, 180_000);
});

describe('D-0458 review: the Hygiene and Clothing rations are bought once their building stands', () => {
  /** Plays the auto-player's picks this week (End week stops it); true when it bought the linen ware. */
  const buysLinen = (laundry: boolean): boolean => {
    let s = newGame({ seed: 1 });
    s.screen = { name: 'base' }; s.gold = 40; s.stock.linen = 0; // gold for the ration's two reserves, short of a pile (spare gold buys goods anyway)
    if (laundry) s.base.buildings.Laundry = makeBuilding('Laundry', 9);
    const w: Ware = { id: 'm900', kind: 'goods', ticket: null, good: 'linen', qty: 5, price: 1, sold: false, needsTrader: false, premium: false, small: null };
    s.quest.market = [w];
    for (let i = 0; i < 120; i++) {
      const c = autoPick(s, choices(s));
      if (!c || c.cmd.t === 'endWeek') return false;
      if (c.cmd.t === 'buyWare' && c.cmd.ware === 'm900') return true;
      s = step(s, c.cmd).state;
    }
    return false;
  };
  it('no Laundry: a short linen ration costs nothing (no Morale before the building, D-0456 item 1), so it is not bought', () => {
    expect(buysLinen(false)).toBe(false);
  });
  it('the Laundry built: linen out costs Clothing Morale, so the stall\'s linen is bought', () => {
    expect(buysLinen(true)).toBe(true);
  });
});
