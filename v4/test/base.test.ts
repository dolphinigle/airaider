// Step 3: the base and economy (design/base.md, equipment.md, mercs.md Currencies).
import { describe, expect, it } from 'vitest';
import { choices, clone, newGame, step } from '../src/engine/index';
import { P } from '../src/engine/params';
import { seedRng } from '../src/engine/rng';
import type { Campaign, Choice, Command, GameState, Material, Stat, Unit } from '../src/engine/types';
import {
  calmPrice, forgePrice, prestigePrice, restock, shopPrice, stockOdds, treatPrice, upgradeBlock, upgradePrice, itemPrice, applyWeekActions,
} from '../src/engine/base';
import { hone, makeKit, mercFit, pullOdds, rollKitMods, rollModCount, rollPull, wearNew } from '../src/engine/base/gear';
import { KIT_MODS } from '../src/engine/data/kitmods';
import { levelOffer, levelUpPicks, levelsReady, xpToNext } from '../src/engine/campaign/career';
import { makeTicket, recruitValue } from '../src/engine/campaign/board';
import { coinsFor } from '../src/engine/fight/damage';
import { stat } from '../src/engine/fight/core';

const B = P.base;
const camp = (s: GameState): Campaign => s.campaign!;
const fresh = (seed: number): GameState => newGame({ seed, mode: 'campaign' });
const doCmd = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const has = (s: GameState, f: (c: Choice) => boolean): boolean => choices(s).some(f);
/** a fresh campaign in the shop phase */
const shop = (seed: number, gold = 1000): GameState => {
  const s = fresh(seed), k = camp(s);
  k.phase = 'shop'; k.gold = gold;
  return s;
};
const open = (s: GameState, place: string | null): GameState => {
  if (camp(s).open && place) s = doCmd(s, { t: 'open', place: null });
  return doCmd(s, { t: 'open', place });
};
const P_ = (L: number): number => 100 * (1 + 0.25 * (L - 1));

describe('prices (base.md Prices, D-0133, D-0134, D-0155)', () => {
  it('Infirmary 0.10 P, Tavern 0.25 P, forge 0.3 P × 1.3^(★−1), all × 1.6 (D-0264); level ups and hiring free (D-0270)', () => {
    const k6 = 1.6;
    const s = fresh(1), k = camp(s), u = k.roster[0]!;
    u.level = 5;
    expect(treatPrice(u)).toBe(Math.round(0.1 * P_(5) * k6));
    expect(calmPrice(u)).toBe(Math.round(0.25 * P_(5) * k6));
    expect([forgePrice(5, 1), forgePrice(5, 3), forgePrice(5, 5)]).toEqual([60, 101, 171].map(x => Math.round(x * k6 + (x === 101 ? 0.1 : 0)) ));
  });
  it('Prestige 0.12 P(top) × 1.4^(tier−2): II 18 at top Lv 3, V 66 at Lv 5 (base.md)', () => {
    const s = fresh(2), k = camp(s);
    k.roster[0]!.level = 3;
    expect(prestigePrice(k, 2)).toBe(Math.round(0.12 * P_(3) * 1.6));
    k.roster[0]!.level = 5;
    expect(prestigePrice(k, 5)).toBe(Math.round(0.12 * P_(5) * 1.4 ** 3 * 1.6));
  });
  it('building levels: 0.4 P(company level) × 1.8^(level−1), never above the Prestige tier, capped per building', () => {
    const s = shop(3), k = camp(s);
    expect(Object.values(k.buildings).every(l => l === 1)).toBe(true);
    expect(upgradePrice(k, 'Barracks')).toBe(Math.round(0.4 * P_(1) * 1.8 * 1.6));
    expect(upgradeBlock(k, 'Barracks')).toMatch(/Prestige II/);
    expect(upgradeBlock(k, 'Recruiting Hall')).toBe('max level');
    k.tier = 2;
    expect(upgradeBlock(k, 'Barracks')).toBeNull();
    let t = open(s, 'Barracks');
    t = doCmd(t, { t: 'upgrade', building: 'Barracks' });
    expect(camp(t).buildings.Barracks).toBe(2);
    expect(camp(t).gold).toBe(1000 - Math.round(0.4 * P_(1) * 1.8 * 1.6));
    expect(has(t, c => c.cmd.t === 'upgrade')).toBe(false); // Lv 3 needs Prestige III
  });
});

