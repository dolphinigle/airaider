// The quest rework (D-0991, the Quest Rework artifact), the new goods (D-0989, D-0992, D-0993) and consumable drops (D-0996):
// the goods and their buildings, the Arsenal, packing on the quest screen with the upkeep from the week's stock, the items in the
// fight, the nightmare's elite mods, the board's ladder, easy quests of two, the drops and the rarity scale.
import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { BATTLE_ITEM, BATTLE_ITEMS, ELITE_MODS, P, choices, effLevel, itemGold, itemLabel, itemTier, newGame, starRarity, starTier, step } from '../src/engine/index';
import type { Command, FightInput, FightMerc, Foe, GameEvent, GameState, Merc, Quest, Run } from '../src/engine/types';
import { BUILDINGS, GOODS, LEDGER } from '../src/engine/data';
import { BUILDING_NAMES_DATA } from '../src/engine/data/names';
import { buildTier, goodValue, nodeCost, nodeDef, treeOf } from '../src/engine/base/tree';
import { makeBuilding } from '../src/engine/base';
import balanceJson from '../src/engine/data/balance.json';
import { runFight } from '../src/engine/fight/sim';
import { fightLine, healShare, questMaxHp, softens } from '../src/engine/fight';
import { cardSize, makeBoard, weeklyDiffs } from '../src/engine/quest/board';
import { arsenalE, canPack, itemCost, itemOptions, itemSlots, packCost, unlockedItems } from '../src/engine/quest/items';
import { checkChance, checkItem } from '../src/engine/quest/run';
import { dealtStar } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';
import { openHard, openMedium, openNightmare } from './unlock-helpers';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(forCmd(s, c), c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };
const diffs = (s: GameState): string[] => s.quest.board.map(q => q.difficulty);
/** A built Arsenal at `tier` with every listed upgrade bought. */
function arsenal(s: GameState, tier: number, unlocks: string[]): GameState {
  const b = (s.base.buildings[P.items.building] ??= makeBuilding(P.items.building));
  b.tier = tier as 1 | 2 | 3 | 4;
  for (let t = 2; t <= tier; t++) b.nodes[`t${t}`] = 1;
  for (const u of unlocks) b.nodes[`special:${u}`] = 1;
  return s;
}
/** A medium board with its quest picked and the first two mercs in the squad. */
function picked(seed = 5): { s: GameState; q: Quest } {
  let s = openMedium(newGame({ seed }));
  s.quest.board = makeBoard(s);
  const q = s.quest.board.find(x => x.difficulty === 'medium')!;
  q.size = 2; // a squad of two (week 1's squad size is one)
  s = go(s, { t: 'selectQuest', quest: q.id });
  for (const m of s.roster.mercs.slice(0, q.size)) s = go(s, { t: 'squad', unit: m.id, op: 'add' });
  return { s, q: s.quest.board.find(x => x.id === q.id)! };
}
/** R102: an Attack (its whole hit on the front foe); its damage a second (its HPS) the hit ÷ the cooldown unless given */
const plainMerc = (id: string, o: Partial<FightMerc> = {}): FightMerc => {
  const m: FightMerc = {
  id, name: id, hp: 100, maxHp: 100, cls: 'Melee', ability: 'attack', moveName: 'Strike', skill: 'Melee', level: 5, hit: 20, cooldown: 2, type: 'Physical', mods: [], crit: 0, dps: 0, ...o };
  return o.dps === undefined ? { ...m, dps: m.hit / m.cooldown } : m;
};
const foe = (id: string, o: Partial<Foe> = {}): Foe => ({ id, name: id, hp: 200, maxHp: 200, hit: 5, timer: 3, boss: false, ...o });
const fight = (o: Partial<FightInput>): FightInput => ({ level: 5, mercs: [plainMerc('a')], foes: [foe('f')], mods: [], weak: null, resist: null, immune: false, ...o });

