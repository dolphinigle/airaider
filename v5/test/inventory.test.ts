// D-0968, D-0970 to D-0976, D-0994: the Warehouse, the consumables, the Inventory and the ladder's consumable rungs. One focused check per
// consumable (the targets it lists, what a use does, the dice from the use's own stream), the rarity tiers, the ladder draw and its
// cap, the key event, decay's 1/E, and the combinator.
import { describe, expect, it } from 'vitest';
import { openMust } from '../src/engine/events/tiers';
import { choices, itemValue, newGame, P, step } from '../src/engine';
import { DECAY_NODE, claimRungs, decayFactor, makeBuilding, rung, rungAt, rungFor } from '../src/engine/base';
import {
  COMBINE_NODE, RARITY, combineCost, combineView, combineWeek, drawItem, giftItem, giveItem, inventoryOpen, inventoryView, itemKey, itemTargets, itemTier, rarityWord, xpOf,
} from '../src/engine/inventory';
import { bestSkill, newInjury, newTicket, prepareUnit, prizeRelic } from '../src/engine/roster';
import { drawEvents } from '../src/engine/events/director';
import { seedRng } from '../src/engine/rng';
import type { GameEvent, GameState, Item, Merc } from '../src/engine/types';

const WH = P.inventory.building;
/** A planning game with the Warehouse built, gold, on the base. */
function warehouse(seed = 1): GameState {
  const s = newGame({ seed });
  s.base.buildings[WH] = makeBuilding(WH);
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
    expect(rarityWord({ kind: 'raise', form: 'specific', star: 3, skill: 'Cooking' })).toBe('Rare+'); // D-1097 point 25: raises from 2½★; D-1103 point 399: the specific raise half a tier lower
    expect(rarityWord({ kind: 'raise', form: 'specific', star: 2.5, skill: 'Cooking' })).toBe('Rare');
    expect(rarityWord({ kind: 'raise', form: 'generic', star: 5 })).toBe('Mythic++');
    expect(rarityWord({ kind: 'raise', form: 'generic', star: 4.5 })).toBe('Mythic+');
    expect(rarityWord({ kind: 'addSkill', form: 'volatile', star: 4 })).toBe('Mythic++');
    expect(rarityWord({ kind: 'skillXp', form: 'random', star: 2 })).toBe('Uncommon'); // D-1097 point 33: by form
    expect(rarityWord({ kind: 'skillXp', form: 'generic', star: 5 })).toBe('Uncommon+'); // D-1103 point 2454: was Rare
    expect([1, 3, 5].map(star => rarityWord({ kind: 'heal', star }))).toEqual(['Uncommon+', 'Uncommon+', 'Uncommon+']); // D-1103 point 413: every healing potion is of one rarity; point 2454: Uncommon+
    expect(rarityWord({ kind: 'attrTrade' })).toBe('Epic');
  });
  it('a Skill XP item holds its value in XP, 1 XP a gold (D-1097 point 32)', () => {
    const it = (star: number) => ({ kind: 'skillXp' as const, form: 'random' as const, star });
    expect([1, 2, 3].map(x => xpOf(it(x)))).toEqual([49, 501, 1257]); // D-1103 points 1348-1355 (the paper re-derived, applied): was 49 / 498 / 1270; D-1179 (the paper re-derived): was 46 / 472 / 1203; D-1169 (the multipliers x1.22): was 38 / 387 / 988; D-1139 (the quest keys applied: the easy reward at each card's own level, the Random scale 4.21 under its x5 cap): was 45 / 360 / 990; D-1105: was 34 / 270 / 741 (the scale reached its x5 cap once easy priced 2 mercs at Lv 17); the Random scale (D-1100 point 29, anchored at Lv 17's lowest nightmare draw) x the easy reward at Lv 1, 4, 9; a 1★ Random one half (D-1100 point 25)
    expect(xpOf(it(2))).toBe(itemValue(it(2)));
  });
});