describe('the Training Hall and level ups (D-0018, D-0102, D-0104, D-0175)', () => {
  it('D-0264: a level up is free and mandatory: the week cannot end while one is owed; only in the shop phase', () => {
    let s = shop(4, 0);
    const u = camp(s).roster[0]!;
    u.career!.xp = xpToNext(1);
    expect(has(s, x => x.cmd.t === 'continue')).toBe(false); // owed: no End week
    s = open(s, 'Training Hall');
    const c = choices(s).find(x => x.cmd.t === 'levelUp')!;
    s = doCmd(s, c.cmd);
    expect(camp(s).roster[0]!.level).toBe(2);
    expect(camp(s).gold).toBe(0);
    expect(has(open(s, null), x => x.cmd.t === 'continue')).toBe(true);
    const s3 = fresh(4);
    camp(s3).roster[0]!.career!.xp = xpToNext(1);
    expect(has(s3, x => x.cmd.t === 'levelUp')).toBe(false); // the week phase has no Training Hall
  });
  it('Lv 3 picks 1 of 3 battle skills rolled at recruitment; the new skill starts at Lv 1; the pick is made once', () => {
    let s = shop(5, 1000);
    const u = camp(s).roster[0]!;
    u.career!.xp = xpToNext(1) + xpToNext(2);
    s = open(s, 'Training Hall');
    s = doCmd(s, choices(s).find(x => x.cmd.t === 'levelUp')!.cmd);
    const picks = choices(s).filter(x => x.cmd.t === 'levelUp');
    expect(picks).toHaveLength(6); // 3 skills × 2 offered stats (D-0253)
    expect(new Set(picks.map(c => (c.cmd as { pick: string }).pick)).size).toBe(3);
    s = doCmd(s, picks[1]!.cmd);
    const v = camp(s).roster[0]!, name = (picks[1]!.cmd as { pick: string }).pick;
    expect(v.level).toBe(3);
    expect(v.skills![name]!.level).toBe(2); // D-0244: the Lv 3 battle skill starts at 2
    expect(levelUpPicks({ ...v, level: 2 })).toEqual([]); // a star-up reset never offers it again
  });
  it('D-0263: a recruit ticket has a level; the recruit joins at Lv 1 with the XP to reach it, and its value grows less with level than with star', () => {
    let s = shop(9, 1000);
    const k = camp(s);
    k.tickets = [makeTicket(s.rng, 'recruit', 1, 4, null)];
    s = open(s, 'Recruiting Hall');
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'pull')!.cmd);
    const u = camp(s).pending!.at(-1)!.unit!;
    expect(u.level).toBe(1);
    expect(levelsReady(u)).toBe(3);
    expect(recruitValue(1, 10)).toBeLessThan(recruitValue(2, 1) * 1.2); // Lv 10 is worth about one star
    expect(recruitValue(1, 4)).toBeGreaterThan(recruitValue(1, 1));
  });
  it('D-0276: one steeper recruit curve: 1★ is 2.5, 5★ about 163; at Lv 1 the Merchant asks 8 / 23 / 65 / 184 for 1★–4★', () => {
    expect(recruitValue(1)).toBe(2.5);
    expect(Math.round(recruitValue(5))).toBe(163);
    expect([1, 2, 3, 4].map(s => shopPrice(recruitValue(s)))).toEqual([8, 23, 65, 184]);
  });
  it('D-0252: the third coin is the player\'s pick of two (D-0253); the offer is fixed by the merc\'s seed', () => {
    let s = shop(7, 1000);
    const u = camp(s).roster[0]!;
    u.career!.xp = xpToNext(1);
    const plan = levelOffer(u);
    expect(plan.coins).toHaveLength(2);
    expect(plan.offer).toHaveLength(2);
    expect(plan.offer.some(x => plan.coins.includes(x))).toBe(false); // still at most one coin per stat
    s = open(s, 'Training Hall');
    const lv = choices(s).filter(x => x.cmd.t === 'levelUp');
    expect(lv.map(c => (c.cmd as { stat: string }).stat).sort()).toEqual([...plan.offer].sort());
    const pick = lv[1]!.cmd as { stat: Stat }, before = { ...camp(s).roster[0]!.stats! };
    s = doCmd(s, lv[1]!.cmd);
    const after = camp(s).roster[0]!.stats!;
    for (const st of [...plan.coins, pick.stat]) expect(after[st]).toBe(before[st] + 1);
    expect(Object.values(after).reduce((a, b) => a + b, 0)).toBe(Object.values(before).reduce((a, b) => a + b, 0) + 3);
    // the same seed always deals the same offer: a second campaign from the same seed agrees
    const t = shop(7, 1000), w = camp(t).roster[0]!;
    w.career!.xp = xpToNext(1);
    expect(levelOffer(w)).toEqual(plan);
  });
  it('the player picks the four: equip toggles stick through a level up', () => {
    let s = shop(6, 1000);
    const u = camp(s).roster[0]!;
    s = open(s, `merc:${u.id}`);
    const off = choices(s).find(c => c.cmd.t === 'equip' && c.label.startsWith('Unequip'))!;
    s = doCmd(s, off.cmd);
    const id = (off.cmd as { ability: string }).ability;
    expect(camp(s).roster[0]!.equipped).not.toContain(id);
    expect(camp(s).roster[0]!.career!.manualEquip).toBe(true);
    camp(s).roster[0]!.career!.xp = xpToNext(1);
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'levelUp')!.cmd);
    expect(camp(s).roster[0]!.equipped).not.toContain(id);
  });
});

