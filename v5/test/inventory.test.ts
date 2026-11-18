// D-0968, D-0970 to D-0976, D-0994: the Warehouse, the consumables, the Inventory and the ladder's consumable rungs. One focused check per
// consumable (the targets it lists, what a use does, the dice from the use's own stream), the rarity tiers, the ladder draw and its
// cap, the key event, decay's 1/E, and the combinator.
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { DECAY_NODE, claimRungs, decayFactor, makeBuilding, rung, rungFor } from '../src/engine/base';
import {
  COMBINE_NODE, RARITY, combineCost, combineView, combineWeek, drawItem, giftItem, giveItem, inventoryOpen, inventoryView, itemKey, itemTargets, itemTier, rarityWord, rungCap, rungItem, xpOf,
} from '../src/engine/inventory';
import { newTicket, prepareUnit, prizeRelic } from '../src/engine/roster';
import { drawEvents } from '../src/engine/events/director';
import { seedRng } from '../src/engine/rng';
import type { GameEvent, GameState, Item, Merc } from '../src/engine/types';

const WH = P.inventory.building;
/** A planning game with the Warehouse built, gold, on the base. */
function warehouse(seed = 1): GameState {
  const s = newGame({ seed });
  s.base.buildings[WH] = makeBuilding(WH, 9);
  s.gold = 5000;
  s.screen = { name: 'base' };
  return s;
}
/** Give `it`, open its stack and use it on the target `pick` chooses (the first valid one by default). */
function use(s: GameState, it: Item, pick: (t: ReturnType<typeof itemTargets>[number]) => boolean = () => true): { s: GameState; ev: GameEvent[] } {
  const t0 = structuredClone(s);
  giveItem(t0, it);
  const key = itemKey(it);
  const t = { ...t0, screen: { name: 'inventory' as const, id: key, from: 'base' as const } };
  const tg = itemTargets(t, key).find(x => x.ok && pick(x));
  if (!tg) throw new Error(`no valid target for ${key}`);
  const c = choices(t).find(x => x.cmd.t === 'useItem' && JSON.stringify({ ...x.cmd, t: undefined, key: undefined }) === JSON.stringify({ ...tg.target, t: undefined, key: undefined }));
  expect(c, 'the use is a listed choice').toBeTruthy();
  const r = step(t, c!.cmd);
  expect(r.events.some(e => e.t === 'error'), JSON.stringify(r.events)).toBe(false);
  return { s: r.state, ev: r.events };
}
const merc = (s: GameState, i = 0): Merc => s.roster.mercs[i]!;

describe('rarity (D-0971 to D-0975)', () => {
  it('thirteen tiers; whole stars at the designer\'s words, a half star at the "+" tier between', () => {
    expect(RARITY).toHaveLength(13);
    expect(RARITY[12]).toBe('Mythic++');
    expect(rarityWord({ kind: 'raise', form: 'specific', star: 2, skill: 'Cooking' })).toBe('Rare');
    expect(rarityWord({ kind: 'raise', form: 'specific', star: 2.5, skill: 'Cooking' })).toBe('Rare+');
    expect(rarityWord({ kind: 'raise', form: 'generic', star: 5 })).toBe('Mythic++');
    expect(rarityWord({ kind: 'raise', form: 'generic', star: 4.5 })).toBe('Mythic+');
    expect(rarityWord({ kind: 'raise', form: 'random', star: 5 })).toBe('Legendary');
    expect(rarityWord({ kind: 'addSkill', form: 'volatile', star: 4 })).toBe('Mythic++');
    expect(rarityWord({ kind: 'skillXp', form: 'random', star: 2 })).toBe('Common');
    expect(rarityWord({ kind: 'skillXp', form: 'generic', star: 5 })).toBe('Mythic');
    expect(rarityWord({ kind: 'heal', form: 'one' })).toBe('Rare');
    expect(rarityWord({ kind: 'heal', form: 'all' })).toBe('Epic');
    expect(rarityWord({ kind: 'attrTrade' })).toBe('Epic');
    expect(rarityWord({ kind: 'exalt', star: 1 })).toBe('Uncommon');
    expect(rarityWord({ kind: 'rerollRace' })).toBe('Common');
  });
  it('the XP table is the artifact\'s, a half star between', () => {
    expect([1, 2, 3, 4, 5].map(xpOf)).toEqual(P.inventory.xp);
    expect(xpOf(1.5)).toBe(300);
  });
});

