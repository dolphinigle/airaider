// engine/base/tree.ts: everything derived from the ported data alone (no state): each building's upgrade tree (its mini tree,
// prestige.md "Each building's own tree"), node costs (balance.md "Prestige cost", "Build and upgrade costs"), goods' values
// and unit work (D-0302), need and dread items (base.md "Morale", "Terror"). Pure; reads P and data only.

import { P } from '../params';
import { BUILDINGS, GOODS, JOBS, LEDGER, NEED_BUILDING, RESEARCH_NODES, type JobDef } from '../data';

// ------------------------------------------------------------ groups

export const HOUSING: Record<string, number[]> = { Dormitory: P.base.dormRooms, 'Captive Quarters': P.base.cells }; // D-0300
export const isHousing = (name: string): boolean => name === 'Dormitory' || name === 'Captive Quarters';
export const isProduction = (name: string): boolean => ['Gatherers', 'Workshops'].includes(BUILDINGS[name]?.category ?? '');
export const isPrestigeBuilding = (name: string): boolean => BUILDINGS[name]?.category === 'Prestige';
/** Production runs first (gatherers, then workshops), then the rest, in ledger order: never by grid position (D-0317). */
export const WORK_ORDER: string[] = [
  ...LEDGER.buildings.filter(b => b.category === 'Gatherers'), ...LEDGER.buildings.filter(b => b.category === 'Workshops'),
  ...LEDGER.buildings.filter(b => b.category !== 'Gatherers' && b.category !== 'Workshops'),
].map(b => b.name);

/** The need (or dread) a core building serves (D-0300). */
export const NEED_OF: Record<string, string> = Object.fromEntries(Object.entries(NEED_BUILDING).map(([n, b]) => [b, n]));
export const isDread = (need: string): boolean => need === 'Keep' || need === 'Discipline';

// ------------------------------------------------------------ goods: value and unit work (D-0302)

/** The first-listed recipe at a good's first source; [] for a good gathered from nothing. */
const firstRecipe = (good: string): string[] => GOODS[good]?.sources[0]?.recipes[0] ?? [];

/** E-0363 (D-0915): a good's tier frame (P.base.goodValueWp), its value. */
const frameOf = (good: string): number => P.base.goodValueWp[(GOODS[good]?.tier ?? 1) - 1]!;

/**
 * A unit's own work in WP (D-0302: "a unit costs its own work in WP"), what a tile running `recipe` pays a unit. D-0894: the good's
 * tier frame (P.base.goodValueWp) less THAT recipe's inputs (at their frames), at least P.base.minUnitWork; a source gathered
 * from nothing (`[]`) pays the whole frame. `recipe` absent: the good's first recipe at its first source (a reading with no tile).
 */
export function unitWork(good: string, recipe: string[] = firstRecipe(good)): number {
  if (!GOODS[good]) return 1;
  return Math.max(P.base.minUnitWork, frameOf(good) - recipe.reduce((a, x) => a + frameOf(x), 0));
}

/**
 * E-0363 (D-0915): the units of EACH input a unit of `good` draws on `recipe`: 1 while the inputs and the own work fit the tier frame,
 * less where they would pass it, so every recipe costs exactly its good's frame (inputs x share + own work). E-0362's paper table had
 * 46 of 75 goods' values over their frames (bread 6.5 at a tier-3 frame of 4, sweets 25.5 at 8) and seven recipes dearer than their
 * good (the meal from meat 7.5 for a 5.5 meal): with the share no recipe loses work and the frame is every good's value again.
 */
export function inputShare(good: string, recipe: string[] = firstRecipe(good)): number {
  const inputs = recipe.reduce((a, x) => a + frameOf(x), 0);
  return inputs > 0 ? Math.min(1, (frameOf(good) - unitWork(good, recipe)) / inputs) : 1;
}