describe('D-0989, D-0992, D-0993: the new goods and the goods page changes', () => {
  // D-1136: rewritten to the real game's goods (the Production Chains page's PLAN, D-1103 points 563-589): the v5 recipes are gone
  it('bombs (the Alchemy Lab since D-1103 point 1132, pottery + coal + fertilizer), acid (the Alchemy Lab, D-1103 point 1620; flowers or mushrooms + moonshine), magic scrolls (the Mage Tower, parchment + ink + mana, point 1133) are tier-3 goods with values', () => {
    expect(GOODS.bombs).toMatchObject({ tier: 3, sources: [{ building: 'Alchemy Lab', recipes: [['pottery', 'coal', 'fertilizer']] }] }); // D-1103 point 977: moved from the Workshop; point 1132: to the Alchemy Lab
    expect(GOODS.acid).toMatchObject({ tier: 3, sources: [{ building: 'Alchemy Lab', recipes: [['flowers', 'moonshine'], ['mushrooms', 'moonshine']] }] });
    expect(GOODS['magic scrolls']).toMatchObject({ tier: 3, sources: [{ building: 'Mage Tower', recipes: [['parchment', 'ink', 'mana']] }] });
    // more than a gathered unit at its standard unit (value a unit / unit size): its inputs and work (data/balance.json; E-0376 shrank the units)
    for (const g of ['bombs', 'acid', 'magic scrolls']) expect(goodValue(g) / (balanceJson.goods as Record<string, { size: number }>)[g]!.size).toBeGreaterThan(1);
  });
  it('the Mage Tower (the Laboratory renamed, D-1103 points 1132-1133) opens at tier 1 with mana; runestones T2, magic scrolls T3, the essences T4, every one drawing mana; toggles Scribed Sigils, Brewed Reagents, Spellbooks', () => {
    const lab = BUILDINGS['Mage Tower']!;
    expect(buildTier('Mage Tower')).toBe(1);
    expect(lab.base.goods).toEqual(['mana']);
    expect(GOODS.mana).toMatchObject({ tier: 1, raw: true, sources: [{ building: 'Mage Tower', recipes: [] }] });
    expect(GOODS.runestones).toMatchObject({ tier: 2, sources: [{ building: 'Mage Tower', recipes: [['stone', 'mana']] }] });
    expect(lab.upgrades.filter(u => u.kind === 'yield').map(u => [u.good, u.tier])).toEqual([['runestones', 2], ['magic scrolls', 3], ['lightning essence', 4], ['frost essence', 4], ['fire essence', 4], ['dark essence', 4]]);
    for (const e of ['lightning essence', 'frost essence', 'fire essence', 'dark essence', 'spirit essence', 'potion']) expect(GOODS[e]!.sources[0]!.recipes[0]).toContain('mana');
    expect(GOODS['frost essence']!.sources[0]!.recipes).toEqual([['gems', 'runestones', 'mana']]); // point 1136
    expect(lab.upgrades.filter(u => u.kind === 'toggle').map(u => [u.name, u.tier, u.kind === 'toggle' ? u.consumes : []])).toEqual([['Scribed Sigils', 2, ['ink']], ['Brewed Reagents', 3, ['potion']], ['Spellbooks', 4, ['tomes']]]); // D-1136: DEFAULT.toggles
  });
  it('the Mine has Blasting (bombs, T3) in place of Iron Tools; Discipline tier 3 has Acid burns (acid) in place of Practice weapons', () => {
    const mine = BUILDINGS.Mine!.upgrades.filter(u => u.kind === 'toggle').map(u => u.name);
    expect(mine).toEqual(['Grog Rations', 'Blasting', 'Hoists']); // D-1136: DEFAULT.toggles
    expect(BUILDINGS.Mine!.upgrades.find(u => u.name === 'Blasting')).toMatchObject({ tier: 3, consumes: ['bombs'] });
    const d3 = LEDGER.dreads.Discipline!.filter(i => i.tier === 3).map(i => i.label);
    expect(d3).toContain('Acid burns');
    expect(d3).not.toContain('Practice weapons');
  });
});