describe('recruiting (base.md, D-0126, D-0160, D-0163)', () => {
  it('a pull keeps the ticket\'s facts; hire for 0.25 P(median); the recruit waits until the end of the next week', () => {
    let s = shop(7, 1000);
    const k = camp(s);
    for (let i = 0; i < 4; i++) k.tickets.push(makeTicket(s.rng, 'recruit', 1.5, 1, 'Crypt'));
    const t = k.tickets[0]!;
    s = open(s, 'Recruiting Hall');
    s = doCmd(s, { t: 'pull', ticket: 0 });
    const p = camp(s).pending![0]!, u = p.unit!;
    expect([u.career!.info.race, u.career!.info.gender, u.career!.info.background]).toEqual([t.facts.race, t.facts.gender, t.facts.background]);
    expect(u.career!.info.battle.map(b => b.name)).toContain(t.facts.weapon);
    expect(u.level).toBe(1);
    expect(p.star).toBeGreaterThanOrEqual(1.5);
    expect(camp(s).tickets).toHaveLength(3); // the others keep
    s = doCmd(s, { t: 'accept', pending: p.id });
    expect(camp(s).roster).toHaveLength(4);
    expect(camp(s).gold).toBe(1000); // hiring is free (D-0270)
    s = doCmd(s, { t: 'pull', ticket: 0 });
    s = open(s, null);
    s = doCmd(s, { t: 'continue' }); // end week 1: it waits through week 2
    expect(camp(s).pending).toHaveLength(1);
    camp(s).phase = 'shop';
    s = doCmd(s, { t: 'continue' }); // end week 2: gone
    expect(camp(s).pending).toHaveLength(0);
    expect(camp(s).tickets.filter(x => x.kind === 'recruit')).toHaveLength(2); // the Mine adds material tickets
  });
  it('the Mine pulls material tickets like the Recruiting Hall (D-0216): pull, see it, take it free or let it go (D-0270); the Forge only forges', () => {
    let s = shop(12, 1000);
    const k = camp(s);
    k.tickets = [makeTicket(s.rng, 'material', 1.5, 3, 'Mine'), makeTicket(s.rng, 'recruit', 1, 1, null), makeTicket(s.rng, 'material', 1, 2, 'Mine')];
    s = open(s, 'Forge');
    expect(has(s, c => c.cmd.t === 'pull' || c.cmd.t === 'accept' || c.cmd.t === 'dismiss')).toBe(false);
    s = open(s, 'Mine');
    const pulls = choices(s).filter(c => c.cmd.t === 'pull');
    expect(pulls.map(c => c.cmd.t === 'pull' && c.cmd.ticket)).toEqual([0, 2]); // material tickets only
    s = doCmd(s, pulls[0]!.cmd);
    const p = camp(s).pending!.at(-1)!;
    expect(p.kind).toBe('material');
    expect(p.material!.level).toBe(3);
    expect(p.star).toBeGreaterThanOrEqual(1.5);
    expect(p.until).toBe(camp(s).week + 1);
    expect(camp(s).tickets).toHaveLength(2); // the others keep
    const buy = choices(s).find(c => c.cmd.t === 'accept' && c.cmd.pending === p.id)!;
    expect(buy.label).toMatch(/^Take .* \(free\)$/);
    expect(has(s, c => c.cmd.t === 'dismiss' && c.cmd.pending === p.id)).toBe(true);
    const gold = camp(s).gold;
    s = doCmd(s, buy.cmd);
    expect(camp(s).materials!.map(m => m.id)).toContain(p.material!.id);
    expect(camp(s).gold).toBe(gold);
    s = open(s, 'Forge');
    expect(has(s, c => c.cmd.t === 'forge' && c.cmd.material === p.material!.id)).toBe(true);
  });
  it('the Barracks cap the roster (6 beds at Lv 1)', () => {
    let s = shop(8, 5000);
    const k = camp(s);
    for (let i = 0; i < 4; i++) k.tickets.push(makeTicket(s.rng, 'recruit', 1, 1, null));
    s = open(s, 'Recruiting Hall');
    for (let i = 0; i < 4; i++) {
      s = doCmd(s, { t: 'pull', ticket: 0 });
      const p = camp(s).pending!.at(-1)!;
      if (camp(s).roster.filter(u => !u.dead).length < B.beds) s = doCmd(s, { t: 'accept', pending: p.id });
      else expect(has(s, c => c.cmd.t === 'accept')).toBe(false);
    }
    expect(camp(s).roster).toHaveLength(6);
  });
  it('the Merchant always stocks one plain 1★ recruit ticket at 2 × value; 4 items at Lv 1, +2 per level', () => {
    const s = fresh(9), k = camp(s);
    expect(k.stock).toHaveLength(4);
    expect(k.stock![0]!.ticket!.kind).toBe('recruit');
    expect(k.stock![0]!.ticket!.star).toBe(1);
    expect(k.stock![0]!.price).toBe(Math.round(2 * P.camp.recruitValue * P.base.sinkScale));
    k.buildings.Merchant = 3;
    restock(s.rng, k);
    expect(k.stock).toHaveLength(8);
  });
  it('the Merchant\'s ticket stars rise with the Prestige tier (D-0274): half stars, 90% 1★ at I, 4★ at most through X, 4½★ +0.5% a Legendary tier, never 5★', () => {
    const s = fresh(9), k = camp(s);
    k.buildings.Merchant = 4;
    const avg: number[] = [];
    for (let tier = 1; tier <= 10; tier++) {
      k.tier = tier;
      const st: number[] = [];
      for (let i = 0; i < 300; i++) { restock(s.rng, k); for (const it of k.stock!.slice(1)) if (it.ticket) st.push(it.ticket.star); }
      expect(Math.max(...st)).toBeLessThanOrEqual(4);
      if (tier === 1) { expect(Math.max(...st)).toBe(2); expect(st.some(x => x === 1.5)).toBe(true); expect(st.filter(x => x === 1).length / st.length).toBeGreaterThan(0.85); }
      if (tier === 10) expect(Math.max(...st)).toBe(4);
      avg.push(st.reduce((a, b) => a + b, 0) / st.length);
    }
    for (let i = 1; i < avg.length; i++) expect(avg[i]!).toBeGreaterThan(avg[i - 1]!);
    expect(stockOdds(1)).toEqual([90, 8, 2, 0, 0, 0, 0, 0]);
    expect(stockOdds(10)).toEqual([25, 22, 18, 14, 11, 7, 3, 0]);
    expect([10, 11, 14, 30, 40].map(t => stockOdds(t)[7])).toEqual([0, 0.5, 2, 10, 10]); // 1★ never below 15%
    expect(stockOdds(40)[0]).toBe(15);
    for (const t of [1, 5, 10, 15, 40]) { expect(stockOdds(t)).toHaveLength(8); expect(stockOdds(t).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 9); }
    k.tier = 30;
    for (let i = 0; i < 300; i++) { restock(s.rng, k); for (const it of k.stock!) if (it.ticket) expect(it.ticket.star).toBeLessThanOrEqual(4.5); }
  });
  it('D-0274: the pull ladder\'s exact odds match the decision\'s rows (a ticket deletes the stars below and renormalizes)', () => {
    const row = (f: number): Record<number, number> => Object.fromEntries(pullOdds(f).map(([s, p]) => [s, p * 100]));
    const one = row(1);
    for (const [s, p] of [[1, 50], [1.5, 30], [2, 14], [2.5, 3.12], [3, 2.02], [3.5, 0.65], [4, 0.17], [4.5, 0.037], [5, 0.006]] as const) expect(Math.abs(one[s]! - p)).toBeLessThanOrEqual(0.5 * 10 ** -(String(p).split('.')[1]?.length ?? 0) + 1e-9); // within the row's rounding
    expect(row(2)[3]).toBeCloseTo(10.08, 6); // the designer: a 2★ ticket pulls 3★ 10%
    expect(row(2)[2]).toBe(70); expect(row(2)[2.5]).toBeCloseTo(15.6, 6);
    expect(row(3)[4]).toBeCloseTo(6, 6);     // ... and a 3★ ticket 4★ 6%
    expect(row(3)[3]).toBe(70); expect(row(3)[3.5]).toBeCloseTo(22.5, 6);
    expect(row(4)).toEqual({ 4: 80, 4.5: expect.closeTo(17, 6), 5: expect.closeTo(3, 6) });
    expect(row(4.5)).toEqual({ 4.5: 85, 5: expect.closeTo(15, 6) });
    expect(row(5)).toEqual({ 5: 100 });
    for (const f of [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]) expect(pullOdds(f).reduce((a, [, p]) => a + p, 0)).toBeCloseTo(1, 9);
  });
  it('D-0274: a pull never lands below its ticket nor above 5★, and seeded pulls follow the ladder', () => {
    const r = seedRng(11);
    for (const f of [1, 2, 3, 4, 4.5]) {
      const n = 4000, got: number[] = [];
      for (let i = 0; i < n; i++) got.push(rollPull(r, f));
      expect(Math.min(...got)).toBe(f);
      expect(Math.max(...got)).toBeLessThanOrEqual(5);
      expect(got.every(x => (x * 2) % 1 === 0)).toBe(true);
      expect(got.filter(x => x === f).length / n).toBeCloseTo(P.base.pullStop[f]! / 100, 1);
    }
    for (let i = 0; i < 200; i++) { const t = makeTicket(r, 'material', 2.5, 3, null), b = Number(t.facts.bonus); expect(b).toBeGreaterThanOrEqual(0); expect(2.5 + b).toBeLessThanOrEqual(5); }
  });
  it('a wipe never locks the player out: short-handed and broke, the plain ticket and its hire are free (working)', () => {
    let s = shop(10, 3);
    const k = camp(s);
    k.roster[1]!.dead = true; k.roster[2]!.dead = true;
    expect(itemPrice(k, 0)).toBe(0);
    s = open(s, 'Merchant');
    s = doCmd(s, { t: 'buy', item: 0 });
    s = open(s, 'Recruiting Hall');
    s = doCmd(s, { t: 'pull', ticket: camp(s).tickets.length - 1 });
    s = doCmd(s, { t: 'accept', pending: camp(s).pending![0]!.id });
    expect(camp(s).gold).toBe(3);
    expect(camp(s).roster.filter(u => !u.dead)).toHaveLength(2);
  });
});