/**
 * D-0302, D-0800, E-0363 (D-0915), D-0930: a good's value in WP is its tier frame (P.base.goodValueWp 1 / 2 / 4 / 8) x (1 +
 * P.base.chainPremium) a processing step in its longest chain (chainDepth). Every recipe makes it for its frame at frame prices (its
 * inputs at inputShare plus its own work), so a step adds its premium of value and no recipe costs more than its good. Every price
 * in WP or gold reads it.
 */
export function goodValue(good: string): number {
  return frameOf(good) * (1 + P.base.chainPremium) ** chainDepth(good);
}
/** D-1025: a good's Market price a unit in gold: its value × its tier's P.quest.goodsMarkup (2 / 3 / 4 / 5×), at the peg. Every goods
 *  price that reads the stall uses it (the stall, the research card's Market price, a short cost's seed). */
export const stallGold = (good: string): number => (P.quest.goodsMarkup[(GOODS[good]?.tier ?? 1) - 1] ?? P.quest.goodsMarkup[0]!) * goodValue(good) * P.base.wpToGold;

let DEPTH: Map<string, number> | undefined;
/**
 * D-0930 (E-0368): a good's chain depth, the processing steps in its longest way to be made: 0 for a good gathered from nothing,
 * else 1 + its deepest input (over every source's recipes; the longest, so no recipe's inputs ever carry more premium than its good,
 * D-0915). A recipe cycle counts its back edge as 0.
 */
export function chainDepth(good: string): number {
  if (!DEPTH) {
    const d = new Map<string, number>(), on = new Set<string>();
    const walk = (g: string): number => {
      if (d.has(g)) return d.get(g)!;
      if (on.has(g)) return 0;
      on.add(g);
      let x = 0;
      for (const src of GOODS[g]?.sources ?? []) for (const r of src.recipes) if (r.length) x = Math.max(x, 1 + Math.max(...r.map(walk)));
      on.delete(g); d.set(g, x);
      return x;
    };
    for (const g of Object.keys(GOODS)) walk(g);
    DEPTH = d;
  }
  return DEPTH.get(good) ?? 0;
}

/**
 * D-0791 (D-0789): the units of a good an item draws per unit of its basket share: its tier's WP budget (P.morale.itemWp) over the
 * good's value (goodValue, the same value a toggle divides by), a durable at P.base.durableRate of that. A tier-1 good worth 1 WP draws 1.
 */
export function itemDrawShare(good: string, tier: number): number {
  return ((P.morale.itemWp[tier - 1] ?? 1) / goodValue(good)) * (P.base.durableGoods.includes(good) ? P.base.durableRate : 1);
}

// ------------------------------------------------------------ need and dread items (base.md "Morale: the six needs", "Terror")

export interface NeedItem { need: string; tier: number; label: string; goods: string[]; node: string | null } // node null: comes with Build
/** Every item of a need or dread; tier-1 items come with Build, later ones are the card's toggles (or the Den special). */
export function needItems(need: string): NeedItem[] {
  const rows = (isDread(need) ? LEDGER.dreads[need] : LEDGER.needs[need]) ?? [];
  const card = BUILDINGS[NEED_BUILDING[need as keyof typeof NEED_BUILDING]]!;
  return rows.map(r => {
    const u = card.upgrades.find(x => x.name === r.label && x.tier === r.tier);
    return { need, tier: r.tier, label: r.label, goods: r.goods, node: r.tier === 1 || !u ? null : `${u.kind}:${u.name}` };
  });
}

// ------------------------------------------------------------ building trees (prestige.md, base.md "The building card")

export interface NodeDef {
  id: string;
  label: string;
  kind: 'tier' | 'slot' | 'room' | 'yield' | 'toggle' | 'special' | 'relic';
  tier: number;            // the building tier it opens at (D-0303)
  parent: string;          // 'b' (Build) or a tier node (D-0307: tier nodes chain t2 → t3 → t4)
  max: number | null;      // copies allowed (1 plain; null unlimited, D-0300)
  job?: number;            // slot: index into JOBS[building]
  copyTiers?: number[];    // slot/room: the tier copy k (0-based) opens at; past the list, the last entry
  good?: string;           // yield
  consumes?: string[];     // toggle (alternatives; every ledger toggle but the Barber lists one)
  item?: string;           // a need or dread item: the need it serves
}

