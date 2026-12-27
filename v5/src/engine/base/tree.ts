// engine/base/tree.ts: everything derived from the ported data alone (no state): each building's upgrade tree (its mini tree,
// prestige.md "Each building's own tree"), node costs (balance.md "Prestige cost", "Build and upgrade costs"), goods' values
// and unit work (D-0302), need and dread items (base.md "Morale", "Terror"). Pure; reads P and data only.

import { P, terrorScale } from '../params';
import { ARSENAL_FREE, BUILDINGS, DREADS, GOODS, JOBS, LEDGER, NEED_BUILDING, RESEARCH_NODES, costMaterials, halfTier, tierHalf, type JobDef } from '../data';
import balanceJson from '../data/balance.json';
import { BUILDING_GLYPH } from '../data/icons';
import { EMBASSY, FAVOUR_KEYS, T5_NODE, isFavourKey } from '../factions/keys';

// ------------------------------------------------------------ groups

/** D-1063: the Prison (was the Prison) houses the thralls' cells and the captives' pens. */
export const PRISON = 'Prison';
/** D-1200: the beds (Dormitory) or cells (Prison) housing holds at a tier: P.base.housing's band of slots a tier step, `beds` a slot (T1 12, T4 48). */
export const housingCapAt = (tier: number): number => P.base.housing.beds * P.base.housing.band * Math.min(4, Math.max(1, tier));
/** D-1200: a housing slot in words: "beds" / "cells". */
export const bedWord = (name: string): string => (name === 'Dormitory' ? 'beds' : 'cells');
export const isHousing = (name: string): boolean => name === 'Dormitory' || name === PRISON;
/** D-1136 (D-1103 point 531): the Dormitory is housing AND Quarters' need building, with a need building's Effectiveness, tiers and
 *  Job; the Prison stays housing only (D-0300: no Effectiveness, no gold level). */
export const hasEff = (name: string): boolean => (!isHousing(name) || name === 'Dormitory') && name !== MARKET && name !== GATE; // point 1294: the Market's tier steps open goods tiers, no Effectiveness
// D-1122: the Embassy is a production building too (D-1103 point 351: its tiles make favour, a good), listed last in the ledger
export const isProduction = (name: string): boolean => ['Gatherers', 'Workshops'].includes(BUILDINGS[name]?.category ?? '') || name === EMBASSY;
export const isPrestigeBuilding = (name: string): boolean => BUILDINGS[name]?.category === 'Prestige';
/** D-1103 point 1826 (the designer: "a worker-less prestige building: each upgrade gives a fixed amount of prestige, nothing else"): the
 *  Gate stands from the start in the ground floor's middle and never moves; its tier's Prestige is P.prestige.gate. No Job, Effectiveness,
 *  gold level or T5 upgrade. It is no "first Prestige building" (actions.ts libraryOpen): the rest still wait for a staffed one. */
export const GATE = 'Gate';
/** D-1103 point 1635 (the designer, 2026-12-17: "only production should cost prestige."): an upgrade costs Prestige only at a gatherer or a
 *  workshop (never a build: point 2793): every other building (the Embassy and the Market too) is built, upgraded and gold-levelled for gold and goods alone. It
 *  replaces points 1267, 1289, 1447, 1482 and 1634's lists of free buildings. */
export const costsPrestige = (name: string): boolean => ['Gatherers', 'Workshops'].includes(BUILDINGS[name]?.category ?? '');
/** Production runs first (gatherers, then workshops), then the rest, in ledger order: never by grid position (D-0317). */
export const WORK_ORDER: string[] = [
  ...LEDGER.buildings.filter(b => b.category === 'Gatherers'), ...LEDGER.buildings.filter(b => b.category === 'Workshops'),
  ...LEDGER.buildings.filter(b => b.category !== 'Gatherers' && b.category !== 'Workshops'),
].map(b => b.name);

/** The need (or dread) a core building serves (D-0300). */
export const NEED_OF: Record<string, string> = Object.fromEntries(Object.entries(NEED_BUILDING).map(([n, b]) => [b, n]));
export const isDread = (need: string): boolean => (DREADS as readonly string[]).includes(need);

// ------------------------------------------------------------ goods: value and unit work (D-0302)

/** The first-listed recipe at a good's first source; [] for a good gathered from nothing. */
const firstRecipe = (good: string): string[] => GOODS[good]?.sources[0]?.recipes[0] ?? [];

/** A good's recipes at a building (alternatives, each a list of input goods; [] for a good gathered from nothing). */
export const recipesAt = (building: string, good: string): string[][] => GOODS[good]?.sources.find(x => x.building === building)?.recipes ?? [];
/** D-1103 point 318 (the designer: "for recipe unlocks in research needs to say its material"): a good a buy opens and the
 *  materials it is made from at that building, as both UIs show it beside the buy. */
export interface RecipeView { good: string; from: string[][] }
/** The recipes of the goods a buy opens at `building`; a good gathered from nothing is left out (it shows nothing extra). */
export const recipeViews = (building: string, goods: readonly string[]): RecipeView[] =>
  goods.map(good => ({ good, from: recipesAt(building, good) })).filter(r => r.from.length > 0);
/** The goods a node opens making of: a yield's good; a research's or a build's starting goods (production buildings only). */
export const nodeRecipes = (building: string, n: Pick<NodeDef, 'kind' | 'good'> | 'build'): RecipeView[] =>
  n === 'build' ? (isProduction(building) ? recipeViews(building, BUILDINGS[building]?.base.goods ?? []) : []) : n.kind === 'yield' && n.good ? recipeViews(building, [n.good]) : [];
/** The materials in words, both UIs: "from flour + water", alternatives "or" ("from vegetables or grain"); with `named` (or several
 *  goods) each good first ("woodenware from wood", "linen from flax; rope from flax"); '' for none. */