describe('D-1009: charms, the Shrine at tier 3, Talismans, Salt Lick', () => {
  const toggles = (b: string): [string, number, string[]][] => BUILDINGS[b]!.upgrades.flatMap(u => (u.kind === 'toggle' ? [[u.name, u.tier, u.consumes] as [string, number, string[]]] : []));
  it('charms are a tier-2 Shrine yield from wood + herbs; honey the Shrine\'s T1 base good from flowers; spirit essence is made from holy water + incense + mana', () => {
    // D-1136: the real game's (spirit essence from holy water + incense + mana, D-1103 point 1133); D-1103 point 1356: honey the Shrine's T1 base good, charms a T2 yield (was T1 from wood + herbs)
    expect(GOODS.charms).toMatchObject({ tier: 2, raw: false, sources: [{ building: 'Shrine', recipes: [['wood', 'herbs']] }] });
    expect(GOODS.honey).toMatchObject({ tier: 1, raw: false, sources: [{ building: 'Shrine', recipes: [['flowers']] }] });
    expect(goodValue('charms')).toBeGreaterThan(0);
    expect(GOODS['spirit essence']).toMatchObject({ tier: 4, sources: [{ building: 'Shrine', recipes: [['holy water', 'incense', 'mana']] }] });
  });
  it('the Shrine opens at tier 1 with honey; charms a tier-2 yield, spirit essence a tier-4 one; its toggles Vestments (basic clothes), Altar Fire (sweet resin; was Incense, D-1103 point 3143), Holy Unguents (D-1103 point 1125: no toggle draws its own good)', () => {
    const shrine = BUILDINGS.Shrine!;
    // D-1136: the Shrine opens at T1 (D-1103 point 548), its goods and toggles the page's; D-1103 point 1356: honey its base good, charms a T2 yield, the T2 toggle Vestments (D-1103 point 1620)
    expect(buildTier('Shrine')).toBe(1);
    expect(shrine.base.goods).toEqual(['honey']);
    expect(shrine.upgrades.filter(u => u.kind === 'yield').map(u => [u.name, u.tier])).toEqual([['charms', 2], ['candles', 2], ['incense', 3], ['holy water', 3], ['spirit essence', 4]]);
    expect(toggles('Shrine')).toEqual([['Vestments', 2, ['basic clothes']], ['Altar Fire', 3, ['sweet resin']], ['Holy Unguents', 4, ['lotions']]]);
    expect(treeOf('Shrine').filter(n => n.kind === 'toggle').map(n => [n.label, n.tier])).toEqual([['Vestments', 2], ['Altar Fire', 3], ['Holy Unguents', 4]]);
  });
  it.skip('the Museum\'s tier-3 toggle is Talismans (charms); the Pasture\'s Salt Lick is tier 3', () => {
    expect(toggles('Museum')).toEqual([['Draping', 2, ['linen']], ['Talismans', 3, ['charms']], ['Vitrines', 4, ['glassware']]]);
    expect(toggles('Pasture').find(x => x[0] === 'Salt Lick')).toEqual(['Salt Lick', 3, ['salt']]);
  });
  it('charms go to the Port\'s Sailor Charms (D-1103 point 1268), the Common Room\'s Fortune Telling (D-1015), spirit essence and the three Spirit charms only (R99)', () => {
    const blessings = BATTLE_ITEMS.filter(d => d.who === 'Spirit' && d.tier === 3);
    expect(blessings.map(d => d.id)).toEqual(['withering', 'nullward', 'vigil']);
    for (const d of blessings) expect(d).toMatchObject({ who: 'Spirit', goods: ['charms'], unlock: 'Blessings' });
    expect(BATTLE_ITEMS.filter(d => d.goods.includes('charms')).map(d => d.id)).toEqual(blessings.map(d => d.id));
    expect(BATTLE_ITEMS.some(d => d.goods.includes('buckles'))).toBe(false);
    expect(BUILDING_NAMES_DATA.Arsenal!.specials!.Blessings).toContain('(charms)'); // D-1010: the Arsenal's lines are read off the items
    const rows = [...Object.values(LEDGER.needs), ...Object.values(LEDGER.dreads)].flat();
    // D-1136: the default company's (DEFAULT): no need draws charms, the Port's Sailor Charms does (D-1103 point 1268: the Museum's Talismans became Runestone Hall); holy water is made of them
    expect(rows.filter(r => r.goods.includes('charms')).map(r => r.label)).toEqual([]);
    expect(LEDGER.buildings.flatMap(b => b.upgrades.flatMap(u => (u.kind === 'toggle' && u.consumes.includes('charms') ? [`${b.name}:${u.name}`] : []))).sort()).toEqual(['Port:Sailor Charms']);
    expect(LEDGER.goods.filter(g => g.sources.some(x => x.recipes.some(r => r.includes('charms')))).map(g => g.name)).toEqual(['holy water']); // D-1103 point 1133: spirit essence is holy water + incense + mana
  });
  it('a Spirit merc packs a blessing from charms once the Arsenal\'s Blessings stand', () => {
    const { s, q } = picked();
    arsenal(s, 3, ['Blessings']);
    const m = s.roster.mercs.find(x => s.quest.plan.squad.includes(x.id))!;
    m.battle = [{ ...(m.battle[0] ?? { level: 5 }), skill: 'Spirit' } as Merc['battle'][number]];
    const vigil = BATTLE_ITEM.vigil!;
    s.stock.charms = 0;
    expect(canPack(s, q, m.id, vigil)).toMatchObject({ ok: false });
    expect(canPack(s, q, m.id, vigil).why).toContain('charms');
    s.stock.charms = 99;
    expect(canPack(s, q, m.id, vigil)).toMatchObject({ ok: true });
    expect(Object.keys(canPack(s, q, m.id, vigil).cost)).toEqual(['charms']);
  });
  it('D-1103 point 1072: one Map a quest; a second merc cannot pack one while another carries it', () => {
    const { s, q } = picked();
    arsenal(s, 2, ['Map']);
    const [a, b] = s.roster.mercs.filter(x => s.quest.plan.squad.includes(x.id));
    const map = BATTLE_ITEM.map!;
    for (const g of map.goods) s.stock[g] = 99;
    expect(canPack(s, q, a!.id, map, {}).ok).toBe(true);
    if (!b) return; // a one-merc squad: nothing to stack
    const two = canPack(s, q, b.id, map, { [a!.id]: 'map' });
    expect(two.ok).toBe(false);
    expect(two.why).toContain('one Map a quest');
    expect(canPack(s, q, a!.id, map, { [a!.id]: 'map' }).ok).toBe(true); // its own Map, re-checked
  });
});