const slug = (kind: string, name: string): string => `${kind}:${name}`;

/** A later first-slot tier in a card makes that slot a purchased upgrade too. */
export const baseSlots = (building: string, job: number): number => /slot 1 at T[2-4]/.test(JOBS[building]?.[job]?.note ?? '') ? 0 : 1;

/** Capped slot tiers: the card's note ("slot 2 at T3"), a "<Job> slot N" special, else T1, T2, T3 … in order (base.md Open details). */
function slotTiers(building: string, j: JobDef, max: number): number[] {
  const at: Record<number, number> = {};
  for (const m of j.note.matchAll(/slot (\d+) at T(\d)/g)) at[Number(m[1])] = Number(m[2]);
  for (const u of BUILDINGS[building]!.upgrades) {
    const m = u.kind === 'special' && u.name.match(/^(\w+) slot (\d+)$/);
    if (m && m[1] === j.name) at[Number(m[2])] = u.tier;
  }
  const out: number[] = [];
  for (let n = 1 + baseSlots(building, JOBS[building]!.indexOf(j)), next = 1; n <= max; n++) { const t = at[n] ?? next; out.push(t); next = Math.min(4, t + 1); }
  return out;
}

/**
 * A building's mini tree (D-0303, D-0307), from its ledger card. Order: parents before children.
 * - housing: tier steps (no effectiveness), the repeatable room/cell, the room-/cell-relic node (D-0300, D-0318);
 * - others: tier steps t2–t4 (each opens its tier's upgrades and adds a tier step's effectiveness), one repeatable slot node per Job,
 *   then each card yield/toggle/special at its tier, the supplies nodes (D-1023) and the tier-1 step (STEP1_NODE). D-0491: no Effectiveness node (its choice-id place is retired, actions.ts
 *   buyId); the gold-only repeatable branch lives outside the tree (boosts on production buildings, gold levels elsewhere).
 */