export function recipeText(rs: readonly RecipeView[], named = false): string {
  const from = (r: RecipeView): string => `from ${r.from.map(x => x.join(' + ')).join(' or ')}`;
  return rs.length === 1 && !named ? from(rs[0]!) : rs.map(r => `${r.good} ${from(r)}`).join('; ');
}

// data/balance.json (generated by tools/balance-apply.mjs; docs/design/balance-numbers.md "goods"): every good's value a unit and, for
// each of its recipes, the work a unit takes and the units of each input a unit draws. A gathered unit is its work; a made unit is
// (its dearest recipe's inputs + work) x 1.05, and every recipe of a good makes the same value, a cheaper one with more work.
interface GoodBalance { value: number; size?: number; sources: { building: string; recipe: string[]; inputs: Record<string, number>; work: number }[] }
const PAPER = balanceJson as unknown as { productionBonus: number; goods: Record<string, GoodBalance> };
// D-1139 (the goods paper pass): data/balance.json covers every good the ledger holds, so the engine reads it alone (D-1136's placeholder
// path, R80 in code for the goods the paper had not seen, is gone; test/goods.test.ts checks the coverage)
const BALANCE: Record<string, GoodBalance> = PAPER.goods;
const recipeRow = (good: string, recipe: string[]) => BALANCE[good]?.sources.find(x => x.recipe.length === recipe.length && x.recipe.every((g, i) => g === recipe[i]));

/** A good's value in WP a unit (data/balance.json, the paper's). Every price in WP or gold reads it. */
export function goodValue(good: string): number {
  if (isFavourKey(good)) return P.factions.favourWp; // D-1122 (D-1103 point 377): a favour point is worth 0.5 WP, so a tile makes 2 a WP
  return BALANCE[good]?.value ?? 1;
}
/** D-1025: a good's Market price a unit in gold: its value × its tier's P.quest.goodsMarkup (1.5 / 2 / 3 / 4×, D-1085), at the peg. Every goods
 *  price that reads the stall uses it (the stall, the research card's Market price). */
export const stallGold = (good: string): number => (P.quest.goodsMarkup[(GOODS[good]?.tier ?? 1) - 1] ?? P.quest.goodsMarkup[0]!) * goodValue(good) * P.base.wpToGold;
/** A unit's own work in WP on `recipe` (data/balance.json): what a tile running it pays a unit; a unit gathered from nothing is its whole value. */
export function unitWork(good: string, recipe: string[] = firstRecipe(good)): number {
  return recipeRow(good, recipe)?.work ?? goodValue(good);
}
/** The units of `input` a unit of `good` draws on `recipe` (data/balance.json: one standard unit of each input a standard unit made). */
export function inputUnits(good: string, recipe: string[], input: string): number {
  return recipeRow(good, recipe)?.inputs[input] ?? 1;
}

/** D-0927, D-0931, D-1048: an item's WP a unit-week at spending level `level` (balance-numbers.md "Morale and Terror"): one whole size
 *  a tier, never less at a higher tier: a merc's need item P.morale.levelWp[level - 1], a thrall's dread item P.morale.dreadLevelWp[level - 1]
 *  (D-1064 point 2: each thrall item one draw at its tier, as the mercs'; was the slices from its own tier up). Morale and Terror ARE
 *  that WP, shown x P.morale.pointsPerWp (itemPoints). `own` is kept for the callers (unused). */
export function itemWp(need: string, level: number, _own = level): number {
  return (isDread(need) ? P.morale.dreadLevelWp : P.morale.levelWp)[level - 1] ?? 0;
}
/** The units of a good an item draws a unit-week at a spending level: its WP (itemWp) over the good's value; a durable at P.base.durableRate of that. */
export function itemDrawShare(need: string, good: string, level: number, own = level): number {
  return (itemWp(need, level, own) / goodValue(good)) * (P.base.durableGoods.includes(good) ? P.base.durableRate : 1);
}
/** A need item's (dread item's) points a unit at a spending level: P.morale.pointsPerWp a WP it draws. */
export const itemPoints = (need: string, level: number, own = level): number => Math.round(P.morale.pointsPerWp * itemWp(need, level, own) * (isDread(need) ? terrorScale() : 1) * 100) / 100; // D-1103 point 1328: a dread item's Terror on Morale's scale
/** D-0451, D-1045: the units of its good a ration draws a unit-week (a basic need with no building serving): the tier-1 item it stands in for, no Morale. */
export const rationDraw = (good: string, need?: string): number => itemWp(need ?? '', 1) / goodValue(good); // a thrall's ration its tier-1 dread item (E-0378 audit)

// ------------------------------------------------------------ need and dread items (base.md "Morale: the six needs", "Terror")

export interface NeedItem { need: string; tier: number; label: string; goods: string[]; node: string | null } // node null: comes with Build
/** Every item of a need or dread; the T1 items with no node come with Build, the rest are the card's toggles (or the Den special). */
export function needItems(need: string): NeedItem[] {
  const rows = (isDread(need) ? LEDGER.dreads[need] : LEDGER.needs[need]) ?? [];
  const card = BUILDINGS[NEED_BUILDING[need as keyof typeof NEED_BUILDING]]!;
  return rows.map(r => {
    const u = card.upgrades.find(x => x.name === r.label && x.tier === r.tier);
    return { need, tier: r.tier, label: r.label, goods: r.goods, node: !u ? null : `${u.kind}:${u.name}` }; // D-1103 point 1356: a T1 second is a T1 purchase
  });
}
/** The items a need has from the start: its T1 items that come with Build (the rations before its building; D-1103 point 1356). */
export const startItems = (need: string): NeedItem[] => needItems(need).filter(i => i.tier === 1 && !i.node);