describe('D-0978: the Arsenal', () => {
  it('D-1103 points 788, 1159: the Whetstone comes with the Arsenal, so its tree has no Whetstone node', () => {
    expect(treeOf('Arsenal').some(n => n.label === 'Whetstone')).toBe(false);
  });
  it('is staffless; its effectiveness is 1 + 10% a tier step; its unlocks cost gold and goods, never Prestige', () => {
    const s = newGame({ seed: 2 });
    expect(arsenalE(s)).toBe(1);
    arsenal(s, 3, []);
    expect(arsenalE(s)).toBeCloseTo(1.2);
    expect(LEDGER.buildings.find(b => b.name === 'Arsenal')!.jobs).toEqual([]);
    for (const n of treeOf('Arsenal').filter(x => x.kind === 'special')) expect(nodeCost('Arsenal', n, 0)).toMatchObject({ prestige: 0 });
    expect(nodeCost('Arsenal', nodeDef('Arsenal', 'special:Bombs')!, 0).gold).toBeGreaterThan(0);
  });
  it('one upgrade a T1, T2 or T4 item, one a whole T3 group; only bought upgrades unlock, and the Whetstone comes with the building', () => {
    const s = arsenal(newGame({ seed: 2 }), 3, ['Climbing rope', 'Bombs']);
    // D-1103 point 788: the Whetstone is unlocked with the Arsenal, no upgrade
    expect(unlockedItems(s).map(d => d.id)).toEqual(['rope', 'whetstone', 'bomb-physical', 'bomb-spirit', 'bomb-chaos']); // R99: Shrapnel, Spirit, Dark
    expect(unlockedItems(newGame({ seed: 2 }))).toEqual([]); // no Arsenal, no items
  });
  it('its E divides each item\'s goods (x 1/E), as the Warehouse\'s does', () => {
    const s = arsenal(newGame({ seed: 2 }), 1, ['Climbing rope']), q = { wp: 10 } as Quest, d = BATTLE_ITEM.rope!; // D-1019: an item's upkeep is its tier's share of a merc's WP on the card
    const one = itemCost(s, q, d).rope!; // D-1103 point 1583: the Climbing rope takes rope
    expect(one).toBeCloseTo(Math.ceil((P.quest.itemWp[d.tier - 1]! * 10) / goodValue('rope') * 10) / 10);
    arsenal(s, 4, []);
    expect(itemCost(s, q, d).rope!).toBeLessThan(one);
    // a T4 softener splits its share between its essence and its other good (D-1003: Coating: Melting)
    expect(Object.keys(itemCost(s, q, BATTLE_ITEM.melting!))).toEqual(['fire essence', 'acid']);
  });
});