const TREES = new Map<string, NodeDef[]>();
/** The tree, built once per building (data only; callers treat it as read-only). */
export function treeOf(name: string): NodeDef[] {
  let t = TREES.get(name);
  if (!t) { t = buildTree(name); TREES.set(name, t); }
  return t;
}
function buildTree(name: string): NodeDef[] {
  const def = BUILDINGS[name];
  if (!def) return [];
  const out: NodeDef[] = [];
  const tierParent = (t: number): string => (t <= 1 ? 'b' : `t${t}`);
  if (isHousing(name)) {
    const caps = HOUSING[name]!, start = caps[0]!;
    for (let t = 2; t <= 4; t++) out.push({ id: `t${t}`, label: `Tier ${t}`, kind: 'tier', tier: t, parent: tierParent(t - 1), max: 1 });
    const copyTiers: number[] = [];
    for (let n = start + 1; n <= caps[4]!; n++) copyTiers.push(caps.findIndex((c, i) => i >= 1 && c >= n));
    // D-0809 point 3: no hard cap; past the top tier's cap (copyTiers' length) each further copy is dearer by P.base.extraRoomGrowth (nodeCost)
    out.push({ id: 'room', label: name === 'Dormitory' ? 'Room' : 'Cell', kind: 'room', tier: copyTiers[0] ?? 1, parent: 'b', max: null, copyTiers });
    const relic = def.upgrades.find(u => /relic/i.test(u.name));
    out.push({ id: 'relic', label: relic?.name ?? 'Relic slots', kind: 'relic', tier: relic?.tier ?? 2, parent: tierParent(relic?.tier ?? 2), max: 1 });
    return out;
  }
  for (let t = 2; t <= 4; t++) out.push({ id: `t${t}`, label: `Tier ${t}`, kind: 'tier', tier: t, parent: tierParent(t - 1), max: 1 });
  // D-1016: a Morale building's worker place is a named upgrade at its place tier (D-0799: unlock by clicking), priced as that tier's other nodes
  if (hasPlaceNode(name)) { const t = P.base.placeTier[name]!; out.push({ id: PLACE_NODE, label: placeName(name), kind: 'special', tier: t, parent: tierParent(t), max: 1 }); }
  (JOBS[name] ?? []).forEach((j, k) => {
    const initial = baseSlots(name, k);
    if (j.max === initial) return;
    // D-0760: a Morale building's bought worker places open no earlier than its first place
    const copyTiers = (j.max == null ? [1] : slotTiers(name, j, j.max)).map(t => (j.kind === 'worker' ? Math.max(t, P.base.placeTier[name] ?? 1) : t));
    out.push({ id: `slot${k}`, label: `${j.name} slot`, kind: 'slot', tier: copyTiers[0] ?? 1, parent: tierParent(copyTiers[0] ?? 1), max: j.max == null ? null : j.max - initial, job: k, copyTiers });
  });
  const need = NEED_OF[name];
  for (const u of def.upgrades) {
    if (u.kind === 'special' && /^\w+ slot \d+$/.test(u.name)) continue; // a Job slot, above
    const n: NodeDef = { id: slug(u.kind, u.name), label: u.name, kind: u.kind, tier: u.tier, parent: tierParent(u.tier), max: 1 };
    if (u.kind === 'yield') n.good = u.good;
    if (u.kind === 'toggle') n.consumes = u.consumes;
    if (need && needItems(need).some(i => i.node === n.id)) n.item = need;
    out.push(n);
  }
  // D-0929, D-0931: a need's (dread's) tier-N portions, clicked to unlock: its goods' spending levels go up to tier N (the Needs screen's bars)
  if (need && needItems(need).some(i => i.goods.length)) for (let t = 2; t <= 4; t++) out.push({ id: LIFT_NODE(t), label: PORTIONS_NAME(t), kind: 'special', tier: t, parent: tierParent(t), max: 1 });
  // D-0790: the decay research, one repeatable node at the building's last tier
  if (name === P.base.decaySlow.building) out.push({ id: DECAY_NODE, label: P.base.decaySlow.label, kind: 'special', tier: 4, parent: 't4', max: P.base.decaySlow.levels, copyTiers: [4] });
  // D-1023: the supplies upgrade of tier 3 / 4 lets the building's switched-on goods be raised to that tier's step (their -/+ bars)
  for (let t = 3; t <= 4; t++) if (out.some(n => n.kind === 'toggle' && !n.item && n.tier < t)) out.push({ id: TOGGLE_LIFT(t), label: SUPPLIES_NAME(t), kind: 'special', tier: t, parent: tierParent(t), max: 1 });
  // the tier-1 step (balance-numbers.md "The target split over the sources": a step a tier, T1 to T4): a named tier-1 upgrade, last so the other nodes keep their places
  if (hasStep1(name)) out.push({ id: STEP1_NODE, label: 'Fittings', kind: 'special', tier: 1, parent: 'b', max: 1 });
  return out;
}
/** The tier-1 step: an upgrade that adds a tier step's Effectiveness (P.base.tierStepMod) without raising the tier. Every building whose
 *  Effectiveness is the building mods' (rules.ts buildingModParts): not housing (none), nor the Warehouse, the Arsenal or the Forge,
 *  which keep their own (P.inventory.tierStep, P.items.tierStep, P.forge.tierStepMod). */