describe('week actions and slots (base.md The week, Prices)', () => {
  it('Infirmary and Tavern take 2 a week at Lv 1, are paid when booked and refunded when changed; booked mercs stay home', () => {
    let s = fresh(11);
    const k = camp(s);
    k.gold = 500;
    for (let i = 0; i < 3; i++) { const u = clone(k.roster[0]!); u.id = `x${i}`; u.name = `X${i}`; k.roster.push(u); }
    for (const u of k.roster) { u.injuries = ['Fever']; u.stress = 60; }
    const inf = (): Choice[] => choices(s).filter(c => c.cmd.t === 'setAction' && c.cmd.action === 'infirmary');
    s = doCmd(s, inf()[0]!.cmd);
    s = doCmd(s, inf()[0]!.cmd);
    expect(inf()).toHaveLength(0);
    const u0 = camp(s).roster[0]!;
    expect(camp(s).gold).toBe(500 - 2 * treatPrice(u0));
    s = doCmd(s, choices(s).find(c => c.id === 'rest1')!.cmd);
    expect(camp(s).gold).toBe(500 - treatPrice(u0));
    expect(inf().length).toBeGreaterThan(0);
    const t = choices(s).filter(c => c.cmd.t === 'setAction' && c.cmd.action === 'tavern');
    s = doCmd(s, t[0]!.cmd);
    const tav = camp(s).roster.find(u => camp(s).actions![u.id] === 'tavern')!;
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'plan')!.cmd);
    expect(choices(s).some(c => c.cmd.t === 'squad' && c.cmd.merc === tav.id)).toBe(false);
  });
  it('at week end the Infirmary treats the booked injury, the Tavern takes 50 stress, the rest rest 8', () => {
    const s = fresh(12), k = camp(s);
    const [a, b, c] = k.roster as [Unit, Unit, Unit];
    a.injuries = ['Fever', 'Black Eye']; b.stress = 80; c.stress = 30;
    k.actions = { [a.id]: 'infirmary', [b.id]: 'tavern' }; k.treat = { [a.id]: 'Black Eye' };
    applyWeekActions(s, k, [], []);
    expect(a.injuries).toEqual(['Fever']);
    expect(80 - b.stress).toBeGreaterThanOrEqual(37); expect(80 - b.stress).toBeLessThanOrEqual(63); // −50, Quiet / Gregarious ±25%
    expect(30 - c.stress).toBeGreaterThanOrEqual(6); expect(30 - c.stress).toBeLessThanOrEqual(10);
  });
  it('the Mine digs nothing (D-0236): skipped weeks bring no material tickets', () => {
    let s = fresh(13);
    const n0 = camp(s).tickets.filter(t => t.kind === 'material').length;
    for (let w = 0; w < 4; w++) { s = doCmd(s, { t: 'skipQuest' }); s = doCmd(s, { t: 'continue' }); }
    expect(camp(s).tickets.filter(t => t.kind === 'material')).toHaveLength(n0);
  });
});