describe('D-0993: battle items are picked on the quest screen; their upkeep comes out of the week\'s stock', () => {
  it('a medium quest lists a squad merc\'s pickable items; D-1001: an easy quest has item slots too', () => {
    let { s, q } = picked();
    arsenal(s, 1, ['Climbing rope']);
    s.stock.rope = 50;
    const n = s.roster.mercs.findIndex(m => m.id === s.quest.plan.squad[0]) + 1;
    expect(choices(s).map(c => c.id)).toContain(`it${n}k1`);
    expect(itemOptions(s, s.quest.plan.squad[0]!)[0]).toMatchObject({ id: 'rope', ok: true });
    expect(q.difficulty).toBe('medium');
    const e = s.quest.board.find(x => x.difficulty === 'easy')!;
    s = go(s, { t: 'selectQuest', quest: e.id });
    if (!s.quest.plan.squad.length) s = go(s, { t: 'squad', unit: s.roster.mercs[0]!.id, op: 'add' });
    expect(itemSlots(e)).toBe(true);
    expect(choices(s).some(c => c.cmd.t === 'packItem' && c.cmd.item === 'rope')).toBe(true);
  });
  it('an item the stock cannot cover is not listed and reads why (greyed); the pack counts the other mercs\' picks first', () => {
    let { s, q } = picked();
    arsenal(s, 1, ['Padded jack']); // a T1 item two mercs may both carry (one Climbing rope a quest, D-1103 point 1583)
    const [a, b] = s.quest.plan.squad as [string, string];
    const need = itemCost(s, q, BATTLE_ITEM.jack!).hides!;
    s.stock.hides = need * 1.5; // one pack's worth, not two
    expect(canPack(s, q, a, BATTLE_ITEM.jack!).ok).toBe(true);
    s = go(s, { t: 'packItem', unit: a, item: 'jack' });
    const o = itemOptions(s, b).find(x => x.id === 'jack')!;
    expect(o.ok).toBe(false);
    expect(o.why).toMatch(/needs .* hides, you have/);
    expect(o.short).toEqual({ hides: Math.ceil(need - need * 0.5 - 1e-9) }); // D-1103 point 1315: what it lacks, whole units, for the Market shortcut
    expect(itemOptions(s, a).find(x => x.id === 'jack')!.short).toEqual({}); // packed: nothing lacking
    expect(choices(s).some(c => c.cmd.t === 'packItem' && c.cmd.unit === b && c.cmd.item === 'jack')).toBe(false);
    expect(step(s, { t: 'packItem', unit: b, item: 'jack' }).events.some(e => e.t === 'error')).toBe(true);
  });
  it('the week the quest is sent, the pack\'s upkeep is drawn from the stock (shown in the forecast first)', () => {
    let { s, q } = picked();
    arsenal(s, 1, ['Padded jack']);
    s.stock.hides = 40; // D-1006: the Padded jack takes hides
    const a = s.quest.plan.squad[0]!;
    s = go(s, { t: 'packItem', unit: a, item: 'jack' }, { t: 'confirmPlan' });
    const cost = packCost(s, q, { [a]: 'jack' }).hides!;
    s = go(s, { t: 'endWeek' });
    expect(s.quest.run!.items).toEqual({ [a]: 'jack' });
    expect(s.quest.run!.upkeep).toEqual({ hides: cost });
    s = go(s, { t: 'goAll' });
    expect(s.base.flowLines?.some(l => l.good === 'hides' && l.who === 'Arsenal' && Math.abs(l.amount + cost) < 1e-9)).toBe(true);
  });
  it('nothing is packed by default (the designer 2026-11-20): a fresh plan, a merc added back, Auto-pick and next week\'s plan start empty', () => {
    let { s, q } = picked();
    arsenal(s, 1, ['Whetstone']);
    s.stock.stone = 99; // D-1006: the Whetstone takes stone
    expect(s.quest.plan.items ?? {}).toEqual({});
    const a = s.quest.plan.squad[0]!;
    s = go(s, { t: 'packItem', unit: a, item: 'whetstone' });
    expect(s.quest.plan.items?.[a]).toBe('whetstone');
    s = go(s, { t: 'squad', unit: a, op: 'remove' });
    expect(s.quest.plan.items?.[a]).toBeUndefined();
    s = go(s, { t: 'squad', unit: a, op: 'add' });
    expect(s.quest.plan.items?.[a]).toBeUndefined(); // no "last item" packed again
    s = go(s, { t: 'packItem', unit: a, item: 'whetstone' }, { t: 'squad', unit: a, op: 'remove' }, { t: 'fillSquad' });
    expect(s.quest.plan.squad.length).toBe(q.size);
    expect(s.quest.plan.items ?? {}).toEqual({}); // Auto-pick fills the squad, not the slots
    s = go(s, { t: 'packItem', unit: a, item: 'whetstone' }, { t: 'confirmPlan' }, { t: 'endWeek' });
    expect(s.quest.run!.items).toEqual({ [a]: 'whetstone' });
    expect(JSON.stringify(s.quest)).not.toMatch(/lastItems/); // nothing remembered for the next plan
  });
  it('the designer 2026-11-20 ("bandages always get chosen"): selectQuest + fillSquad + confirmPlan with no packItem sends nobody carrying an item', () => {
    let s = openMedium(newGame({ seed: 5 }));
    s.quest.board = makeBoard(s);
    arsenal(s, 3, [...new Set(BATTLE_ITEMS.map(d => d.unlock))]);
    for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 999;
    const q = s.quest.board.find(x => x.difficulty === 'medium')!;
    s = go(s, { t: 'selectQuest', quest: q.id }, { t: 'fillSquad' });
    expect(s.quest.plan.squad.length).toBeGreaterThan(0);
    expect(s.quest.plan.items ?? {}).toEqual({});
    expect(s.quest.plan.squad.every(id => itemOptions(s, id).every(o => !o.picked))).toBe(true);
    s = go(s, { t: 'confirmPlan' }, { t: 'endWeek' });
    expect(s.quest.run!.items ?? {}).toEqual({});
  });
  it('class items go to their class only; a merc with no combat skill carries anyone-items only', () => {
    const { s } = picked();
    arsenal(s, 3, ['Climbing rope', 'Bombs', 'Coatings', 'Blessings']);
    for (const g of ['herbs', 'bombs', 'acid', 'charms']) s.stock[g] = 999;
    for (const id of s.quest.plan.squad) {
      const m = s.roster.mercs.find(x => x.id === id)!, cls = m.battle[0]?.skill;
      for (const o of itemOptions(s, id)) expect(o.who === 'any' || o.who === cls).toBe(true);
    }
  });
});

