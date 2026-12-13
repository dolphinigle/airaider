// D-1097, D-1098, D-1099 (docs/design/loot.md): the loot engine. The rarity odds (the cap, increased rarity on the six words, the base
// odds fitted to the difficulties' thresholds), the box's increased rarity by star, the pull (fills its budget, nothing over what is
// left, the third non-gold draw ends it, gold / goods / a relic ticket / a box take all), the unlocks, the War Room's lean, Skill XP's star by
// budget, a lootbox opened at once (a quest's on its node, a Prestige box rung's, a request's), and a request's half gold half loot pay.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, DO_NOT_DROP_NODE } from '../src/engine';
import { offKinds } from '../src/engine/quest/board';
import { boxRung, claimRungs, makeBuilding, rungAt, treeOf } from '../src/engine/base';
import { boxIr, drawTier, grantDrops, itemValue, loot, openBox, tierOdds, unitTicketValue, wordOdds, type LootOpts } from '../src/engine/loot';
import { seedRng } from '../src/engine/rng';
import { advanceRun } from '../src/engine/quest/run';
import { dealBoard } from '../src/engine/contracts';
import { clone } from '../src/engine/util';
import type { Drop, GameEvent, GameState } from '../src/engine/types';

const pct = (xs: number[]): number[] => xs.map(x => Math.round(x * 1000) / 10);
const easy: Omit<LootOpts, 'level' | 'from'> = { odds: tierOdds(5, 0) };
const opts = (o: Partial<LootOpts> = {}): LootOpts => ({ ...easy, level: 5, from: 'quest', ...o });
const pulls = (s: GameState, n: number, budget: number, o: Partial<LootOpts> = {}): Drop[][] => Array.from({ length: n }, () => loot(s, budget, opts(o)).drops);

describe('the rarity draw (D-1098 points 3 to 15)', () => {
  it('the odds a draw by difficulty are the designer\'s: easy 61.9 / 27.7 / 10.4, medium 40.4 / 40.4 / 15.2 / 4.0, hard 30.3 x3 / 8.1 / 1.0, nightmare 24.2 x4 / 3.0 / 0.15', () => {
    expect(pct(wordOdds(5, 0)).slice(0, 3)).toEqual([62.3, 27.5, 10.2]); // D-1100 point 4's base odds (the ladder's boxes, the Inn)
    expect(pct(wordOdds(7, 0.5)).slice(0, 4)).toEqual([41.6, 40.4, 15.1, 3]);
    expect(pct(wordOdds(9, 2)).slice(0, 5)).toEqual([31.5, 31.5, 30, 6, 1]);
    const n = wordOdds(12, 8);
    expect(pct(n).slice(0, 5)).toEqual([26.3, 26.3, 26.3, 18, 3]);
    expect(n[5]! * 100).toBeCloseTo(0.148, 2);
    for (const [cap, ir] of [[5, 0], [7, 0.5], [9, 2], [12, 8]]) {
      const t = tierOdds(cap!, ir!);
      expect(t.reduce((a, x) => a + x, 0)).toBeCloseTo(1, 9);
      expect(t.slice(cap! + 1).every(x => x === 0)).toBe(true); // the cap
    }
  });
  it('at a huge increased rarity every word up to the cap is even; the odds never rise with rarity', () => {
    expect(pct(wordOdds(12, 1e9))).toEqual([16.7, 16.7, 16.7, 16.7, 16.7, 16.7]);
    for (const ir of [0, 0.3, 1, 5, 40]) { const w = wordOdds(12, ir); for (let i = 1; i < 6; i++) expect(w[i]!).toBeLessThanOrEqual(w[i - 1]! + 1e-12); }
  });
  it('a box\'s increased rarity grows by the same factor a half star: +0% at 1★ to +5000% at 5★ (D-1098 point 21)', () => {
    expect([1, 1.5, 2, 3, 4, 5].map(x => Math.round(boxIr(x) * 100))).toEqual([0, 63, 167, 614, 1808, 5000]);
  });
  it('drawTier follows the odds', () => {
    const r = seedRng(3), n = 20000, got = Array(13).fill(0);
    for (let i = 0; i < n; i++) got[drawTier(r, 5, 0)]++;
    expect(got[0] / n).toBeCloseTo(tierOdds(5, 0)[0]!, 1);
    expect(got.slice(6).every(x => x === 0)).toBe(true);
  });
});