describe('the Forge and kits (equipment.md, D-0137, D-0139 → D-0197, D-0141, D-0144, D-0155)', () => {
  const mat = (star: number, traits: string[] = ['Heavy'], level = 3): Material => ({ id: 99, name: 'test', level, star, traits });
  it('mod count by star (D-0141): 1★ 0–1, 2★ 1–2, 3★ 1–3, 5★ 2–4', () => {
    const r = seedRng(1), seen: Record<number, Set<number>> = {};
    for (const st of [1, 2, 3, 5]) { seen[st] = new Set(); for (let i = 0; i < 400; i++) seen[st].add(rollModCount(r, st)); }
    expect([...seen[1]!].sort()).toEqual([0, 1]);
    expect([...seen[2]!].sort()).toEqual([1, 2]);
    expect([...seen[3]!].sort()).toEqual([1, 2, 3]);
    expect([...seen[5]!].sort()).toEqual([2, 3, 4]);
  });
  it('mods: no mod twice, only mods that fit the merc, traits raise their odds', () => {
    const s = fresh(14), u = camp(s).roster[0]!, f = mercFit(u);
    let heavy = 0, plain = 0;
    for (let i = 0; i < 300; i++) {
      const ms = rollKitMods(s.rng, u, ['Heavy'], 4);
      expect(new Set(ms.map(m => m.id)).size).toBe(ms.length);
      for (const m of ms) { const d = KIT_MODS[m.id]!; expect(!d.fits || d.fits(f)).toBe(true); if (d.trait === 'Heavy') heavy++; if (d.id === 'speed1') plain++; }
      for (const m of rollKitMods(s.rng, u, [], 1)) if (m.id === 'str1') plain += 0;
    }
    expect(heavy).toBeGreaterThan(plain * 2);
    for (const t of ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos']) if (!f.types.has(t as never)) {
      for (let i = 0; i < 50; i++) expect(rollKitMods(s.rng, u, ['Sharp', 'Fiery', 'Frozen', 'Shocking', 'Tainted'], 4).some(m => m.id === `type${t}`)).toBe(false);
    }
  });
  it('forge: material + gold → a worn kit at the material level (≤ the Forge cap); the locker keeps 4, scrapping the lowest', () => {
    let s = shop(15, 5000);
    const k = camp(s), u = k.roster[0]!;
    k.materials = [{ ...mat(2, ['Heavy'], 9), id: 1 }];
    s = open(s, 'Forge');
    const c = choices(s).find(x => x.cmd.t === 'forge' && x.cmd.merc === u.id)!;
    s = doCmd(s, c.cmd);
    const v = camp(s).roster[0]!;
    expect(v.kit!.level).toBe(B.gearMax); // Lv 9 material, Forge Lv 1 makes Lv 3 at most
    expect(v.kitLevel).toBe(B.gearMax);
    expect(camp(s).gold).toBe(5000 - forgePrice(B.gearMax, 2));
    expect(v.career!.locker).toHaveLength(1);
    for (let i = 0; i < 4; i++) wearNew(v, makeKit(s.rng, camp(s), v, mat(1)));
    expect(v.career!.locker).toHaveLength(B.locker - 1);
  });
  it('the kit level caps battle coins at floor(13 + 1.5 × kit level); kit mods work through the hooks', () => {
    const s = fresh(16), u = camp(s).roster[0]!;
    u.stats!.STR = 30;
    for (const k of Object.keys(u.skills!)) u.skills![k]!.attrs = ['STR'];
    const sk = Object.keys(u.skills!)[0]!;
    u.kit = { id: 'kx', name: 'x', level: 1, star: 1, mods: [], traits: [] }; u.kitLevel = 1;
    expect(coinsFor(u, { skill: sk })).toBe(14);
    u.kit.mods = [{ id: 'cap2' }, { id: 'str1' }];
    expect(coinsFor(u, { skill: sk })).toBe(16);
    expect(stat(u, 'STR')).toBe(31);
  });
  it('hone: +1 level keeping star and mods, or the kit is destroyed (D-0137)', () => {
    const s = fresh(17), k = camp(s);
    let up = 0, broke = 0;
    for (let i = 0; i < 200; i++) {
      const u = clone(k.roster[0]!);
      u.kit = { id: 'kh', name: 'h', level: 2, star: 2, mods: [{ id: 'str1' }], traits: [] };
      const line = hone(s.rng, k, u, 'kh');
      if (u.kit?.id === 'kh') { expect(u.kit.level).toBe(3); expect(u.kit.mods).toEqual([{ id: 'str1' }]); up++; expect(line).toMatch(/holds/); }
      else { broke++; expect(line).toMatch(/shatters/); }
    }
    expect(up / 200).toBeGreaterThan(0.4); expect(up / 200).toBeLessThan(0.6); // 2★: 50%
    expect(broke).toBeGreaterThan(0);
  });
  it('material tickets roll 1–3 traits independent of star (D-0144) and the star at quest creation (D-0160)', () => {
    const r = seedRng(3), counts = new Set<number>();
    for (let i = 0; i < 200; i++) { const t = makeTicket(r, 'material', 4, 5, null); counts.add(Number(t.facts.traits)); expect(Number(t.facts.bonus)).toBeGreaterThanOrEqual(0); }
    expect([...counts].sort()).toEqual([1, 2, 3]);
  });
});