describe('the ladder pays consumables (D-1103 point 333)', () => {
  it('the small rungs are consumable rungs; each names its reward from the table', () => {
    const s = newGame({ seed: 4 });
    expect([0, 1, 3, 5, 6].map(k => rung(k).prize)).toEqual([false, false, false, false, false]); // D-1103 points 1358-1365: the sub rungs between the prizes (2 the recruit's, 4 a main rung)
    expect([0, 1, 3, 5, 6].map(k => rung(k).kind)).toEqual(['item', 'box', 'item', 'box', 'item']); // point 1149: the Skill XP rungs are lootboxes
    const r = rungFor(s, 0);
    expect(r.item).toEqual({ kind: 'heal', star: 1 });
    expect(r.text).toMatch(/\(Uncommon\+, \d+ gold\)$/); // its gold value on the label (a potion is Uncommon+, D-1103 point 2454)
    expect(rungFor(s, 1)).toMatchObject({ kind: 'box', prize: false }); // D-1103 point 1149: a Skill XP rung is a lootbox now
  });
  it('a paid rung puts its consumable in the Inventory (kept before the Warehouse stands)', () => {
    const s = newGame({ seed: 2 });
    s.events.tiersDone = 99; // D-1103 point 1604: a tier's first rung pays with its event; here at once
    s.base.prestige.rungs = 0; s.base.prestige.held = rungAt(0); s.base.prestige.boxes = P.prestige.ladder.boxes.length; // D-1103 point 1365: rung 0 a potion
    const ev: GameEvent[] = [];
    const want = rungFor(s, 0).item!;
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
    s.base.buildings[WH] = makeBuilding(WH);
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
    drawEvents(s, ev); openMust(s, ev); // D-1103 point 1604: given as the week opens
    expect(s.events.active.some(e => e.id === 'key.warehouse')).toBe(true);
    expect(rarityWord(giftItem(s))).toBe('Uncommon');
    expect(s.inv!.stacks.reduce((a, x) => a + x.n, 0)).toBe(1);
    drawEvents(s, ev); openMust(s, ev);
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
  it('generic raise', () => {
    const s = warehouse();
    const g = use(s, { kind: 'raise', form: 'generic', star: 5 }, t => t.target.unit === merc(s).id && t.target.skill === 'Nature');
    expect(merc(g.s).skills.Nature!.star).toBe(merc(s).skills.Nature!.star + 0.5);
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
    w.main = bestSkill(w); // a work skill leads
    const r = use(t, { kind: 'addSkill', form: 'martial', star: 2 }, x => x.target.unit === w.id), after = merc(r.s, 1);
    // D-1103 point 1019: a plain add: its main skill (a work one) still sets its attack, improvised
    const k = (['Melee', 'Ranged', 'Magic', 'Spirit'] as const).find(x => after.skills[x])!;
    expect(after.skills[k]!.star).toBeGreaterThanOrEqual(2);
    expect(after.battle).toHaveLength(0);
    expect(after.improvised).toBeDefined();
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
  it('Skill XP goes into the skill by the skill\'s rules', () => {
    const s = warehouse(), m = merc(s);
    m.level = 8; for (const k of Object.keys(m.skills)) m.skills[k as 'Nature']!.level = 3;
    m.morale = 1000; m.moraleLevel = 20;
    const k = Object.keys(m.skills)[0] as 'Nature';
    const x = merc(use(s, { kind: 'skillXp', form: 'specific', star: 3, skill: k }, t => t.target.unit === m.id).s);
    expect(x.skills[k]!.level).toBeGreaterThan(3);
  });
  it('the attribute trade: +1 one, −1 another, within 5 to 15', () => {
    const s = warehouse(), m = merc(s), sum = Object.values(m.attrs).reduce((a, b) => a + b, 0);
    const a = merc(use(s, { kind: 'attrTrade' }, t => t.target.unit === m.id).s);
    expect(Object.values(a.attrs).reduce((x, y) => x + y, 0)).toBe(sum);
    expect(Object.values(a.attrs).every(v => v >= 50 && v <= 150)).toBe(true);
  });
  it('healing (D-1112): a potion heals the injury picked of its star or less, whole; a worse one and an unhurt unit are dimmed', () => {
    const s = warehouse(), m = merc(s);
    m.injuries = [newInjury('arm', 3, 1), newInjury('chest', 2, 1)];
    const one = merc(use(s, { kind: 'heal', star: 2 }, t => t.target.unit === m.id && t.target.injury === 1).s);
    expect(one.injuries.map(j => j.name)).toEqual(['Broken Arm']);
    giveItem(s, { kind: 'heal', star: 2 });
    const rows = itemTargets(s, itemKey({ kind: 'heal', star: 2 }));
    expect(rows.find(t => t.target.unit === m.id && t.target.injury === 0)!.ok).toBe(false); // 3★ is past a 2★ potion
    expect(rows.find(t => t.target.unit === merc(s, 1).id)!.ok).toBe(false);
    expect(merc(use(s, { kind: 'heal', star: 3 }, t => t.target.unit === m.id && t.target.injury === 0).s).injuries.map(j => j.name)).toEqual(['Cracked Ribs']);
  });
  it('rerolling an attack redoes it and asks the AI again, its picks open', () => {
    const s = warehouse(), m = merc(s), was = JSON.stringify(m.battle[0]);
    const r = use(s, { kind: 'rerollAttack' }, t => t.target.unit === m.id), b = merc(r.s).battle[0]!;
    expect(JSON.stringify(b)).not.toBe(was);
    expect(b.open).toBe(true);
    expect(r.s.ai.requests.some(q => q.id === `abilities:${m.id}:${b.skill}`)).toBe(true);
  });
  it('a use is refused before the Warehouse stands and outside planning', () => {
    const s = newGame({ seed: 1 });
    giveItem(s, { kind: 'skillXp', form: 'generic', star: 1 });
    const r = step(s, { t: 'useItem', key: itemKey({ kind: 'skillXp', form: 'generic', star: 1 }), unit: merc(s).id });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
  });
  it('the Inventory stacks by kind, form, star and skill, rarest first', () => {
    const s = warehouse();
    giveItem(s, { kind: 'skillXp', form: 'generic', star: 1 }); giveItem(s, { kind: 'skillXp', form: 'generic', star: 1 }); giveItem(s, { kind: 'raise', form: 'generic', star: 3 });
    const v = inventoryView(s);
    expect(v.map(x => [x.name, x.n])).toEqual([['Raise any skill 3★', 1], ['Skill XP, any skill 1★', 2]]);
    expect(v[0]!.word).toBe('Legendary');
  });
});

describe('the combinator (D-0968, D-0972)', () => {
  it('two loose relics combine as the week resolves into one new relic, for gold; at most once', () => {
    const s = warehouse(6);
    s.base.buildings[WH]!.nodes[COMBINE_NODE] = 1; s.base.buildings[WH]!.nodes.t2 = 1; s.base.buildings[WH]!.nodes.t3 = 1; s.base.buildings[WH]!.tier = 3;
    const a = prizeRelic(s, 3, 6), b = prizeRelic(s, 4, 16);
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
    // D-1097 point 7: the new relic's value is rolled between the two relics' values (Claude's: uniform)
    expect(n.value).toBeGreaterThanOrEqual(Math.min(a.value, b.value)); expect(n.value).toBeLessThanOrEqual(Math.max(a.value, b.value));
    // D-1237: the higher star of the two; 1 to the slots of the two relics' mods, none twice
    expect(n.star).toBe(Math.max(a.star, b.star));
    expect(n.mods.length).toBeGreaterThanOrEqual(1); expect(n.mods.length).toBeLessThanOrEqual(P.relic.slots);
    expect(new Set(n.mods.map(m => m.mod)).size).toBe(n.mods.length);
    for (const m of n.mods) expect([...a.mods, ...b.mods].map(x => x.mod)).toContain(m.mod);
    expect('traits' in n || 'craftsmanship' in n).toBe(false); // D-1178: no traits, no Craftsmanship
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

describe('selling a consumable (D-1103 point 315)', () => {
  it('sells one of a stack for half its gold value, listed as a choice on the open stack, the last one back to the list', () => {
    const s0 = warehouse(3), it: Item = { kind: 'heal', star: 2 };
    giveItem(s0, it); giveItem(s0, it);
    const key = itemKey(it), s = { ...s0, screen: { name: 'inventory' as const, id: key, from: 'base' as const } };
    const c = choices(s).find(x => x.id === 'ivs');
    expect(c?.cmd).toEqual({ t: 'sellItem', key });
    const half = Math.round(itemValue(it) * P.inventory.sellShare);
    expect(P.inventory.sellShare).toBe(0.5);
    const r = step(s, c!.cmd);
    expect(r.events.find(e => e.t === 'itemSold')).toMatchObject({ key, gold: half });
    expect(r.state.gold).toBe(s.gold + half);
    expect(inventoryView(r.state).find(x => x.key === key)?.n).toBe(1);
    const r2 = step(r.state, { t: 'sellItem', key });
    expect(inventoryView(r2.state).some(x => x.key === key)).toBe(false);
    expect(r2.state.screen.id).toBeUndefined();
    expect(step(r2.state, { t: 'sellItem', key }).events.some(e => e.t === 'error')).toBe(true); // nothing left to sell
  });
});