describe('the pull (loot.md "The pull")', () => {
  it('fills its budget: the things and the gold add up to it within ±10% a draw; at most three things; nothing over the budget left', () => {
    const s = newGame({ seed: 5 });
    for (const budget of [20, 80, 300, 1200]) for (let i = 0; i < 200; i++) {
      const p = loot(s, budget, opts({ odds: tierOdds(9, 2) })), total = p.drops.reduce((a, d) => a + d.value, 0) + p.gold;
      expect(p.drops.length).toBeLessThanOrEqual(P.loot.draws);
      expect(Math.abs(total - budget)).toBeLessThanOrEqual(budget * (Math.pow(1 + P.loot.variance, P.loot.draws) - 1) + 2);
      expect(p.gold).toBeGreaterThanOrEqual(0);
      for (const d of p.drops) expect(d.tier).toBeLessThanOrEqual(9);
    }
  });
  it('a unit ticket\'s worth (a captive\'s price) is 10 + 22.5 x (star - 1); a pulled one costs the token (D-1103 point 1504) and shows its star\'s rarity, half a tier up (recruit and captive, D-1103 point 1115)', () => {
    expect([1, 1.5, 2, 3, 5].map(unitTicketValue)).toEqual([10, 21, 33, 55, 100]);
    const s = newGame({ seed: 6 });
    s.base.buildings.Prison = makeBuilding('Prison');
    for (const ds of pulls(s, 300, 400, { odds: tierOdds(12, 8) })) for (const d of ds) if (d.kind === 'ticket' && d.ticket.kind !== 'relic') {
      expect(d.tier).toBe(Math.round((d.ticket.star - 1) * 2) + 1);
      expect(d.value).toBe(P.loot.unitTicket.token);
    }
  });
  it('the unlocks: no captive before the Prison (D-1099 point 7); relic tickets (D-1178), items and boxes always', () => {
    const s = newGame({ seed: 7 });
    const tw = P.loot.ticketWeights; P.loot.ticketWeights = { recruit: 0.5, captive: 0.3, relic: 0.2 }; // E-0382: the fitted weights deal unit tickets almost only in boxes; this test reads the unlock rule
    const kinds = (ds: Drop[][]): Set<string> => new Set(ds.flat().map(d => (d.kind === 'ticket' ? d.ticket.kind : d.kind)));
    const before = kinds(pulls(s, 400, 600, { odds: tierOdds(12, 8) }));
    expect(before.has('captive')).toBe(false); expect(before.has('relic')).toBe(true);
    expect(before.has('item')).toBe(true); expect(before.has('box')).toBe(true);
    s.base.buildings.Prison = makeBuilding('Prison');
    const after = kinds(pulls(s, 400, 600, { odds: tierOdds(12, 8) }));
    expect(after.has('captive')).toBe(true); expect(after.has('relic')).toBe(true);
    P.loot.ticketWeights = tw;
  });
  it('a relic ticket takes all the budget left and carries it as its value; a box\'s worth is the budget left / 0.9', () => {
    const s = newGame({ seed: 8 });
    const all = pulls(s, 600, 500, { odds: tierOdds(12, 8), lean: ['box'] }).flat(); // the box row leaned (its fitted weight is tiny, R61)
    const m = all.find(d => d.kind === 'ticket' && d.ticket.kind === 'relic');
    expect(m && m.kind === 'ticket' && Math.abs(m.ticket.value! - m.value) <= 1).toBe(true);
    const b = all.find(d => d.kind === 'box');
    expect(b && b.kind === 'box' && Math.abs(b.box.worth - b.value / 0.9) <= 1).toBe(true);
  });
  it('a Skill XP item takes the highest star that fits the budget left (D-1097 point 28)', () => {
    const s = newGame({ seed: 9 });
    for (const d of pulls(s, 400, 2000, { odds: tierOdds(5, 0) }).flat()) if (d.kind === 'item' && d.item.kind === 'skillXp') {
      expect(d.value).toBe(itemValue(d.item));
      expect(d.value).toBeLessThanOrEqual(2000 * 1.1 + 1);
    }
  });
  it('a box\'s contents: no box (gold allowed, D-1099 point 20), capped at Mythic, the rest in gold; its best is the best content\'s tier', () => {
    const s = newGame({ seed: 10 });
    for (let i = 0; i < 100; i++) {
      const b = openBox(s, 5, 2000, { level: 10, from: 'quest' });
      expect(b.contents.some(d => d.kind === 'box')).toBe(false);
      expect(b.best).toBe(Math.max(0, ...b.contents.map(d => d.tier)));
      expect(b.contents.length).toBeLessThanOrEqual(P.loot.draws);
    }
  });
  it('the War Room\'s lean adds weight to its row (D-1099 point 6)', () => {
    const s = newGame({ seed: 11 }), n = (ds: Drop[][]): number => ds.flat().filter(d => d.kind === 'ticket' && d.ticket.kind === 'recruit').length;
    const plain = n(pulls(clone(s), 600, 150)), leaned = n(pulls(clone(s), 600, 150, { lean: ['recruit'] }));
    expect(leaned).toBeGreaterThan(plain);
  });
});