describe('D-0983, R93: the items in the fight (T1 / T2 at +15% on the carrier since D-1103 point 321)', () => {
  const mercOf = (s: GameState): Merc => s.roster.mercs[0]!;
  it('the Whetstone adds 10% to its carrier\'s hit; the Padded jack 10% max HP', () => {
    const s = newGame({ seed: 3 }), m = mercOf(s), hp = { [m.id]: 50 };
    const bare = fightLine(s, [m], hp)[0]!;
    expect(fightLine(s, [m], hp, { [m.id]: 'whetstone' })[0]!.hit).toBe(Math.max(1, Math.round(bare.hit * (1 + P.items.whetstone))));
    expect(fightLine(s, [m], hp, { [m.id]: 'jack' })[0]!.maxHp).toBe(questMaxHp(m, 'jack'));
    expect(questMaxHp(m, 'jack')).toBe(Math.round(bare.maxHp * (1 + P.items.jack)));
    expect([P.items.whetstone, P.items.jack]).toEqual([0.15, 0.15]); // point 321
  });
  it('the Map: x 2 on every squad check\'s chance while any squad merc carries it, at most the clamp\'s top (D-1103 point 1079)', () => {
    const m = newGame({ seed: 3 }).roster.mercs[0]!, Q = P.quest;
    m.skills.Lore = { star: 2, level: 10, xp: 0 };
    const at = (lv: number): number => Math.min(Q.checkClamp[1]!, Math.max(Q.checkClamp[0]!, Q.checkAt + Q.checkSlope * (lv / 12 - 1)));
    expect(checkChance(m, 'Lore', 12)).toBeCloseTo(at(effLevel(m, 'Lore')), 9);
    expect(checkChance(m, 'Lore', 40, 'map')).toBeCloseTo(Math.min(Q.checkClamp[1]!, at(effLevel(m, 'Lore') * 12 / 40) * 2), 9);
    expect(P.items.map).toBe(1); // point 1079
    // the whole team: a merc without the Map reads it when another squad merc carries it
    expect(checkItem({ other: 'map', [m.id]: 'whetstone' }, m.id)).toEqual(['whetstone', 'map']);
    expect(checkChance(m, 'Lore', 40, checkItem({ other: 'map', [m.id]: 'whetstone' }, m.id))).toBeCloseTo(checkChance(m, 'Lore', 40, 'map'), 9);
    expect(checkItem({ [m.id]: 'whetstone' }, m.id)).toEqual(['whetstone']);
    expect(checkItem(undefined, m.id)).toEqual([]);
  });
  it('the Climbing rope (D-1103 point 1583): +25 points flat on every squad check, before the Map doubles it; one rope a quest', () => {
    const m = newGame({ seed: 3 }).roster.mercs[0]!, Q = P.quest;
    m.skills.Lore = { star: 2, level: 10, xp: 0 };
    expect(P.items.rope).toBe(0.25);
    expect(BATTLE_ITEM.rope).toMatchObject({ tier: 1, who: 'any', goods: ['rope'], unlock: 'Climbing rope', effect: 'rope' });
    const base = (ql: number): number => checkChance(m, 'Lore', ql), lv = Array.from({ length: 400 }, (_, i) => i + 1).find(l => base(l) > 0.15 && base(l) < 0.35)!;
    expect(lv).toBeDefined();
    const b = base(lv);
    expect(checkChance(m, 'Lore', lv, 'rope')).toBeCloseTo(Math.min(Q.checkClamp[1]!, b + 0.25), 9); // e.g. 30% -> 55%
    expect(checkChance(m, 'Lore', lv, ['rope', 'map'])).toBeCloseTo(Math.min(Q.checkClamp[1]!, (b + 0.25) * 2), 9); // 20% -> 90%
    // a second rope adds nothing: the check reads one (any squad merc's), and a second can't be packed
    expect(checkItem({ x: 'rope', y: 'rope', [m.id]: 'rope' }, m.id)).toEqual(['rope']);
    expect(checkChance(m, 'Lore', lv, checkItem({ other: 'rope' }, m.id))).toBeCloseTo(checkChance(m, 'Lore', lv, 'rope'), 9); // the whole team
    // at the top: (high + 25) x 2 stops at the clamp
    expect(checkChance(m, 'Lore', 1, ['rope', 'map'])).toBe(Q.checkClamp[1]);
  });
  it('Smelling salts stand the carrier up once at 10% HP, no injury; the Healing draught heals 10% once below 50%', () => {
    const big = foe('f', { hp: 5000, maxHp: 5000, hit: 60, timer: 1 });
    const salts = runFight(fight({ mercs: [plainMerc('a', { item: 'salts' })], foes: [big] }), seedRng(1));
    const up = salts.events.find(e => e.t === 'heal' && /Smelling salts/.test(e.text));
    expect(up && up.t === 'heal' && up.hp).toBe(Math.round(100 * P.items.saltsHp));
    expect(salts.mercs[0]!.spent).toBe(true);
    const spentAlready = runFight(fight({ mercs: [plainMerc('a', { item: 'salts', spent: true })], foes: [big] }), seedRng(1));
    expect(spentAlready.events.some(e => e.t === 'heal' && /Smelling salts/.test(e.text))).toBe(false);
    const dr = runFight(fight({ mercs: [plainMerc('a', { item: 'draught' })], foes: [foe('f', { hp: 5000, maxHp: 5000, hit: 20, timer: 1 })] }), seedRng(1), {});
    const sip = dr.events.find(e => e.t === 'heal' && /Healing draught/.test(e.text));
    expect(sip && sip.t === 'heal' && sip.amount).toBe(Math.round(100 * P.items.draughtHeal));
  });
  it('R99: the T3 counters on their goods (coatings, charms, ward scrolls, bombs); the old poisons, Purifying incense, Explosion, Arcana and the element bombs gone', () => {
    const t3 = BATTLE_ITEMS.filter(d => d.tier === 3);
    expect(t3.map(d => [d.who, d.goods[0], d.unlock])).toEqual([
      ...Array(3).fill(['Melee', 'acid', 'Coatings']), ...Array(3).fill(['Spirit', 'charms', 'Blessings']),
      ...Array(3).fill(['Magic', 'magic scrolls', 'Scrolls']), ...Array(3).fill(['Ranged', 'bombs', 'Bombs'])]);
    for (const id of ['paralytic', 'numbing', 'purifying', 'explosion', 'arcana', 'bomb-fire', 'bomb-frost', 'bomb-lightning']) expect(BATTLE_ITEM[id], id).toBeUndefined();
    // a bomb packed on a quest without its skin does nothing
    const r = runFight(fight({ mercs: [plainMerc('a', { cls: 'Ranged', item: 'bomb-physical' })], foes: [foe('f1'), foe('f2')], pack: { a: 'bomb-physical' } }), seedRng(2));
    expect(r.events.some(e => e.t === 'act' && e.kind === 'item')).toBe(false);
  });
});