describe('Company Prestige (base.md, D-0134, D-0163)', () => {
  it('D-0256: a deed tier comes by itself, free, the moment its deed is met; III also wants a merc at Lv 3; squads of 4 from II', () => {
    let s = shop(18, 1000);
    s = open(s, 'Prestige');
    expect(has(s, c => c.cmd.t === 'prestige')).toBe(false); // deed tiers are never bought
    camp(s).history.push({ week: 1, level: 1, star: 1, length: 'Short', outcome: 'win' }, { week: 1, level: 1, star: 1, length: 'Short', outcome: 'win' });
    s = open(s, null);
    expect(camp(s).tier).toBe(2);
    expect(camp(s).gold).toBe(1000);
    expect(camp(s).board.every(q => q.size === 4 && q.length === 'Short')).toBe(true); // D-0260: Shorts only until IV
    for (let i = 0; i < 3; i++) camp(s).history.push({ week: 2, level: 1, star: 1, length: 'Short', outcome: 'win' });
    s = open(s, 'Prestige');
    expect(camp(s).tier).toBe(2); // 5 wins, no merc at Lv 3 yet
    camp(s).roster[0]!.level = 3;
    s = open(s, null);
    expect(camp(s).tier).toBe(3);
    void levelsReady; void prestigePrice;
  });
  it('D-0256: past X, Prestige is bought with gold', () => {
    let s = shop(18, 100000);
    camp(s).tier = 10;
    s = open(s, 'Prestige');
    expect(has(s, c => c.cmd.t === 'prestige')).toBe(true);
    s = doCmd(s, { t: 'prestige' });
    expect(camp(s).tier).toBe(11);
    expect(camp(s).gold).toBeLessThan(100000);
  });
});