export const STEP1_NODE = 'special:step1';
export const hasStep1 = (name: string): boolean => !isHousing(name) && name !== FORGE && name !== P.inventory.building && name !== P.items.building;
/** D-1023: the node that lets a building's switched-on goods be raised to tier t's step (3 or 4). */
export const TOGGLE_LIFT = (t: number): string => `special:supplies${t}`;
/** The supplies node's name in both UIs: Fine / Lavish supplies for tier 3 / 4 (as the Needs' servings). */
export const SUPPLIES_NAME = (t: number): string => `${t >= 4 ? 'Lavish' : 'Fine'} supplies`;
/** D-0929, D-0931: the node that lets a need's goods be raised to tier t (2-4). */
export const LIFT_NODE = (t: number): string => `special:portions${t}`;
/** The portions node's name in both UIs (the wording rules name steps, never "Tier"): Second / Fine / Lavish servings for tier 2 / 3 / 4. */
export const PORTIONS_NAME = (t: number): string => `${['Second', 'Fine', 'Lavish'][t - 2] ?? 'Lavish'} servings`;
/** D-0790: the decay research node's id (in P.base.decaySlow.building's tree). */
export const DECAY_NODE = 'special:decay';
export const nodeDef = (building: string, id: string): NodeDef | undefined => treeOf(building).find(n => n.id === id);

/** D-0809 point 3: how far copy `copies` (0-based) of a room or cell node stands past the top tier's cap (0 within it; 1 the first past it). */
export const roomsPastCap = (n: NodeDef, copies: number): number => (n.kind === 'room' ? Math.max(0, copies - (n.copyTiers?.length ?? 0) + 1) : 0);

/** The tier a copy (0-based) of a repeatable node opens at. */
export const copyTier = (n: NodeDef, copy: number): number => (n.copyTiers ? n.copyTiers[Math.min(copy, n.copyTiers.length - 1)] ?? n.tier : n.tier);

// ------------------------------------------------------------ costs (balance.md §3)

export interface Cost { prestige: number; gold: number; wp: number; materials: string[]; seed: { good: string; units: number } | null; tier: number }

/** balance.md: a building's Build node tier is its intro tier: its starting good's tier, or the stated exceptions; else 1. */
export function buildTier(name: string): number {
  const o = P.base.buildTier[name];
  if (o) return o;
  const def = BUILDINGS[name];
  const g = isProduction(name) ? def?.base.goods[0] : undefined;
  return g ? GOODS[g]?.tier ?? 1 : 1;
}

const priced = (row: [number, number], tier: number, mult = 1, prestige = 0): Cost => ({
  prestige, gold: Math.round(row[1] * mult), wp: row[0] * mult, materials: P.base.costMaterials[tier - 1]!, seed: null, tier,
});

/** D-0301, D-0307: Build costs goods and gold, no Prestige. */
export function buildCost(name: string): Cost {
  const t = buildTier(name);
  return priced(P.base.cost.build![t - 1]!, t);
}