describe('the ladder pays consumables (D-0976, D-0994)', () => {
  it('the small rungs are consumable rungs; each names its consumable, drawn from its own stream', () => {
    const s = newGame({ seed: 4 });
    expect([1, 2, 3, 4].map(k => rung(k).kind)).toEqual(['item', 'item', 'item', 'relic']);
    const r = rungFor(s, 1);
    expect(r.item).toEqual(rungItem(s, 1));
    expect(r.text).toMatch(/\((Common|Uncommon)\+?, \d+ gold\)$/); // its gold value on the label
    expect(rungItem(newGame({ seed: 4 }), 7)).toEqual(rungItem(s, 7)); // the seed and the rung decide it
  });
  it('a rung draws only tiers up to its cap; the cap climbs with the rung', () => {
    expect(rungCap(1)).toBe(2);
    expect(rungCap(30)).toBe(8);
    expect(rungCap(50)).toBe(12);
    for (let seed = 1; seed <= 40; seed++) for (const k of [1, 5, 10, 20, 30]) expect(itemTier(rungItem(newGame({ seed }), k))).toBeLessThanOrEqual(rungCap(k));
  });
  it('the draw follows the weights: Common most, Legendary and above seldom', () => {
    const r = seedRng(9), n = 20000, got = RARITY.map(() => 0);
    for (let i = 0; i < n; i++) { const t = itemTier(drawItem(r, 12)); got[t] = got[t]! + 1; }
    const w = P.inventory.tierWeight, sum = w.reduce((a, b) => a + b, 0);
    expect(got[0]! / n).toBeCloseTo(w[0]! / sum, 1);
    expect(got[8]! / n).toBeLessThan(0.02);
    expect(got[0]).toBeGreaterThan(got[4]!);
  });
  it('a paid rung puts its consumable in the Inventory (kept before the Warehouse stands)', () => {
    const s = newGame({ seed: 2 });
    s.base.prestige.rungs = 1; s.base.prestige.held = 10000;
    const ev: GameEvent[] = [];
    const want = rungItem(s, 1);
    const lines = claimRungs(s, ev);
    expect(lines[0]).toMatch(/kept until you build a Warehouse/);
    expect(s.inv!.stacks.some(x => itemKey(x) === itemKey(want))).toBe(true);
    expect(inventoryOpen(s)).toBe(false);
  });
});

describe('the Warehouse (D-0968)', () => {
  it('opens the Inventory: the base lists it once built, never before', () => {
    const s = newGame({ seed: 1 });
    s.screen = { name: 'base' };
    expect(choices(s).some(c => c.id === 'inventory')).toBe(false);
    s.base.buildings[WH] = makeBuilding(WH, 9);
    expect(choices(s).some(c => c.id === 'inventory')).toBe(true);
  });
  it('divides every decay rate by its effectiveness: 1 + 10% a tier step + 10% a Guild Vaults level', () => {
    const s = warehouse();
    expect(decayFactor(s)).toBeCloseTo(1);
    s.base.buildings[WH]!.nodes.t2 = 1; s.base.buildings[WH]!.tier = 2;
    expect(decayFactor(s)).toBeCloseTo(1 / 1.1);
    s.base.buildings[WH]!.nodes.t3 = 1; s.base.buildings[WH]!.nodes.t4 = 1; s.base.buildings[WH]!.tier = 4; s.base.buildings[WH]!.nodes[DECAY_NODE] = 2;
    expect(decayFactor(s)).toBeCloseTo(1 / 1.5);
    expect(P.base.decay.gold).toBeCloseTo(0.023); // x1.15 to compensate
  });
  it('the key event gives one Uncommon consumable the week after, once', () => {
    const s = warehouse(5), ev: GameEvent[] = [];
    s.week = 10;
    drawEvents(s, ev);
    expect(s.events.active.some(e => e.id === 'key.warehouse')).toBe(true);
    expect(rarityWord(giftItem(s))).toBe('Uncommon');
    expect(s.inv!.stacks.reduce((a, x) => a + x.n, 0)).toBe(1);
    drawEvents(s, ev);
    expect(s.inv!.stacks.reduce((a, x) => a + x.n, 0)).toBe(1);
  });
});