describe('a campaign with a simple base policy plays through choices only', () => {
  /** a rough sensible player: book recovery, hire, level, forge, prestige, upgrade, then quest; retreat at the first Death's Door with 2 injuries */
  function pick(s: GameState, visited: string[]): Choice {
    const cs = choices(s), k = camp(s), by = (f: (c: Choice) => boolean): Choice | undefined => cs.find(f);
    if (s.screen === 'fight') {
      const f = s.fight!;
      const danger = Object.values(f.units).some(u => u.side === 'merc' && u.deathsDoor && u.injuries.length >= 2);
      return (danger && by(c => c.cmd.t === 'retreat')) || by(c => c.cmd.t === 'ability') || by(c => c.cmd.t === 'begin') || by(c => c.id === 'pass') || cs[0]!;
    }
    if (k.phase === 'week') {
      visited.length = 0;
      const resting = (c: Choice): boolean => c.cmd.t === 'setAction' && !k.actions?.[c.cmd.merc]; // book each merc once (no infirmary ⇄ tavern ping-pong)
      return by(c => resting(c) && c.cmd.t === 'setAction' && c.cmd.action === 'infirmary') ?? by(c => resting(c) && c.cmd.t === 'setAction' && c.cmd.action === 'tavern' && (k.roster.find(u => u.id === (c.cmd as { merc: string }).merc)?.stress ?? 0) >= 60)
        ?? by(c => c.id === 'q1') ?? by(c => c.id === 'q2') ?? by(c => c.id === 'q3') ?? by(c => c.id === 'qR') ?? by(c => c.id === 'skip')!;
    }
    if (k.phase === 'shop') {
      if (!k.open) {
        const next = ['hall', 'train', 'mine', 'forge', 'prestige', 'barracks', 'shop', 'done'].find(id => !visited.includes(id))!;
        visited.push(next);
        return by(c => c.id === next)!;
      }
      return by(c => c.cmd.t === 'pull') ?? by(c => c.cmd.t === 'accept') ?? by(c => c.cmd.t === 'levelUp') ?? by(c => c.cmd.t === 'forge')
        ?? by(c => c.cmd.t === 'prestige') ?? by(c => c.cmd.t === 'upgrade') ?? by(c => c.cmd.t === 'buy' && (c.cmd as { item: number }).item === 0 && k.roster.filter(u => !u.dead).length < 5) ?? by(c => c.id === 'back')!;
    }
    return by(c => ['go', 'fill', 'ok'].includes(c.id))!;
  }
  it('10 weeks end cleanly; the state stays plain JSON', () => {
    for (const seed of [3, 4]) {
      let s = fresh(seed);
      const visited: string[] = [];
      for (let i = 0; i < 6000 && camp(s).week <= 10; i++) {
        const c = pick(s, visited);
        expect(c, `no choice at ${camp(s).phase} ${s.screen}`).toBeTruthy();
        const r = step(s, c.cmd);
        expect(r.events.filter(e => e.t === 'error')).toEqual([]);
        s = r.state;
      }
      expect(camp(s).week).toBeGreaterThan(10);
      expect(JSON.parse(JSON.stringify(s))).toEqual(s);
      expect(camp(s).gold).toBeGreaterThanOrEqual(0);
    }
  });
});