/** D-0307: every node past Build costs Prestige plus goods and gold; a repeatable node's next copy only (balance.md). */
export function nodeCost(building: string, n: NodeDef, copies: number): Cost {
  const pr = P.prestige, c = P.base.cost;
  switch (n.kind) {
    case 'tier': return priced(c.tierStep![n.tier - 1]!, n.tier, 1, pr.tierStep[n.tier - 1]!);
    case 'slot': case 'room': {
      const t = Math.max(copyTier(n, copies), buildTier(building));
      // D-0549: a slot copy's price compounds (× slotCopyGrowth a copy); a room or cell copy keeps balance.md's linear +roomCopyStep
      // D-0809 point 3: a room or cell past the top tier's cap: the rising price x extraRoomGrowth per room past it
      const mult = n.kind === 'slot' ? Math.pow(P.base.slotCopyGrowth, copies) : (1 + P.base.roomCopyStep * copies) * Math.pow(P.base.extraRoomGrowth, roomsPastCap(n, copies));
      // D-0455: a slot of an unlimited Job (max null) is an unlimited upgrade: goods and gold, no Prestige ("prestige is ultimately LIMITED")
      // E-0357 (D-0854: the manpower limit is the gate, not the rooms): a room or cell holds P.prestige.roomPrestige (rungs already raise the limit)
      return priced(c.slot![t - 1]!, t, mult, n.kind === 'room' ? pr.roomPrestige : n.max == null ? 0 : pr.slotBase + copies);
    }
    default: {
      // D-0790: the decay research: each level the tier-4 other node's price × growth^level, its Prestige + level
      if (n.id === DECAY_NODE) return priced(c.other![n.tier - 1]!, n.tier, Math.pow(P.base.decaySlow.growth, copies), pr.otherNode[n.tier - 1]! + copies);
      // E-0368 (D-0929, D-0931): the servings nodes cost goods and gold, no Prestige (their price is the balancer's): held Prestige on 24 such
      // nodes dimmed a seed's other upgrades into a Prestige stall (the confirm's seed 1: 21 rungs at week 120, Prestige the wall 71% of weeks)
      // D-0978: the Arsenal's item unlocks cost gold and goods only, never Prestige ("no prestige cost, just gold and goods")
      const cost = priced(c.other![n.tier - 1]!, n.tier, 1, /^special:portions\d$/.test(n.id) || building === P.items.building ? 0 : pr.otherNode[n.tier - 1]!);
      // D-0305, D-0308: a raw gatherable's yield upgrade costs some of that good (a seed); recipes and starting goods do not.
      // D-0644: nor a tier-1 good (P.base.seedFromTier): the opening's first source of a basic good never costs that good
      const src = n.good ? GOODS[n.good]?.sources.find(x => x.building === building) : undefined;
      if (src && src.gathered && src.recipes.length === 0 && (GOODS[n.good!]?.tier ?? 1) >= P.base.seedFromTier) cost.seed = { good: n.good!, units: P.base.seedUnits };
      return cost;
    }
  }
}

// ------------------------------------------------------------ production gold levels (the code's "boosts"; D-0453, D-1018; base.md "Gold levels")

const BOOST_GOODS = new Map<string, string[]>();
/**
 * D-0453: every good a production building can make (its starting goods, then its yields in tree order), each with its own endless
 * gold level there (D-1018). Data only, built once (callers treat it as read-only); a level is offered only while the good is unlocked
 * (week.ts unlockedGoods). The place in this list is the level's choice id number (bo<building>g<n>).
 */
export function boostGoods(name: string): string[] {
  let g = BOOST_GOODS.get(name);
  if (!g) {
    g = isProduction(name) ? [...new Set([...(BUILDINGS[name]?.base.goods ?? []), ...treeOf(name).filter(n => n.kind === 'yield').map(n => n.good!)])] : [];
    BOOST_GOODS.set(name, g);
  }
  return g;
}
/** D-0549, D-1018, D-1023: a good's gold-level Effectiveness at a building after `copies` levels: pct a level (never dimmed: gold only). */
export const boostPct = (copies: number): number => P.base.goldBranch.pct * Math.max(0, copies);
/** D-0549, D-1018: the next gold level's cost on a production good: goldLevelCost's gold, no Prestige; never goods; no cap. */
export const boostCost = (good: string, copies: number): Cost => ({ ...goldLevelCost(copies, false), tier: GOODS[good]?.tier ?? 1 });

// ------------------------------------------------------------ gold levels elsewhere (D-0491, D-1018)

/** D-0491, D-1018: a building with one gold level for the whole building: neither production (its gold levels are per good) nor housing (no effectiveness). */
export const hasGoldBranch = (name: string): boolean => !!BUILDINGS[name] && !isProduction(name) && !isHousing(name) && name !== P.inventory.building && name !== P.items.building; // D-0968: the Warehouse has no output for a gold level to raise; D-0978: nor the Arsenal
/** D-0491, D-1018: the next gold level's cost (one system): gold (P.base.goldBranch's first price, one tier-4 purchase, each next
 *  ×growth) and, on a non-production building (`prestige`), Prestige held too (its first, each next +prestigeStep: linear); never goods. */