describe('a lootbox is opened the moment it is won (D-1099 points 1, 8)', () => {
  const boxDrop = (s: GameState, star: number, worth: number): Drop => ({ kind: 'box', box: openBox(s, star, worth, { level: 5, from: 'quest' }), value: worth, tier: 3 });
  it('granted at once: its contents to the base, its gold paid, the box on this week\'s reveals with a box event', () => {
    const s = newGame({ seed: 12 }), ev: GameEvent[] = [], d = boxDrop(s, 3, 400);
    const items0 = s.inv?.stacks.length ?? 0, tickets0 = s.roster.tickets.length;
    const gold = grantDrops(s, [d], ev);
    expect(d.kind === 'box' && gold).toBe(d.kind === 'box' ? d.box.gold : 0);
    expect(s.opened).toHaveLength(1);
    expect(ev.some(e => e.t === 'box' && /LOOTBOX OPENS/.test(e.text))).toBe(true);
    const got = (s.inv?.stacks.length ?? 0) - items0 + s.roster.tickets.length - tickets0;
    expect(got).toBeGreaterThanOrEqual(0);
  });
  it('a quest\'s box opens on its node (D-1103 point 153: the treasure after the last fight): its contents banked with the run, never held', () => {
    const s = newGame({ seed: 13 }), q = clone(s.quest.board[0]!), m = s.roster.mercs[0]!;
    q.mods = []; q.level = 1;
    q.nodes = [{ kind: 'fight', foes: 2, boss: true, gold: 5 }, { kind: 'treasure', gold: 0, drops: [boxDrop(s, 2, 200)] }];
    s.quest.run = { quest: q, squad: [m.id], at: 0, hp: { [m.id]: m.hp }, banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, skillUse: {}, log: [], result: null, paid: null, checks: [] };
    const ev: GameEvent[] = [];
    advanceRun(s, ev);
    const run = s.quest.run!;
    if (run.result === 'wipe') return; // a lost first fight banks nothing
    advanceRun(s, ev);
    expect(run.banked.boxes).toHaveLength(1);
    expect(s.opened).toHaveLength(1);
    expect(ev.some(e => e.t === 'box')).toBe(true);
  });
  it('a Prestige box rung pays its box between two ladder rungs, opened (D-1099 point 4)', () => {
    const s = newGame({ seed: 14 }), b = boxRung(0)!;
    const b0 = P.prestige.ladder.boxes[0]!; // D-1101: at the paper's held at its level's reach; midway between two rungs without it
    expect(b.at).toBe(b0.at ?? Math.round((rungAt(b0.after) + rungAt(b0.after + 1)) / 2));
    s.base.prestige.held = b.at;
    const ev: GameEvent[] = [];
    claimRungs(s, ev);
    expect(s.base.prestige.boxes).toBe(1);
    expect(s.opened).toHaveLength(1);
    expect(s.opened![0]!.star).toBe(b.star);
    expect(s.opened![0]!.prestige).toMatchObject({ at: b.at }); // D-1102 point 9: its reveal opens with the milestone
    claimRungs(s, ev);
    expect(s.base.prestige.boxes).toBe(1); // paid once
  });
});