describe('each consumable (D-0972, D-0973, the artifact)', () => {
  it('raise: +½★ up to its star; dimmed at or above it; the dice from the use\'s stream', () => {
    const s = warehouse(), m = merc(s), k = (Object.keys(m.skills) as (keyof Merc['skills'])[]).find(x => m.skills[x]!.star < 4)!;
    const from = m.skills[k]!.star;
    const it: Item = { kind: 'raise', form: 'specific', star: 5, skill: k };
    const r = use(s, it, t => t.target.unit === m.id);
    expect(merc(r.s).skills[k]!.star).toBe(from + 0.5);
    expect(merc(r.s).skills[k]!.level).toBe(m.skills[k]!.level); // level kept
    const low: Item = { kind: 'raise', form: 'specific', star: from, skill: k }, t = structuredClone(s);
    giveItem(t, low);
    expect(itemTargets(t, itemKey(low)).find(x => x.target.unit === m.id)!.ok).toBe(false);
    expect(use(s, it, x => x.target.unit === m.id).s).toEqual(r.s); // a reload gives the same result
  });
  it('volatile raise: 50% up, 50% down, never below the minimum', () => {
    let ups = 0, downs = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const s = warehouse(seed), m = merc(s), k = (Object.keys(m.skills) as (keyof Merc['skills'])[]).find(x => !['Nature', 'Athletics', 'Mining'].includes(x) && m.skills[x]!.star < 5 && m.skills[x]!.star > 2)!;
      if (!k) continue;
      const from = m.skills[k]!.star, after = merc(use(s, { kind: 'raise', form: 'volatile', star: 5, skill: k }, t => t.target.unit === m.id).s).skills[k]!.star;
      if (after > from) ups++; else if (after < from) downs++;
      expect(Math.abs(after - from)).toBe(0.5);
    }
    expect(ups).toBeGreaterThan(3); expect(downs).toBeGreaterThan(3);
  });
  it('random raise and generic raise', () => {
    const s = warehouse();
    const g = use(s, { kind: 'raise', form: 'generic', star: 5 }, t => t.target.unit === merc(s).id && t.target.skill === 'Nature');
    expect(merc(g.s).skills.Nature!.star).toBe(merc(s).skills.Nature!.star + 0.5);
    const r = use(s, { kind: 'raise', form: 'random', star: 5 });
    expect(r.ev.find(e => e.t === 'used')!.text).toMatch(/rises|nothing/);
  });
  it('Add a skill: craft adds a specific skill at level 1; martial gives a unit with none a class it fights with', () => {
    const s = warehouse(), m = merc(s), craftOk = itemTargets((giveItem(s, { kind: 'addSkill', form: 'craft', star: 3 }), s), itemKey({ kind: 'addSkill', form: 'craft', star: 3 }));
    const unit = craftOk.find(t => t.ok)?.target.unit;
    if (unit) {
      const before = Object.keys(s.roster.mercs.find(x => x.id === unit)!.skills).length;
      const r = use(s, { kind: 'addSkill', form: 'craft', star: 3 }, t => t.target.unit === unit);
      const after = r.s.roster.mercs.find(x => x.id === unit)!;
      expect(Object.keys(after.skills).length).toBe(before + 1);
    }
    const t = warehouse(); const w = merc(t, 1);
    w.battle = []; for (const k of ['Melee', 'Ranged', 'Magic', 'Spirit'] as const) delete w.skills[k];
    const r = use(t, { kind: 'addSkill', form: 'martial', star: 2 }, x => x.target.unit === w.id), after = merc(r.s, 1);
    expect(after.battle).toHaveLength(1);
    expect(after.skills[after.battle[0]!.skill]!.star).toBeGreaterThanOrEqual(2);
    expect(after.improvised).toBeUndefined();
    expect(merc(warehouse(), 0).id).toBe(m.id);
  });
  it('volatile Add removes another starred skill; Annul removes one and the class falls back', () => {
    const s = warehouse(), m = merc(s), starred = Object.keys(m.skills).filter(k => !['Nature', 'Athletics', 'Mining'].includes(k)).length;
    const v = merc(use(s, { kind: 'addSkill', form: 'volatile', star: 2 }, t => t.target.unit === m.id).s);
    expect(Object.keys(v.skills).filter(k => !['Nature', 'Athletics', 'Mining'].includes(k)).length).toBe(starred);
    const a = merc(use(s, { kind: 'annul' }, t => t.target.unit === m.id).s);
    expect(Object.keys(a.skills).filter(k => !['Nature', 'Athletics', 'Mining'].includes(k)).length).toBe(starred - 1);
    expect(a.battle.length + (a.improvised ? 1 : 0)).toBe(1); // a fighter or an improvised attack, always one attack
  });
  it('Skill XP and the tome: XP through the skill\'s and the level\'s rules; a held-back merc is dimmed for the tome', () => {
    const s = warehouse(), m = merc(s);
    m.level = 8; for (const k of Object.keys(m.skills)) m.skills[k as 'Nature']!.level = 3;
    m.morale = 1000; m.moraleLevel = 20;
    const k = Object.keys(m.skills)[0] as 'Nature';
    const x = merc(use(s, { kind: 'skillXp', form: 'specific', star: 3, skill: k }, t => t.target.unit === m.id).s);
    expect(x.skills[k]!.level).toBeGreaterThan(3);
    const t = merc(use(s, { kind: 'tome', star: 3 }, u => u.target.unit === m.id).s);
    expect(t.level).toBeGreaterThan(8);
    const h = warehouse(), hm = merc(h);
    hm.level = 10; hm.xp = 999; hm.morale = 0; // earned above what Morale supports: XP stops
    giveItem(h, { kind: 'tome', star: 1 });
    expect(itemTargets(h, itemKey({ kind: 'tome', star: 1 })).find(u => u.target.unit === hm.id)!.ok).toBe(false);
  });
  it('the attribute trade: +1 one, −1 another, within 5 to 15', () => {
    const s = warehouse(), m = merc(s), sum = Object.values(m.attrs).reduce((a, b) => a + b, 0);
    const a = merc(use(s, { kind: 'attrTrade' }, t => t.target.unit === m.id).s);
    expect(Object.values(a.attrs).reduce((x, y) => x + y, 0)).toBe(sum);
    expect(Object.values(a.attrs).every(v => v >= 50 && v <= 150)).toBe(true);
  });
  it('healing: Rare heals the injury picked, Epic every one; an unhurt unit is dimmed', () => {
    const s = warehouse(), m = merc(s);
    m.injuries = [{ name: 'Broken Arm', attr: 'STR', week: 1 }, { name: 'Cracked Ribs', attr: 'CON', week: 1 }];
    const one = merc(use(s, { kind: 'heal', form: 'one' }, t => t.target.unit === m.id && t.target.injury === 1).s);
    expect(one.injuries.map(j => j.name)).toEqual(['Broken Arm']);
    expect(merc(use(s, { kind: 'heal', form: 'all' }, t => t.target.unit === m.id).s).injuries).toEqual([]);
    giveItem(s, { kind: 'heal', form: 'all' });
    expect(itemTargets(s, itemKey({ kind: 'heal', form: 'all' })).find(t => t.target.unit === merc(s, 1).id)!.ok).toBe(false);
  });
  it('rerolling an attack redoes it and asks the AI again, its picks open', () => {
    const s = warehouse(), m = merc(s), was = JSON.stringify(m.battle[0]);
    const r = use(s, { kind: 'rerollAttack' }, t => t.target.unit === m.id), b = merc(r.s).battle[0]!;
    expect(JSON.stringify(b)).not.toBe(was);
    expect(b.open).toBe(true);
    expect(r.s.ai.requests.some(q => q.id === `abilities:${m.id}:${b.skill}`)).toBe(true);
  });
  it('Exalt adds one lean (at most 4) and the Unknown loses its pre-roll; the rerolls set a Guaranteed gender or race', () => {
    const s = warehouse(3), t = newTicket(s, 'recruit', 2, 3, 'inn');
    t.leans = t.leans.slice(0, 2);
    s.roster.tickets.push(t); prepareUnit(s, t);
    expect(s.roster.hidden?.[t.id]).toBeTruthy();
    const e = use(s, { kind: 'exalt', star: 5 }, x => x.target.ticket === t.id).s, et = e.roster.tickets.find(x => x.id === t.id)!;
    expect(et.leans.length).toBe(t.leans.length + 1);
    expect(et.leans.some(l => l.strength === 'guaranteed' && !t.leans.includes(l))).toBe(true);
    expect(e.roster.hidden?.[t.id]).toBeUndefined();
    const g = use(s, { kind: 'rerollGender' }, x => x.target.ticket === t.id).s.roster.tickets.find(x => x.id === t.id)!;
    expect(g.leans.filter(l => l.kind === 'gender')).toHaveLength(1);
    expect(g.leans.find(l => l.kind === 'gender')!.strength).toBe('guaranteed');
    const rr = use(s, { kind: 'rerollRace' }, x => x.target.ticket === t.id).s.roster.tickets.find(x => x.id === t.id)!;
    expect(rr.leans.find(l => l.kind === 'race')!.strength).toBe('guaranteed');
    const full = warehouse(3), ft = newTicket(full, 'recruit', 2, 3, 'inn');
    ft.leans = [...ft.leans, ...Array.from({ length: 4 }, (_, i) => ({ group: 'Trait' as const, kind: 'body' as const, name: `x${i}`, strength: 'maybe' as const }))];
    full.roster.tickets.push(ft); giveItem(full, { kind: 'exalt', star: 1 });
    expect(itemTargets(full, itemKey({ kind: 'exalt', star: 1 })).find(x => x.target.ticket === ft.id)!.ok).toBe(false);
  });
  it('a use is refused before the Warehouse stands and outside planning', () => {
    const s = newGame({ seed: 1 });
    giveItem(s, { kind: 'tome', star: 1 });
    const r = step(s, { t: 'useItem', key: itemKey({ kind: 'tome', star: 1 }), unit: merc(s).id });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
  });
  it('the Inventory stacks by kind, form, star and skill, rarest first', () => {
    const s = warehouse();
    giveItem(s, { kind: 'tome', star: 1 }); giveItem(s, { kind: 'tome', star: 1 }); giveItem(s, { kind: 'raise', form: 'generic', star: 3 });
    const v = inventoryView(s);
    expect(v.map(x => [x.name, x.n])).toEqual([['Raise any skill 3★', 1], ['Tome of experience 1★', 2]]);
    expect(v[0]!.word).toBe('Legendary');
  });
});