describe('D-0982, D-0990: the nightmare\'s elite mods', () => {
  it('every nightmare deals one elite mod; no other quest does', () => {
    const s = openNightmare(newGame({ seed: 7 }));
    const b = makeBoard(s);
    expect(ELITE_MODS).toContain(b.find(q => q.difficulty === 'nightmare')!.elite);
    expect(b.filter(q => q.difficulty !== 'nightmare').every(q => !q.elite)).toBe(true);
  });
  it('Ironclad cuts the damage foes take, Undying foes rise again, Frenzied and Herculean hit harder; its T4 item (any squad carrier) mitigates it', () => {
    const one = (o: Partial<FightInput>) => runFight(fight({ foes: [foe('f', { hp: 400, maxHp: 400, hit: 1 })], ...o }), seedRng(5));
    const plain = one({});
    expect(one({ elite: 'Ironclad' }).seconds).toBeGreaterThan(plain.seconds);
    expect(one({ elite: 'Ironclad', soft: true }).seconds).toBeLessThan(one({ elite: 'Ironclad' }).seconds);
    expect(one({ elite: 'Undying' }).events.some(e => e.t === 'heal' && /rises again/.test(e.text))).toBe(true);
    const hits = (o: Partial<FightInput>) => runFight(fight({ mercs: [plainMerc('a', { hp: 1e7, maxHp: 1e7 })], foes: [foe('f', { hp: 3000, maxHp: 3000, hit: 2 })], ...o }), seedRng(5)).mercs[0]!.taken;
    expect(hits({ elite: 'Herculean' })).toBeGreaterThan(hits({}));
    expect(hits({ elite: 'Frenzied' })).toBeGreaterThan(hits({}));
    expect(softens({ elite: 'Undying' }, { x: 'turn-undead' })).toBe(true);
    expect(softens({ elite: 'Undying' }, { x: 'melting' })).toBe(false);
  });
});