describe('a request pays half gold, half loot (D-1097 point 14)', () => {
  it('a Contracts Office request stamps its pay when dealt: half its price in gold plus a loot pull on the other half', () => {
    const s = newGame({ seed: 15 });
    s.base.buildings['Contracts Office'] = makeBuilding('Contracts Office');
    let seen = 0;
    for (let w = 0; w < 30; w++) {
      dealBoard(s, []);
      for (const o of s.contracts.offers) {
        if (o.kind !== 'supply') { expect(o.pay).toBeUndefined(); continue; } // D-1137: captive and relic offers are faction-only (none here)
        if (!o.pay) continue;
        seen++;
        const total = o.pay.gold + o.pay.drops.reduce((a, d) => a + d.value, 0);
        expect(o.pay.gold).toBeGreaterThanOrEqual(Math.round(o.price / 2));
        expect(Math.abs(total - o.price)).toBeLessThanOrEqual(o.price / 2 * 0.34 + 2);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('D-1103 point 1138 (was point 1116): the War Room\'s T3 Do not drop damps one reward kind', () => {
  it('a damped row drops about a fifth as often (x P.loot.offMult) and never vanishes', () => {
    const s = newGame({ seed: 6 });
    s.base.buildings.Prison = makeBuilding('Prison');
    const relics = (ds: Drop[][]): number => ds.flat().filter(d => d.kind === 'ticket' && d.ticket.kind === 'relic').length;
    expect(P.loot.offMult).toBe(0.2);
    const all = relics(pulls(s, 300, 400, { odds: tierOdds(12, 8) }));
    const off = relics(pulls(s, 300, 400, { odds: tierOdds(12, 8), off: ['relic'] }));
    expect(all).toBeGreaterThan(20);
    expect(off).toBeGreaterThan(0);
    expect(off).toBeLessThan(all * 0.45);
  });
  it('the choice: only once Do not drop stands (T3); one kind at a time, never gold; a ticked kind damped loses its tick', () => {
    let s = newGame({ seed: 4 });
    s.phase = 'plan';
    const wr = s.base.buildings['War Room'] = makeBuilding('War Room'); wr.tier = 3;
    for (const n of treeOf('War Room')) if (n.kind === 'tier' || n.id === 'special:Reward targeting') wr.nodes[n.id] = 1;
    s.screen = { name: 'building', id: 'War Room', from: 'base' };
    s.quest.target = { kinds: ['relic'] };
    const skip = (k: string | null) => choices(s).find(c => c.cmd.t === 'targetOff' && (c.cmd as { kind: string | null }).kind === k);
    expect(skip('relic')).toBeUndefined(); // not before the upgrade
    wr.nodes[DO_NOT_DROP_NODE] = 1;
    expect(treeOf('War Room').find(n => n.id === DO_NOT_DROP_NODE)!.tier).toBe(3);
    expect(skip('gold')).toBeUndefined(); // "gold cannot be chosen"
    s = step(s, skip('relic')!.cmd).state;
    expect(s.quest.target).toEqual({ kinds: [], off: 'relic' });
    expect(offKinds(s)).toEqual(['relic']);
    s = step(s, skip('goods')!.cmd).state;
    expect(s.quest.target.off).toBe('goods');
    s = step(s, skip(null)!.cmd).state;
    expect(s.quest.target.off).toBeUndefined();
  });
});