export function goldLevelCost(levels: number, prestige = true): Cost {
  const g = P.base.goldBranch;
  return { prestige: prestige ? g.prestige + g.prestigeStep * Math.max(0, levels) : 0, gold: Math.round(g.baseGold * Math.pow(g.growth, Math.max(0, levels))), wp: 0, materials: [], seed: null, tier: g.fromTier };
}
/** The cap on a building's gold levels at its tier: a Prestige building P.base.goldBranch.prestigeCap a named step it stands at
 *  (Build the first; the brief's settled lean, so endless gold never buys endless Prestige, D-0453); null: no cap. */
export const goldLevelCap = (name: string, tier: number): number | null => (isPrestigeBuilding(name) ? P.base.goldBranch.prestigeCap * Math.max(1, tier) : null);

// ------------------------------------------------------------ research (prestige.md "The research tree")

/** The one relic-slot upgrade: a Research node in the Production tab, open once any building reaches tier 2 (base.md Open details). */
export const RELIC_NODE = 'Relic slots';
/** D-0802, D-0803: the Forge, the relic forge's own building (one Forger, one Material place; roster's forgeOpen is "it stands"). */
export const FORGE = 'Forge';
/** D-0803: the Forge's named upgrades (one a tier, no goods drawn): each adds P.forge.upgradeMod to its mods for good. */
export const isForgeUpgrade = (building: string, n: Pick<NodeDef, 'kind'>): boolean => building === FORGE && n.kind === 'special';
/** D-0799: the Infirmary's tier-1 upgrade that opens its Patient beds (rules' activeSlots; none before it). */
export const BEDS_NODE = 'special:Patient beds';
/** D-0857 (D-0799: a named upgrade the player clicks): the Captives' Yard's tier-1 Interrogation Room, which opens its Warden place (rules' activeSlots; none before it). */
export const WARD_NODE = 'special:Interrogation Room';
/** D-1016 (amends D-0760, D-0771): a Morale building's named upgrade at its place tier (P.base.placeTier) that opens its worker place
 *  (rules' activeSlots; none before it; a bought copy of the place only after it). The Market's Trader place still opens with its tier step (D-0780). */
export const PLACE_NODE = 'special:place';
export const hasPlaceNode = (name: string): boolean => !!NEED_OF[name] && !isDread(NEED_OF[name]!) && (P.base.placeTier[name] ?? 1) > 1;
/** The place upgrade's name: the worker Job's "Server place", "Doctor place". */
export const placeName = (name: string): string => `${JOBS[name]?.find(j => j.kind === 'worker')?.name ?? 'Worker'} place`;
/** D-1016, D-0780: the building's worker place is shut: a Morale building before its place upgrade is bought, the Market below its Trader tier. */
export const placeShut = (b: { name: string; tier: number; nodes: Record<string, number> }): boolean =>
  hasPlaceNode(b.name) ? !b.nodes[PLACE_NODE] : b.tier < (P.base.placeTier[b.name] ?? 1);
/** D-0857: the Captives' Yard (its pens, its Keep, and the Warden's pair once the Interrogation Room is bought). */
export const YARD_NAME = "Captives' Yard";
/** D-0549: the one Auto tiles research: a paid (gold only) Research node, open once any production building reaches tier 2. */
export const AUTO_NODE = 'Auto tiles';
export const autoNodeCost = (): Cost => ({ prestige: 0, gold: P.base.tile.autoGold, wp: 0, materials: [], seed: null, tier: 2 });
export const relicNodeCost = (): Cost => priced(P.base.cost.other![1]!, 2, 1, P.prestige.relicSlotNode);

export const researchDepth = (id: string): number => {
  let d = 0, n = RESEARCH_NODES[id];
  while (n && n.parents.length) { d++; n = RESEARCH_NODES[n.parents[0]!]; }
  return d;
};