describe('the combinator (D-0968, D-0972)', () => {
  it('two loose relics combine as the week resolves into one new relic, for gold; at most once', () => {
    const s = warehouse(6);
    s.base.buildings[WH]!.nodes[COMBINE_NODE] = 1; s.base.buildings[WH]!.nodes.t2 = 1; s.base.buildings[WH]!.nodes.t3 = 1; s.base.buildings[WH]!.tier = 3;
    const a = prizeRelic(s, 3, 6), b = prizeRelic(s, 4, 8);
    s.screen = { name: 'building', id: WH, from: 'base' };
    let t = s;
    for (const x of [a, b]) { const c = choices(t).find(y => y.cmd.t === 'combine' && y.cmd.relic === x.id && y.cmd.on)!; t = step(t, c.cmd).state; }
    expect(combineView(t).relics).toHaveLength(2);
    const gold = t.gold, cost = combineCost(a, b), ev: GameEvent[] = [];
    const lines = combineWeek(t, ev);
    expect(lines[0]).toMatch(/combined/);
    expect(t.gold).toBe(gold - cost);
    expect(t.roster.relics.some(x => x.id === a.id || x.id === b.id)).toBe(false);
    const n = t.roster.relics.at(-1)!;
    expect([a.type, b.type]).toContain(n.type);
    expect(n.craftsmanship).toBeGreaterThanOrEqual(Math.min(a.craftsmanship, b.craftsmanship));
    expect(n.craftsmanship).toBeLessThanOrEqual(Math.max(a.craftsmanship, b.craftsmanship));
    expect(n.qualities.length).toBeGreaterThanOrEqual(2); expect(n.qualities.length).toBeLessThanOrEqual(4);
    expect(n.traits.length).toBeLessThanOrEqual(2);
    expect(combineWeek(t, ev)).toEqual([]);
  });
  it('at End week the foresee copy combines the same relic and asks its name; the prepared week still stands', () => {
    const s = warehouse(6);
    Object.assign(s.base.buildings[WH]!.nodes, { [COMBINE_NODE]: 1, t2: 1, t3: 1 }); s.base.buildings[WH]!.tier = 3;
    const a = prizeRelic(s, 3, 6), b = prizeRelic(s, 3, 6);
    s.inv!.combine = [a.id, b.id];
    const end = choices(s).find(c => c.cmd.t === 'endWeek')!, r = step(s, end.cmd);
    expect(r.state.report?.combined?.relic).toBeTruthy();
    const made = r.state.roster.relics.find(x => x.id === r.state.report!.combined!.relic)!;
    expect(made.text).toMatch(/Combined from/);
    expect(r.state.prep).toBeTruthy();
  });
});