// ------------------------------------------------------------ building trees (prestige.md, base.md "The building card")

export interface NodeDef {
  id: string;
  label: string;
  kind: 'tier' | 'slot' | 'room' | 'yield' | 'toggle' | 'special';
  tier: number;            // the building tier it opens at (D-0303)
  parent: string;          // 'b' (Build) or a tier node (D-0307: tier nodes chain t2 → t3 → t4)
  max: number | null;      // copies allowed (1 plain; null unlimited, D-0300)
  job?: number;            // slot: index into JOBS[building]
  copyTiers?: number[];    // slot/room: the tier copy k (0-based) opens at; past the list, the last entry
  good?: string;           // yield
  consumes?: string[];     // toggle (alternatives; every ledger toggle but the Barber lists one)
  item?: string;           // a need or dread item: the need it serves
  after?: string;          // D-1103 point 1584: the node it improves on, bought first (buying only: a save's owned copy stays lit)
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
 * - housing: tier steps (no effectiveness), the repeatable room/cell (D-0300, D-0318; D-1179: no room or cell relic node);
 * - others: tier steps t2–t4 (each opens its tier's upgrades and adds a tier step's effectiveness), one repeatable slot node per Job,
 *   then each card yield/toggle/special at its tier and the supplies nodes (D-1023; D-1079: no tier-1 step, the T2 step is bought in T1). D-0491: no Effectiveness node (its choice-id place is retired, actions.ts
 *   buyId); the gold-only repeatable branch lives outside the tree (boosts on production buildings, gold levels elsewhere).
 */
const TREES = new Map<string, NodeDef[]>();
/** The tree, built once per building (data only; callers treat it as read-only). */
export function treeOf(name: string): NodeDef[] {
  let t = TREES.get(name);
  if (!t) { t = chained(buildTree(name)); TREES.set(name, t); }
  return t;
}
/**
 * D-1103 point 1584 (the designer: "ensure the "master hunters" upgrade is only buyable after keen spotter, keen spoter after catch list
 * (smae for other similar "upgrades" like this)"): an upgrade that raises an earlier one of its building is bought only after it. Each
 * chain's nodes that the building has, in order; a node's `after` is the one before it there.
 */
const CHAINS = (): readonly (readonly string[])[] => [
  [KIN_NODE, SHARP_NODE, EXACT_NODE], // the Inn's and the Captive Market's Kin notices: Likely, Very likely, Near sure
  ['special:Medium quests', 'special:Hard quests', 'special:Nightmare quests'], // the War Room
  ['special:Reward targeting', 'special:Strong lean', 'special:Super lean'], // the War Room's lean
  [TOGGLE_LIFT(3), TOGGLE_LIFT(4)], // the supplies steps
  [LIFT_NODE(2), LIFT_NODE(3), LIFT_NODE(4)], // the servings steps
  [OWN_NODE(2), OWN_NODE(3), OWN_NODE(4)], // Quarters' own comforts
];
function chained(out: NodeDef[]): NodeDef[] {
  for (const c of CHAINS()) {
    const have = c.map(id => out.find(n => n.id === id)).filter((n): n is NodeDef => !!n);
    for (let i = 1; i < have.length; i++) have[i]!.after = have[i - 1]!.id;
  }
  return out;
}
function buildTree(name: string): NodeDef[] {
  const def = BUILDINGS[name];
  if (!def) return [];
  const out: NodeDef[] = [];
  const tierParent = (t: number): string => (t <= 1 ? 'b' : `t${t}`);
  // housing: the repeatable room (cell block), a hold slot of P.base.housing.beds (D-1200; the card's "Rooms up to N" specials stand for it;
  // D-1179: no room or cell relic node). Slot n (the first comes with the build) opens at tier ceil(n / band): 2-3 at T1, 4-6 T2, 7-9 T3,
  // 10-12 T4; D-0809 point 3: no hard cap (D-1103 point 933: every further slot at the last price)
  const housingNodes = (): NodeDef[] => {
    const { band } = P.base.housing, copyTiers: number[] = [];
    for (let n = 2; n <= band * 4; n++) copyTiers.push(Math.ceil(n / band));
    return [{ id: 'room', label: `Another ${name}`, kind: 'room', tier: copyTiers[0] ?? 1, parent: 'b', max: null, copyTiers }];
  };
  const housingSpecial = (u: { kind: string; name: string }): boolean => isHousing(name) && u.kind === 'special' && /^(Rooms|Cells) up to \d+$/.test(u.name);
  if (isHousing(name) && !hasEff(name)) {
    for (let t = 2; t <= 4; t++) out.push({ id: `t${t}`, label: `Tier ${t}`, kind: 'tier', tier: t, parent: tierParent(t - 1), max: 1 });
    out.push(...housingNodes());
    return out;
  }
  for (let t = 2; t <= 4; t++) out.push({ id: `t${t}`, label: `Tier ${t}`, kind: 'tier', tier: t, parent: tierParent(t - 1), max: 1 });
  // D-1016: a Morale building's worker place is a named upgrade at its place tier (D-0799: unlock by clicking), priced as that tier's other nodes
  if (hasPlaceNode(name)) { const t = P.base.placeTier[name]!; out.push({ id: PLACE_NODE, label: placeName(name), kind: 'special', tier: t, parent: tierParent(t), max: 1 }); }
  (JOBS[name] ?? []).forEach((j, k) => {
    const initial = baseSlots(name, k);
    if (j.max === initial) return;
    // D-0760: a Morale building's bought worker places open no earlier than its first place
    const copyTiers = (j.max == null ? P.base.slotCopyTiers : slotTiers(name, j, j.max)) // D-1066 (the designer: "actually for worker slot it should be T1 T1 T1 T2 T2 T3 T3 T4 T4 T5..."): an unlimited slot's copies by P.base.slotCopyTiers, every further one at its last (T5 not made yet)
      .map(t => (j.kind === 'worker' ? Math.max(t, P.base.placeTier[name] ?? 1) : t));
    // D-1122 (D-1103 point 352): the Embassy's unlimited Job is capped at half the factions in workers (priced as any unlimited Job's copies)
    // D-1103 point 1834: an unlimited Job stops at P.base.workerCap places (the Control buildings excepted), priced as before
    const max = j.max == null ? (name === EMBASSY ? Math.floor(FAVOUR_KEYS.length * P.factions.workerShare) - initial : def.base.text === 'Control' ? null : P.base.workerCap - initial) : j.max - initial;
    out.push({ id: `slot${k}`, label: `${j.name} slot`, kind: 'slot', tier: copyTiers[0] ?? 1, parent: tierParent(copyTiers[0] ?? 1), max, job: k, copyTiers });
  });
  const need = NEED_OF[name];
  for (const u of def.upgrades) {
    if (u.kind === 'special' && /^\w+ slot \d+$/.test(u.name)) continue; // a Job slot, above
    if (housingSpecial(u)) continue; // D-1136: the Dormitory's rooms are its housing node, below
    if (u.kind === 'special' && ARSENAL_FREE.includes(u.name)) continue; // D-1103 points 788, 1159: the Whetstone comes with the Arsenal, no node
    const n: NodeDef = { id: slug(u.kind, u.name), label: u.name, kind: u.kind, tier: u.tier, parent: tierParent(u.tier), max: 1 };
    if (u.kind === 'yield') n.good = u.good;
    if (u.kind === 'toggle') n.consumes = u.consumes;
    if (need && needItems(need).some(i => i.node === n.id)) n.item = need;
    out.push(n);
  }
  if (isHousing(name)) out.push(...housingNodes()); // D-1136: the Dormitory's rooms, after its need nodes
  // D-0929, D-0931: a need's (dread's) tier-N portions, clicked to unlock: its goods' spending levels go up to tier N (the Needs screen's bars)
  // D-1103 points 974, 981 (the designer: the raise "is too OP ... unlocked on tier higher"; level 4 "make it a T5 unlockable"): level 2 opens at
  // T3, level 3 at T4, so a tier's own goods come before more of the old ones; level 4 (Lavish servings) is the building's T5-slot upgrade, below
  if (P.base.servings && need && needItems(need).some(i => i.goods.length)) for (let t = 2; t <= 3; t++) out.push({ id: LIFT_NODE(t), label: PORTIONS_NAME(t), kind: 'special', tier: t + 1, parent: tierParent(t + 1), max: 1 });
  // D-0790: the decay research, one repeatable node at the building's last tier
  // D-1103 points 1240, 1790: each Control building's T3 special (Iron Locks, Leg Irons, Night Patrols): the escapes come further apart (events/threats.ts escapeGapNow)
  const lock = P.threats.escapeLocks.at[name];
  if (lock) { const t = P.threats.escapeLocks.tier; out.push({ id: ESCAPE_NODE, label: lock, kind: 'special', tier: t, parent: tierParent(t), max: 1 }); }
  // D-1103 point 1497 (the designer: "add a T4 upgrade for market that makes it open on winter but everything is 2x more expensive"): the
  // Market's one upgrade beside its tier steps (point 1294's "no upgrades except for direct tier upgrades" amended)
  if (name === MARKET && P.calendar.marketShut) { const w = P.calendar.winterStall; out.push({ id: WINTER_NODE, label: w.label, kind: 'special', tier: w.tier, parent: tierParent(w.tier), max: 1 }); }
  if (name === P.base.decaySlow.building) out.push({ id: DECAY_NODE, label: P.base.decaySlow.label, kind: 'special', tier: 4, parent: 't4', max: P.base.decaySlow.levels, copyTiers: [4] });
  // D-1023: the supplies upgrade of tier 3 / 4 lets the building's switched-on goods be raised to that tier's step (their -/+ bars)
  for (let t = 3; t <= 4; t++) if (out.some(n => n.kind === 'toggle' && !n.item && n.tier < t)) out.push({ id: TOGGLE_LIFT(t), label: SUPPLIES_NAME(t), kind: 'special', tier: t, parent: tierParent(t), max: 1 });
  // D-1103 point 1294 (the designer: "market has no upgrades except for direct tier upgrades"): no stall upgrades (D-1138's), no T5, no gold levels
  // the tier-1 step (balance-numbers.md "The target split over the sources": a step a tier, T1 to T4): a named tier-1 upgrade, last so the other nodes keep their places
  // D-1122 (D-1103 point 368): every building's one T5 upgrade, +P.factions.t5Mod Effectiveness, bought at tier 4 once its blueprint is owned; last, so every other node keeps its place
  if (name !== MARKET && name !== GATE) out.push({ id: T5_NODE, label: 'T5 upgrade', kind: 'special', tier: 4, parent: 't4', max: 1 });
  // D-1103 point 981 (the designer: "do add the T5 upgrade option that increases consumption of goods to T4 level for T3 or less needs, for that
  // building (each building has a separate upgradd)" / "nah just put it in T5. we dont have a faction giving T5 morale building yet its fine"):
  // a need building's Lavish servings, a T5 upgrade behind the building's T5 blueprint like its T5 upgrade, lets its goods rise to tier 4's
  // portion; outside the balance table like the T5 upgrade
  if (P.base.servings && need && needItems(need).some(i => i.goods.length)) out.push({ id: LIFT_NODE(4), label: `${PORTIONS_NAME(4)} (T5)`, kind: 'special', tier: 4, parent: 't4', max: 1 });
  // D-1103 point 959: Quarters' own comforts, one a tier, after everything so every other node keeps its place
  if (need === 'Quarters') for (let t = 2; t <= 4; t++) out.push({ id: OWN_NODE(t), label: OWN_NAME(t), kind: 'special', tier: t, parent: tierParent(t), max: 1 });
  return out;
}
// ------------------------------------------------------------ the Market's stall (D-1138, FT-049; D-1103 point 585)

export const MARKET = 'Market';
/**
 * D-1138 (FT-049): the stall's goods families, by the building that makes a good. D-1103 point 1338 (the designer: "market classification
 * should be based on production building instead of \"food and drink\""): one family a production building (the ledger's Gatherers and
 * Workshops, in ledger order), named and iconed as the building; was four groups (Food and Drink, Materials, Cloth and Remedies, Arts and
 * Rites). A good's family is its first maker in the ledger; a good no production building makes is never on the stall.
 */
export const STALL_FAMILIES: readonly { name: string; icon: string; makers: readonly string[] }[] = LEDGER.buildings
  .filter(b => ['Gatherers', 'Workshops'].includes(b.category ?? '')).map(b => ({ name: b.name, icon: BUILDING_GLYPH[b.name] ?? '🏭', makers: [b.name] }));
const FAMILY_OF = new Map<string, string | null>();
/** A good's stall family: its first maker the family table names (null: none). */
export function goodFamily(good: string): string | null {
  if (!FAMILY_OF.has(good)) FAMILY_OF.set(good, GOODS[good]?.sources.map(x => STALL_FAMILIES.find(f => f.makers.includes(x.building))?.name).find(Boolean) ?? null);
  return FAMILY_OF.get(good)!;
}
/** A family's goods of one tier, in ledger order. */
export const familyGoods = (family: string, tier: number): string[] => Object.values(GOODS).filter(g => g.tier === tier && goodFamily(g.name) === family).map(g => g.name);

/** The tier-1 step: an upgrade that adds a tier step's Effectiveness (P.base.tierStepMod) without raising the tier. Every building whose
 *  Effectiveness is the building mods' (rules.ts buildingModParts): not housing (none), nor the Warehouse or the Arsenal,
 *  which keep their own (P.inventory.tierStep, P.items.tierStep). */
/** D-1023: the node that lets a building's switched-on goods be raised to tier t's step (3 or 4). */
export const TOGGLE_LIFT = (t: number): string => `special:supplies${t}`;
/** The supplies node's name in both UIs: Fine / Lavish supplies for tier 3 / 4 (as the Needs' servings). */
export const SUPPLIES_NAME = (t: number): string => `${t >= 4 ? 'Lavish' : 'Fine'} supplies`;
/** D-0929, D-0931: the node that lets a need's goods be raised to tier t (2-4). */
export const LIFT_NODE = (t: number): string => `special:portions${t}`;
/** The spending level a portions node lifts to (its id's digit; its node tier is a tier later, point 974). */
export const liftLevel = (id: string): number => Number(/^special:portions(\d)$/.exec(id)?.[1] ?? 0);
/** The portions node's name in both UIs (the wording rules name steps, never "Tier"): Second / Fine / Lavish servings for tier 2 / 3 / 4. */
export const PORTIONS_NAME = (t: number): string => `${['Second', 'Fine', 'Lavish'][t - 2] ?? 'Lavish'} servings`;
/** D-1103 point 959 (the designer: "i think should ask player to buy since otherwise its a surprise"): the Dormitory's node that lets the
 *  mercs' own Quarters goods of tier t (2-4) be drawn, beside the tier's fixed item; Own / Fine own / Lavish own comforts. */
export const OWN_NODE = (t: number): string => `special:own${t}`;
export const OWN_NAME = (t: number): string => `${['', 'Fine own', 'Lavish own'][t - 2] ?? 'Lavish own'} comforts`.replace(/^ /, 'Own ');
/** D-0790: the decay research node's id (in P.base.decaySlow.building's tree). */
export const DECAY_NODE = 'special:decay';
export const ESCAPE_NODE = 'special:locks'; // D-1103 points 1240, 1790: one in each Control building
export const WINTER_NODE = 'special:winter'; // D-1103 point 1497: the Market's Winter Stall
export const nodeDef = (building: string, id: string): NodeDef | undefined => treeOf(building).find(n => n.id === id);

/** D-0809 point 3: how far copy `copies` (0-based) of a room or cell node stands past the top tier's cap (0 within it; 1 the first past it). */

/** The tier a copy (0-based) of a repeatable node opens at. */
export const copyTier = (n: NodeDef, copy: number): number => (n.copyTiers ? n.copyTiers[Math.min(copy, n.copyTiers.length - 1)] ?? n.tier : n.tier);

// ------------------------------------------------------------ costs (balance.md §3)

/** `shares`: each material's part of the WP (they sum to 1); absent, an even split (D-1136). */
export interface Cost { prestige: number; gold: number; wp: number; materials: string[]; shares?: number[]; tier: number }
/** A cost whose goods are half `good`, its own materials the other half (a good it already pays keeps that part on top). */
function halfIn(good: string, c: Cost): Cost {
  const own = new Map<string, number>([[good, 0.5]]);
  for (const m of c.materials) own.set(m, (own.get(m) ?? 0) + 0.5 / c.materials.length);
  return { ...c, materials: [...own.keys()], shares: [...own.values()] };
}

/** balance.md: a building's Build node tier is its intro tier: its starting good's tier, or the stated exceptions; else 1. */
export function buildTier(name: string): number {
  const o = P.base.buildTier[name];
  if (o) return o;
  const def = BUILDINGS[name];
  if (def?.opens) return def.opens; // D-1136: the production building's card (BLD: T1, every one)
  const g = isProduction(name) ? def?.base.goods[0] : undefined;
  return g ? GOODS[g]?.tier ?? 1 : 1;
}

// ------------------------------------------------------------ half-tiers (D-1165; D-1103 points 661-668)

/** D-1165 (D-1103 point 667): the gold buildings: every upgrade of theirs but the tier steps is a whole-tier (TX) one. */
export const GOLD_BUILDINGS: readonly string[] = ['Contracts Office', "Broker's Hall", 'Market', 'Captive Market'];
/** D-1165 (D-1103 point 666): the War Room's harder boards, whole-tier (TX) upgrades. */
const BOARD_NODES: readonly string[] = ['special:Medium quests', 'special:Hard quests', 'special:Nightmare quests'];
/** D-1165: a building's build is a whole-tier purchase at the tier it opens (data halves: TX = 2 x (tier - 1)). */
export const buildHalf = (name: string): number => tierHalf(buildTier(name));
/**
 * D-1165 (D-1103 points 661-668, the designer: "i think you need to classify ALL the upgrades to: T1, T1.5, T2, T2.5, T3, T3.5, T4, and
 * T4.5"; "ok the above is fine. go ahead"): the half-tier a node (its copy `copies`, 0-based) is bought in, as an index 0-7 (data halfName).
 * TX opens a tier's content: every yield, the rooms and cells, the War Room's Medium / Hard / Nightmare quests, every upgrade of a gold
 * building (GOLD_BUILDINGS); TX.5 improves it: everything else (Effectiveness and its toggles, notices,
 * supplies, servings, need items, the T5 upgrade). A tier step (the one that buys tier k) is T(k-1).5, the last buy of its tier; the Gate's is Tk.5 (D-1103 point 2738). The half
 * is clamped to the building's opening tier's TX (the Broker's Hall's tier-1 Medium Requests is T2). null: a worker slot copy (D-1066: its own
 * price ladder, P.base.cost.slot / slotCopy). Read by nodeCost (price and materials), both UIs (through the cost) and the paper.
 */
export function nodeHalf(building: string, n: NodeDef, copies = 0): number | null {
  if (n.kind === 'slot') return null;
  // the clamp: no earlier than the building's build (its opening tier's TX), so a T2 building's tier-1 nodes and its step to T2 come
  // with its build, before the T2 content they open (D-1103 point 664: "anything a TX upgrade needs ... is TX or earlier")
  const open = buildHalf(building);
  if (n.kind === 'tier') return building === GATE ? tierHalf(n.tier, true) : Math.max(open, tierHalf(n.tier - 1, true)); // D-1103 point 2738: the Gate's step to tier k is the last buy of tier k itself
  if (n.id === T5_NODE || n.id === LIFT_NODE(4)) return Math.max(open, tierHalf(4, true)); // point 981: Lavish servings sits in the T5 slot
  // D-1167 (D-1103 point 672, the designer: "is manure cart T2.5? i thought it should be T2 because production building?"): a production
  // building's toggles are TX with its yields (only its Effectiveness and tier step, and the one-offs, stay TX.5)
  const prodToggle = n.kind === 'toggle' && ['Gatherers', 'Workshops'].includes(BUILDINGS[building]?.category ?? '');
  const whole = n.kind === 'yield' || prodToggle || n.kind === 'room' || (building === 'War Room' && BOARD_NODES.includes(n.id)) || GOLD_BUILDINGS.includes(building);
  return Math.max(open, tierHalf(n.kind === 'room' ? copyTier(n, copies) : n.tier, !whole));
}

/** D-1136 (FT-048), D-1165: a cost of half `half` at `building` pays its WP in every material of the building's line's half (data costMaterials). */
const priced = (building: string, row: [number, number], half: number, mult = 1, prestige = 0): Cost => ({
  prestige, gold: Math.round(row[1] * mult), wp: row[0] * mult, materials: costMaterials(building, half), tier: halfTier(half),
});

/** D-0301, D-0307: Build costs goods and gold, no Prestige; D-1165: a whole-tier (TX) purchase at its building's opening tier. */
export function buildCost(name: string): Cost {
  const h = buildHalf(name);
  return priced(name, P.base.cost.half![h]!, h);
}

/** D-0307: every node past Build costs Prestige plus goods and gold; a repeatable node's next copy only (balance.md). */
/** D-1103 point 1635: past its build too, only a production building's purchase holds Prestige. */
export function nodeCost(building: string, n: NodeDef, copies: number): Cost {
  const cost = nodeCostAt(building, n, copies);
  return costsPrestige(building) ? cost : { ...cost, prestige: 0 };
}
function nodeCostAt(building: string, n: NodeDef, copies: number): Cost {
  const pr = P.prestige, c = P.base.cost;
  const held = (tier: number): number => pr.purchase[tier - 1] ?? 0; // one Prestige price a tier (balance-numbers.md "Time")
  // E-0378 (the audit): a node is bought no earlier than its building stands, so it costs (and holds) its own tier's price or its building's
  // build tier's, the later; the slot and room copies already did. D-1079 (the designer: "at T6, you should be doing all the T1 stuffs
  // PLUS UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16"): a tier step is bought in the tier before
  // its own (the T2 step is a T1 purchase) and costs that tier's price
  const nt = Math.max(n.kind === 'tier' ? n.tier - 1 : n.tier, buildTier(building));
  // D-1165: every node but a worker slot is priced at its half-tier's price (P.base.cost.half, the key table's row at the half's middle
  // level) and pays its line's materials of that half (nodeHalf); a tier step keeps its peak row's price (D-1103 point 620)
  const h = nodeHalf(building, n, copies);
  switch (n.kind) {
    case 'tier': return building === GATE ? priced(building, c.half![h!]!, h!) : priced(building, c.tierStep![nt - 1]!, h!, 1, held(nt)); // D-1103 point 2738: the Gate's at its half's price, in the materials of the tier it reaches
    case 'slot': {
      // D-1066 (the designer: "the slot prices should increase each time, so when i say T1 T1 T1, should be like T1 early, T1 mid, T1
      // late, ..."): an unlimited Job's copy k costs P.base.cost.slotCopy[k] (the key table's price at the level of that step), from the
      // first step at or above the building's build tier, the last for every further copy; no Prestige. D-1165: a slot keeps its own
      // ladder and pays its tier's TX materials (Claude's: the tier before's goods, so no slot waits on its own tier's material)
      if (JOBS[building]?.[n.job ?? 0]?.max == null) { // D-1122: the Embassy's capped copies price as an unlimited Job's
        const ts = P.base.slotCopyTiers, k0 = Math.max(0, ts.findIndex(x => x >= buildTier(building))), k = Math.min(ts.length - 1, k0 + copies);
        return priced(building, c.slotCopy![k]!, tierHalf(ts[k]!), 1, 0);
      }
      // One price a tier (balance-numbers.md "prices"): a copy costs the price of the tier it opens at, nothing on top
      const t = Math.max(copyTier(n, copies), buildTier(building));
      return priced(building, c.slot![t - 1]!, tierHalf(t), 1, n.max == null ? 0 : held(t));
    }
    case 'room': {
      // D-1103 point 930 (the designer: "in general you should make so dorm prices go progressively up instead of on ladders"): room by
      // room; its materials still its tier's TX (nodeHalf). E-0357 (D-0854: the manpower limit is the gate, not the rooms): a room or cell
      // holds P.prestige.roomPrestige (rungs already raise the limit)
      // D-1103 point 1535 (was point 933's gold ladder): step x the slot bought, linear as the dig (P.base.housing.step); its materials
      // keep cost.room's share of the price (that row's WP per gold)
      const gold = P.base.housing.step * (copies + 1), row = c.room![Math.min(copies, c.room!.length - 1)]!; // point 1535: linear, as the dig
      return priced(building, [gold * row[0] / row[1], gold], h!, 1, pr.roomPrestige);
    }
    default: {
      // D-0790: the decay research: each level its half's price × growth^level, its Prestige + level
      if (n.id === DECAY_NODE) return priced(building, c.half![h!]!, h!, Math.pow(P.base.decaySlow.growth, copies), held(n.tier));
      // E-0368 (D-0929, D-0931): the servings nodes cost goods and gold, no Prestige (their price is the balancer's): held Prestige on 24 such
      // nodes dimmed a seed's other upgrades into a Prestige stall (the confirm's seed 1: 21 rungs at week 120, Prestige the wall 71% of weeks)
      // D-0978: the Arsenal's item unlocks cost gold and goods only, never Prestige ("no prestige cost, just gold and goods")
      // D-1068: the Kin notices are cosmetic: no Prestige
      // D-1103 point 959: the own comforts are priced as the servings of their tier, no Prestige either
      const cost = priced(building, c.half![h!]!, h!, 1, /^special:(portions|own)\d$/.test(n.id) || building === P.items.building || KIN_NODES.includes(n.id) ? 0 : held(nt));
      // D-1103 point 1293 (the designer: "pls remove all \"seeding\" materials. for example, iirc to unlock grain now you have to pay grain,
      // remove it."): no yield upgrade costs its own good any more (D-0305's seed, point 319's crops and mushrooms)
      // D-1103 point 2163: a toggle's upgrade pays the good it draws, for half of its building materials (the WP is the same)
      return n.kind === 'toggle' && n.consumes?.length ? halfIn(n.consumes[0]!, cost) : cost;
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
    g = name === EMBASSY ? [...FAVOUR_KEYS] : isProduction(name) ? [...new Set([...(BUILDINGS[name]?.base.goods ?? []), ...treeOf(name).filter(n => n.kind === 'yield').map(n => n.good!)])] : []; // D-1122: a gold level per faction lobbied
    BOOST_GOODS.set(name, g);
  }
  return g;
}
/** D-0549, D-1018, D-1023: a good's gold-level Effectiveness at a building after `copies` levels: pct a level (never dimmed: gold only). */
export const boostPct = (copies: number): number => P.base.goldBranch.pct * Math.max(0, copies);
/** D-1103 point 3033 (the designer: "make it so the first 55% effectiveness from gold cost no prestige, and only start costing prestige from
 *  that point"): the Prestige a gatherer's or workshop's next level of a good holds: none until the good's levels give P.base.goldBranch.freePct
 *  (6 levels), then one tier-4 upgrade's, each next half of it more. The Embassy's hold none (point 1635). */
export function boostPrestige(building: string, copies: number): number {
  const g = P.base.goldBranch, free = Math.ceil(g.freePct / g.pct - 1e-9), first = P.prestige.purchase[3]!;
  return costsPrestige(building) && copies >= free ? first + Math.round(first / 2) * (copies - free) : 0;
}
/** D-0549, D-1018: a production good's next gold level: its own first price (a good is a small part of a building's work), ×growth a level, and boostPrestige; never goods; no cap. */
export const boostCost = (building: string, good: string, copies: number): Cost => ({ ...goldLevelCost(copies, P.base.goldBranch.baseGold), prestige: boostPrestige(building, copies), tier: GOODS[good]?.tier ?? 1 });

// ------------------------------------------------------------ gold levels elsewhere (D-0491, D-1018)

/** D-0491, D-1018: a building with one gold level for the whole building: neither production (its gold levels are per good) nor housing (no effectiveness). */
export const hasGoldBranch = (name: string): boolean => !!BUILDINGS[name] && !isProduction(name) && hasEff(name) && treeOf(name).some(n => n.kind === 'toggle') && name !== P.inventory.building && name !== P.items.building && name !== MARKET; // D-1103 point 3025 (the designer: "gold levels should NOT be availble for all buildings without toggles"): the Inn, Captive Market, War Room, Contracts Office and Reliquary have none; point 1294: the Market has only its tier steps; D-0968: the Warehouse has no output for a gold level to raise; D-0978: nor the Arsenal
/** D-0491, D-1018: the next gold level's cost (one system): gold alone (its first price, P.base.goldBranch.buildingGold unless given, each next
 *  ×growth); never goods, and never Prestige (D-1103 point 1635). */
export function goldLevelCost(levels: number, first = P.base.goldBranch.buildingGold): Cost {
  const g = P.base.goldBranch;
  return { prestige: 0, gold: Math.round(first * Math.pow(g.growth, Math.max(0, levels))), wp: 0, materials: [], tier: g.fromTier };
}
/** The cap on a building's gold levels at its tier: a Prestige building P.base.goldBranch.prestigeCap a named step it stands at
 *  (Build the first; the brief's settled lean, so endless gold never buys endless Prestige, D-0453); null: no cap. */
export const goldLevelCap = (name: string, tier: number): number | null => (isPrestigeBuilding(name) ? P.base.goldBranch.prestigeCap * Math.max(1, tier) : null);

// ------------------------------------------------------------ research (prestige.md "The research tree")

/** D-0799: the Infirmary's tier-1 upgrade that opens its Patient beds (rules' activeSlots; none before it). */
export const BEDS_NODE = 'special:Patient beds';
/** D-1016 (amends D-0760, D-0771): a Morale building's named upgrade at its place tier (P.base.placeTier) that opens its worker place
 *  (rules' activeSlots; none before it; a bought copy of the place only after it). The Market's Trader place still opens with its tier step (D-0780). */
export const PLACE_NODE = 'special:place';
export const hasPlaceNode = (name: string): boolean => !!NEED_OF[name] && !isDread(NEED_OF[name]!) && (P.base.placeTier[name] ?? 1) > 1;
/** The place upgrade's name: the worker Job's "Server place", "Doctor place". */
export const placeName = (name: string): string => `${JOBS[name]?.find(j => j.kind === 'worker')?.name ?? 'Worker'} place`;
/** The designer, 2026-11-20 ("you should be able to buy a room directly from dormitory, instead of in research"; "same with job
 *  slots"): a node that adds a place: a room or cell, a Job's slot, a Morale building's first worker place. Its tree buy is shown on
 *  the building's own screen too (both UIs), the same listed `buy` choice; Research keeps it. */
export const isPlaceNode = (building: string, id: string): boolean => {
  const n = treeOf(building).find(x => x.id === id);
  return !!n && (n.kind === 'room' || n.kind === 'slot' || n.id === PLACE_NODE);
};
/** A place node's buy in words, both UIs: "a room", "a cell", "a Torturer place", "an Overseer place", "the Server place" (the first-place upgrade). */
export function placeBuyName(building: string, id: string): string {
  const n = treeOf(building).find(x => x.id === id);
  if (!n) return id;
  if (n.kind === 'room') return `another ${building}`; // D-1103 point 936: "Another Dormitory (+4 beds)", not "another room"
  if (n.id === PLACE_NODE) return `the ${placeName(building)}`;
  const who = JOBS[building]?.[n.job ?? 0]?.name ?? 'Worker';
  return `${/^[AEIOU]/.test(who) ? 'an' : 'a'} ${who} place`;
}
/** D-1016, D-0780: the building's worker place is shut: a Morale building before its place upgrade is bought, the Market below its Trader tier. */
export const placeShut = (b: { name: string; tier: number; nodes: Record<string, number> }): boolean =>
  hasPlaceNode(b.name) ? !b.nodes[PLACE_NODE] : b.tier < (P.base.placeTier[b.name] ?? 1);
/** D-1063: the Captive Yard (Wellbeing; its pens moved to the Prison; D-1188, D-1244: its Warden and Interrogation Room went to the Training Pit's conversion). */
export const YARD_NAME = 'Captive Yard';
/** D-1068: the Captive Market, the Inn for captives (a Trafficker deals one captive for sale a week; it opens selling captives and the Captive buyers). */
export const CAPTIVE_MARKET = 'Captive Market';
/** D-1068 (the designer: "unlockable at T2 for ZERO prestige (its cosmetics)"): the Inn's and the Captive Market's Kin notices: race and
 *  gender leans (T2), then the 95% (T3) and 99% (T4) strengths. No Prestige; goods and gold at their tier's price. */
export const KIN_NODE = 'special:Kin notice', SHARP_NODE = 'special:Sharp notice', EXACT_NODE = 'special:Exact notice';
export const KIN_NODES: readonly string[] = [KIN_NODE, SHARP_NODE, EXACT_NODE];
/** D-1179, D-1236: the Reliquary, staffless as the Warehouse: building it opens the Relic menu and the orbs; its Effectiveness multiplies
 *  every held relic's mods (roster reliquaryE). */
export const RELIQUARY = 'Reliquary';
/** D-1103 point 1224: each production building's own Auto tiles upgrades (gold only): level 1 at its tier 2, level 2 (II) at its tier 4. */
export const AUTO_NODE = 'Auto tiles';
export const autoNodeName = (level: number): string => (level >= 2 ? `${AUTO_NODE} II` : AUTO_NODE);
export const autoNodeCost = (level: number): Cost => ({ prestige: 0, gold: P.base.tile.autoGold[level - 1] ?? 0, wp: 0, materials: [], tier: P.base.tile.autoTier[level - 1] ?? 4 });

export const researchDepth = (id: string): number => {
  let d = 0, n = RESEARCH_NODES[id];
  while (n && n.parents.length) { d++; n = RESEARCH_NODES[n.parents[0]!]; }
  return d;
};