describe('D-0991, D-0984: the board grows by the War Room\'s upgrades; easy quests ask two', () => {
  // the ladder (designer 2026-11-20): four cards from War Room tier 2, five with the Nightmare quests upgrade
  const tier2 = (s: GameState): GameState => { const b = s.base.buildings['War Room']!; b.tier = 2; b.nodes.t2 = 1; return s; };
  it('start: three easy cards', () => {
    expect(diffs(newGame({ seed: 4 }))).toEqual(['easy', 'easy', 'easy']);
  });
  it('Medium quests (tier 2, E-0383): two easy and two medium', () => {
    const s = openMedium(newGame({ seed: 4 }));
    expect(weeklyDiffs(s)).toEqual(['easy', 'easy', 'medium', 'medium']);
    expect(makeBoard(s).map(q => q.difficulty)).toEqual(['easy', 'easy', 'medium', 'medium']);
  });
  it('War Room tier 2: four cards, two easy and two medium', () => {
    const s = tier2(openMedium(newGame({ seed: 4 })));
    expect(weeklyDiffs(s)).toEqual(['easy', 'easy', 'medium', 'medium']);
    expect(makeBoard(s).map(q => q.difficulty)).toEqual(['easy', 'easy', 'medium', 'medium']);
  });
  it('Hard quests (tier 3): four cards, one easy, two medium and one hard', () => {
    const s = openHard(newGame({ seed: 4 }));
    expect(makeBoard(s).map(q => q.difficulty)).toEqual(['easy', 'medium', 'medium', 'hard']);
  });
  it('Nightmare quests (tier 4): five cards, one easy, one medium, two hard and the standing nightmare', () => {
    const s = openNightmare(newGame({ seed: 4 }));
    expect(weeklyDiffs(s)).toEqual(['easy', 'medium', 'hard', 'hard']);
    const board = makeBoard(s);
    expect(board.map(q => q.difficulty)).toEqual(['easy', 'medium', 'hard', 'hard', 'nightmare']);
    expect(board.filter(q => q.stands != null).map(q => q.difficulty)).toEqual(['nightmare']); // only the nightmare stands
  });
  it('an easy card asks the easy squad (two), the others always three (D-1105)', () => {
    const s = openNightmare(newGame({ seed: 4 }));
    expect(makeBoard(s).map(q => q.size)).toEqual([cardSize('easy', s), 3, 3, 3, 3]);
    expect(cardSize('easy', s)).toBeLessThanOrEqual(2);
  });
});

describe('D-1097, D-1098: consumable values by level and the rarity scale', () => {
  it('a consumable\'s gold value is the easy quest\'s whole reward at its level; Skill XP x its form\'s scale; a half star at the rounded mean level', () => {
    const xp = (star: number) => ({ kind: 'skillXp' as const, form: 'specific' as const, star, skill: 'Nature' as const });
    const k = P.loot.skillXpScale.specific!, er = (L: number) => P.loot.easyReward[L - 1]!; // D-1100 point 29: the form's derived scale (4★ = a nightmare's mean loot part at Lv 19)
    expect([1, 2, 3, 4, 5].map(x => itemGold(xp(x)))).toEqual([1, 6, 11, 16, 21].map((L, i) => Math.round(er(L) * k * (i === 0 ? P.loot.skillXpOneStar : 1)))); // the 1★ half (D-1100 point 25)
    expect([1, 2, 3, 4, 5].map(x => itemGold(xp(x)))).toEqual([37, 557, 1298, 2635, 5549]); // D-1103 points 1348-1355 (the paper re-derived, applied): was 37 / 564 / 1314 / 2729 / 5619; D-1179 (the paper re-derived: the toggles took the building relic's half): was 35 / 534 / 1244 / 2585 / 5322; D-1169 (the multipliers x1.22): was 29 / 437 / 1019 / 2119 / 4362; D-1139 (the goods paper pass applied the quest keys: the easy and nightmare cards priced at their own levels, E-0410's dropped level offset): was 38 / 480 / 1158 / 2448 / 5054; D-1105 (easy at 2 from Lv 12: the easy reward at the 4★ level fell, the scale rose): was 25 / 320 / 773 / 2448 / 5055; E-0383 (D-1100 point 29, Lv 17's lowest nightmare draw): was 45 / 565 / 1365 / 4325 / 8930
    expect(itemGold(xp(2.5))).toBe(Math.round(k * er(Math.round((6 + 11) / 2))));
    expect([1, 2.5, 5].map(star => itemGold({ kind: 'heal', star }))).toEqual([20, 145, 3939]); // D-1179 (the paper re-derived): was 20 / 140 / 3591; D-1169: the fee cap reads the multiplier (was 20 / 124 / 2627); D-1112, D-1113: a potion's value is its star's injury fee
    expect(itemGold({ kind: 'raise', form: 'specific', star: 2.5, skill: 'Nature' })).toBe(387); // D-1169 (x1.22): was 315; Lv 11 (point 25); D-1139: the easy reward at its own level (was 273)
    expect(itemGold({ kind: 'raise', form: 'generic', star: 5 })).toBe(1655); // Lv 21's easy reward (D-1169: x1.22, was 1348; D-1139: at its own level, was 1191; D-1105: easy at 2, was 1786 at 3)
    expect(itemLabel(xp(3))).toBe('Nature XP 3★ (Uncommon, 1298 gold)'); // D-1103 points 1348-1355: was 1314; D-1179: was 1244; D-1169: was 1019; D-1139: was 1158; D-1097 point 33: specific Uncommon+ (its value, D-1100 point 29)
  });
  it('a star\'s rarity: 1★ Common, 1½★ Common+, 2★ Uncommon, 3★ Rare, 4★ Epic, 4½★ Epic+, 5★ Legendary', () => {
    expect([1, 1.5, 2, 3, 4, 4.5, 5].map(starRarity)).toEqual(['Common', 'Common+', 'Uncommon', 'Rare', 'Epic', 'Epic+', 'Legendary']);
    expect(starTier(2.5)).toBe(3);
  });
});
