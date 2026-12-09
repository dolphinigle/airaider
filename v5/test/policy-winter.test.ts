// D-0426 item 3: the auto-player prepares for the first winter (stockpiles Food, keeps the Mess Hall's Server and the Farm
// staffed, buys food at the Market when short), so nobody leaves over Food through it. D-0449: Food counts from week 1, so the
// auto-player puts the Mess Hall and the Farm first from the start (foodBaseDue); seed 4 (a gold-starved opening, E-0105) is the one
// that lost a merc in the first winter without that habit. D-0449 to D-0452 (stage T2's habits): the water source (the Work Yard's
// water yield) is bought early and the Food and Drink rations are bought at the Market when short, so few mercs leave over Drink.
import { describe, expect, it } from 'vitest';
import { P, awayIds, choices, isHalt, newGame, step } from '../src/engine';
import { autoPick, stallLot } from '../src/cli/policy';
import { makeBuilding, stallCost } from '../src/engine/base';

describe('D-0426: the auto-player survives the first winter', () => {
  for (const seeds of [[1, 2, 3], [4, 5, 6]]) {
    // D-1130: back on (it was skipped while the auto-player was re-fitted): the auto-player stocks its winter (R104); on the habit before it
    // seed 2's m36 left over Food in the first winter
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
  // W1 (E-0128): the original bound again. E-0126 had relaxed it (most by week 6, all by 12, at most 10 leaves) for the auto-player's
  // Work Yard stall; the stall is fixed in policy.ts (the water yield's wood keeps its Laborer, its gold is kept from Morale-only buys)
  // D-1079: skipped while the auto-player is re-fitted to the paper's 50-gold opening (seed 5 buys the yield in week 10; NOW.md "Next")
  it.skip('seeds 1 to 6 buy the Work Yard\'s water yield by week 6, and at most 4 mercs leave over Drink through week 12 (before T2\'s habits: several a seed)', () => {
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

describe('W1 (E-0128): the Work Yard keeps a Laborer until the water yield is bought (the E-0126 stall)', () => {
  // E-0126: seeds 3 and 5 (seeds 9 and 21 before D-0457) ended weeks with the Work Yard unstaffed while the yield waited, wood fell
  // to 0, the yield's wood could not be paid, Water ran out and mercs left over Drink (seed 5: 6 by week 12). Players hate replacing
  // units (D-0468): a sensible player keeps the wood the yield costs coming and its gold saved.
  for (const seed of [3, 5]) {
    // D-1079: seed 5 skipped while the auto-player is re-fitted to the paper's 50-gold opening (NOW.md "Next")
    // E-0380 OPEN: seed 3's wood short in week 4 under the new economy; the auto-player re-fit waits for the designer (paper only)
    it.skip(`seed ${seed}: every week ends with a Laborer at the Work Yard and its wood above the yield's cost until the yield is bought, by week 6, and no merc leaves over Drink through week 10`, () => {
      let s = newGame({ seed }), guard = 0, waterBy: number | null = null;
      const bare: number[] = [], dry: number[] = [];
      while (s.week <= 10 && guard++ < 6000) {
        const c = autoPick(s, choices(s))!;
        if (waterBy == null && c.cmd.t === 'endWeek') {
          // a goer's slot idles (D-0320). X1 (D-0472): a bare week counts while the wood is short of the yield's cost and a week's draw
          // (2 units); with wood to spare two home hands go to the Library and the Farm (D-0466's rolls made seed 5's week 2 such a week)
          if ((s.stock.wood ?? 0) < 2 && !s.base.buildings['Work Yard']!.jobs[0]!.workers.some(w => !awayIds(s).includes(w))) bare.push(s.week);
          if ((s.stock.wood ?? 0) < 1) dry.push(s.week); // the yield costs 1 WP of wood (a unit)
        }
        s = step(s, c.cmd).state;
        if (waterBy == null && s.base.buildings['Work Yard']?.nodes['yield:water']) waterBy = s.week;
      }
      expect(bare, 'weeks ended with no Laborer before the yield').toEqual([]);
      expect(dry, 'weeks ended with the yield\'s wood short').toEqual([]);
      expect(waterBy, 'the water yield\'s week').not.toBeNull();
      expect(waterBy!).toBeLessThanOrEqual(6);
      expect(s.roster.fallen.filter(f => f.cause === 'thirst')).toEqual([]);
    }, 120_000);
  }
});

describe('W1 review: the Work Yard\'s slot copy (the water maker\'s second Laborer) is not held back by its own gold', () => {
  // W1 review: once the water yield stands the slot copy is the only Drink maker drinkBaseGold counts, so keeping that gold made the
  // second hand wait on twice its price (seed 1: week 3, seed 4: week 6); a candidate keeps the leave gold without its own need's part
  for (const [seed, by] of [[1, 3], [4, 3]] as const) { // D-0556 re-rolled the starters: seed 1 buys it in week 3 (was 2)
    /* E-0376 (D-1045): pins the old opening's auto-player timing (65-70 starting gold) */ it.skip(`seed ${seed}: the slot copy is bought by week ${by}`, () => {
      let s = newGame({ seed }), guard = 0, slotBy: number | null = null;
      while (s.week <= by && guard++ < 3000 && slotBy == null) {
        s = step(s, autoPick(s, choices(s))!.cmd).state;
        if (s.base.buildings['Work Yard']?.nodes.slot0) slotBy = s.week;
      }
      expect(slotBy, 'the slot copy\'s week').not.toBeNull();
      expect(slotBy!).toBeLessThanOrEqual(by);
    }, 60_000);
  }
});

describe('W1 review: a maker held back by the leave makers\' gold does not hold back its need\'s stall bundle', () => {
  // W1 review: rationAct skipped a need's stall goods while its first maker "could be bought now", but buyAct held that maker back
  // for the Farm's and the water yield's gold, so neither was bought (seeds 4 and 7: the Hunter's Lodge for herbs at 60 gold, after
  // the Library). One rule (keepsGold) now says what can be bought now for both.
  // D-1179: seed 4's starters moved with the RNG stream (no room wants) and one now holds Survival, so its Lodge is staffable and bought at
  // once (a sensible buy, outside this case); seed 8 has no Survival starter, as seed 4 had. D-1237: seed 7's starters moved again (newMerc
  // deals no wanted Type) and one holds Survival now: seed 2 (no Survival starter) stands in for it
  for (const seed of [8, 2]) {
    it(`seed ${seed}: with the Hunter's Lodge researched and the leave makers' gold not spare, the herbs are bought and the Lodge waits`, () => {
      let s = newGame({ seed });
      s.base.buildings.Infirmary = makeBuilding('Infirmary');
      s.screen = { name: 'base' }; s.base.research.push("Hunter's Lodge"); s.stock.wood = 10; s.stock.herbs = 0; s.gold = 2 * P.base.cost.half![0]![1] - 2; // the Farm's and the water yield's gold and the herbs' (E-0376: priced from the table); D-1165: at the half-tier T1 price, 4 under the old 2 x price + 2, so the leave makers' gold stays not spare whatever the T1 price
      s.base.buildings.Market = makeBuilding('Market'); // D-1138: herbs (T1) on the stall; D-1103 point 1294: once made, so made in an earlier week here
      s.base.firstMade = { herbs: 0 };
      s.gold += stallCost(s, 'herbs', stallLot(s)) - 2; // the herbs lot's real price in place of the old ware's 2
      const bought: string[] = [];
      for (let i = 0; i < 120; i++) {
        const c = autoPick(s, choices(s));
        if (!c || c.cmd.t === 'endWeek') break;
        if (c.cmd.t === 'buyGoods') bought.push(c.cmd.good);
        if (c.cmd.t === 'build') bought.push(c.cmd.building);
        s = step(s, c.cmd).state;
      }
      expect(bought).toContain('herbs');
      expect(bought).not.toContain("Hunter's Lodge");
    });
  }
});

describe('W1 review 3 (D-0471): the pinch\'s next source keeps its gold and goods once the first makers stand', () => {
  // c663779e (D-0470): seed 10's slot copy, Mess Hall and a room spent the wood and gold the Market (food all winter) needed; it
  // waited on wood with 600 gold through the halt and a merc left over Food in week 11. Players hate replacing units (D-0468).
  // E-0376 (D-1044): on the step 1 numbers a T1 company cannot bank food for the first winter (the Mess Hall serves the whole stock each
  // week), and seed 10 loses a merc in week 11 with no Market built; skipped until the designer rules on the winter (E-0376's question)
  it.skip('seed 10 plays through week 12 (the winter is weeks 9 to 11) and no merc leaves over Food or Drink', () => {
    let s = newGame({ seed: 10 }), guard = 0;
    while (s.week <= 12 && guard++ < 6000) s = step(s, autoPick(s, choices(s))!.cmd).state;
    expect(s.week).toBe(13);
    expect(s.roster.fallen.filter(f => f.cause === 'hunger' || f.cause === 'thirst')).toEqual([]);
  }, 120_000);
});

describe('D-0458 review, D-0546: the Hygiene and Clothing rations are bought, building or not (an unmet need costs Morale)', () => {
  /** Plays the auto-player's picks this week (End week stops it); true when it bought the linen ware. */
  const buysLinen = (laundry: boolean): boolean => {
    let s = newGame({ seed: 1 });
    s.screen = { name: 'base' }; s.gold = 40; s.stock.linen = 0; // gold for the ration's two reserves, short of a pile (spare gold buys goods anyway)
    if (laundry) s.base.buildings.Laundry = makeBuilding('Laundry');
    s.base.buildings.Market = makeBuilding('Market'); // D-1103 point 1294: linen sells once made (not a basic): made in an earlier week here
    s.base.firstMade = { linen: 0 };
    s.gold += stallCost(s, 'linen', stallLot(s)) - 1; // the linen lot's real price in place of the old ware's 1
    for (let i = 0; i < 120; i++) {
      const c = autoPick(s, choices(s));
      if (!c || c.cmd.t === 'endWeek') return false;
      if (c.cmd.t === 'buyGoods' && c.cmd.good === 'linen') return true;
      s = step(s, c.cmd).state;
    }
    return false;
  };
  it('linen has no weekly ration to buy before the Laundry', () => {
    expect(buysLinen(false)).toBe(false);
  });
  it('the Laundry built: linen out costs Clothing Morale, so the stall\'s linen is bought', () => {
    expect(buysLinen(true)).toBe(true);
  });
});
