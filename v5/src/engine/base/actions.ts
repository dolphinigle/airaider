// engine/base/actions.ts: the base screens' choices and the BaseCommands. Screens: base (+ Build), research (D-0453: every
// purchase: research, builds, every building's tree, the gold levels: per good on production, per building elsewhere, D-0491, D-1018), building (its card and mini tree), jobs, dorm, cells,
// needs (one tab per need), stock (read only), relics (D-1179: the Relic menu). Ids: bd rs ru bo gb up tog tick as un acc rpu rgv rtk rsl rid
// tn sn rmt dis en (ARCHITECTURE.md "Choice ids"). Design: base.md, prestige.md, ui-ai.md "Screens".

import { P } from '../params';
import { needsMult } from '../difficulty'; // FT-036 (D-1103 point 971)
import { ALL_SKILLS, BUILDINGS, BUILDING_NAMES, DREADS, GENDERS, RACES, raceLabel, JOBS, NEEDS, RESEARCH, RESEARCH_NODES, parentsMet, type SkillName } from '../data';
import type { BaseCommand, BuildingState, Choice, GameEvent, GameState, Merc, PrestigeEntry, Relic, Wp } from '../types';
import { seedRng } from '../rng';
import { INN_SEEK_NODE, KIN_BUILDINGS, injuryLabel, laidUp, worstInjury, gendersWord, kinOf, kinOpen, kinStrength, kinStrengths, PIT, effLevel, effLevelText, minStar, timesText, marketPrice, relicForLine, relicFor, relicsFor, bestFit, swapNet, sellables, valueText, huntHit, huntPossible, modsLine, orbBlock, relicLine, reliquaryE } from '../roster';
import { allUnits, err, findUnit, hash, hashPick, idNum, info, round1, tally } from '../util';
import { starText, themeRequest } from '../text';
import { needFree } from '../events/read';
import { awayIds, loanedOut } from '../contracts/read';
import {
  activeNodes, activeSlots, activeTier, placeTier, applyEff, canHoldRelic, canWork, costText, dimsAt, holderOf, jobsOf, pay, prestigeCovers, prestigeFree, relicHolders, relicMenuOpen, relicOf, shortOf,
  workJob, workerMods, workerW,
} from './rules';
import { bark } from '../quest/dialogue';
import { huntOrbs, isOrb, itemKey, itemName } from '../inventory';
import { BUILDING_NAMES_DATA } from '../data/names';
import { GATE, autoNodeName, BEDS_NODE, PLACE_NODE, RELIQUARY, hasPlaceNode, placeName, NEED_OF, autoNodeCost, baseSlots, boostCost, boostGoods, buildCost, copyTier, goldLevelCap, goldLevelCost, goodValue, hasEff, hasGoldBranch, bedWord, isHousing, isPrestigeBuilding, isProduction, nodeCost, researchDepth, treeOf, unitWork, nodeRecipes, recipeText, type Cost, type NodeDef } from './tree';
import { TRAINING, applyLessonCommand, awayNow, isTrainer, lessonFor, lessonsFor, taughtStudents, trainingChoices } from './training';
import { accessLock, accessView, goodAccess, holdNobody, setGoodAccess, goodLevel, hasAccess, healFeeText, levelCap, needItems, startItems, needServing, prestigeSources, projectedPrestigeWp, rationItems, servedItems, unlockedGoods } from './week';
import { figText, toggleCap, toggleLevel, toggleText } from './wp';
import { workBlock, workFits } from './manpower';
import { LIFT_NODE, PORTIONS_NAME, PRISON, TOGGLE_LIFT, isDread, itemDrawShare, itemPoints, placeBuyName } from './tree';
import { NEED_BUILDING, needName } from '../data';
import { buildingWp, staffOf, workerWp, wpCtx } from './wp';
import { AUTO_NEXT, autoFloor, autoKeyOn, autoLevel, autoNodeReady, autoOn, autoPrio, boostMods, lastGood, skipWords, startTiles, tileGood, tileKeys, tileLabel, tilePrice, tileRecipe } from './tiles';
import { T5_NODE, hasBlueprint, raceSearched, t5Blueprint } from '../factions/keys';
import { FACTION_OF_RACE } from '../data/factions';
import { buyTopUp, stallTopUp, topUpGoodsText, type StallTopUp } from './stall';
import { OPEN_SLOT, canOpen, cellKey, demolishWhy, firstSlotFor, frontier, holdOrder, moveWhy, openPrice, parseCell, placeWhy, slotOf, stairClamp, walkSpan, type Cell } from './hold';
import { decorName } from '../data/decor';

// ------------------------------------------------------------ reads the screens share

/** E-0039 playtest r2: a research choice said nothing of the build it opens (Smithy: ◆4 spent, then 400 g and planks found). */
const jobHint = (name: string): string => {
  const j = JOBS[name]?.[0], need = NEED_OF[name];
  // a need building names what it serves first (E-0039 playtest r3: the Tavern stood idle until a water yield was bought)
  const t1 = need ? startItems(need) : [];
  const serves = t1.length ? `; serves ${need}: ${t1.map(i => (i.goods.length ? `${i.label} (${i.goods.join('/')})` : `${i.label} (no goods)`)).join(', ')}` : '';
  return `${madeHint(name)}${j ? `; Job ${j.name}${j.skill ? ` (${j.skill})` : ''}` : ''}${serves}`;
};
/** D-1103 point 318: what a production building's research or Build opens making of, with its materials ("; makes woodenware from wood"); '' none. */
const madeHint = (name: string): string => { const t = recipeText(nodeRecipes(name, 'build'), true); return t ? `; makes ${t}` : ''; };
/** A node's buy as its listed choice says it: its label, then the materials of the good it opens (D-1103 point 318: "Yield: bread from flour + water"). */
const buyLabel = (b: BuildingState, n: NodeDef, copies: number): string => { const t = recipeText(nodeRecipes(b.name, n)); return `${nodeLabel(b, n, copies)}${t ? ` ${t}` : ''}`; };

/** D-1103 point 557 (D-1136): research and Prestige purchases open once ANY Prestige building stands (D-0300, D-0307: unstaffed, any tier;
 *  was the Library only). The name stays. D-1103 point 1378 (BT-027): any Prestige building may come first, whichever fits the starters. */
export const libraryOpen = (s: GameState): boolean => Object.keys(s.base.buildings).some(n => isPrestigeBuilding(n) && n !== GATE); // point 1826: the Gate, standing from the start, opens nothing
/** The words for a shut research: the first Prestige building the company owns (any, D-1103 point 1378). */
export const firstPrestigeText = 'build a Prestige building first';

/** The research tree's buildings in data order (the build menu's order and the rs<n> numbering). */
const RESEARCH_ORDER = RESEARCH.sections.flatMap(sec => sec.nodes.map(n => n.id));
/** D-1192 (FT-056): the build menu's buildings: not built, and researched (the start's) or with their research parents built (D-0307's
 *  tree; a building's research comes with its build), in the research tree's order. */
export const buildable = (s: GameState): string[] =>
  RESEARCH_ORDER.filter(n => BUILDINGS[n] && !s.base.buildings[n] && (s.base.research.includes(n) || parentsMet(RESEARCH_NODES[n], s.base.research)));

/** D-1192 (D-1103 points 778, 796): the build menu's one purchase: the build's goods and gold. D-1103 point 2793 (the designer: "remove
 *  PRESTIGE COST from building any buildings. move it to the upgrade costs"): no building costs Prestige to build. */
export const buildPrice = (_s: GameState, name: string): Cost => buildCost(name);
/** D-1192: why a building can't be built now, before its price ("after the Kitchen", "build the Library first"); null: only the price
 *  (or nothing) stands in the way. */
export function buildGate(s: GameState, name: string): string | null {
  if (s.base.buildings[name]) return 'built';
  if (!buildable(s).includes(name)) return `after the ${(RESEARCH_NODES[name]?.parents ?? []).filter(x => !s.base.research.includes(x)).join(' or the ') || 'parent building'}`;
  // D-0300, D-0307, D-0352, D-1103 point 557: every other building waits for the first Prestige building, whether or not it costs Prestige (point 1635)
  if (!isPrestigeBuilding(name) && !s.base.research.includes(name) && !libraryOpen(s)) return firstPrestigeText;
  if (s.base.prestige.entries.some(e => e.kind === 'research' && e.building === name && e.disabled)) return 'its Prestige is switched off';
  if (!firstSlotFor(s, name)) return name === 'Mine' ? 'needs an open dug slot' : !placeWhy(name, { col: 0, floor: 1 }) ? OPEN_SLOT : placeWhy(name, { col: 0, floor: -1 }) ? 'needs an open ground-floor slot' : 'needs an open ground-floor or dug slot'; // the Port: the ground floor or below (D-1103 point 1268) // D-1200: a building goes only into an open slot
  return null;
}
/** Every research node not yet owned, in data order (the rs<n> numbering), with whether its parents are owned. */
export function researchOpen(s: GameState): { id: string; section: string; ready: boolean; cost: number }[] {
  return RESEARCH.sections.flatMap(sec => sec.nodes.filter(n => !s.base.research.includes(n.id)).map(n => ({
    id: n.id, section: sec.name, ready: parentsMet(n, s.base.research), cost: 0, // D-1103 point 2793: no build holds Prestige
  })));
}

/** The tier a building must run at to buy a node's next copy: a tier step from the tier below, the rest at their own (D-0303). */
export const needTier = (n: NodeDef, copies: number): number => (n.kind === 'tier' ? n.tier - 1 : copyTier(n, copies));
/** A node's next copy as shown: "Farmer slot 2", "Another room (+4 beds)", "Tier 2". */
export const nodeLabel = (b: BuildingState, n: NodeDef, copies: number): string =>
  n.kind === 'slot' ? `${n.label} ${b.jobs[n.job!]!.slots + 1}` : n.kind === 'room' ? `${n.label} (+${P.base.housing.beds} ${bedWord(b.name)})` : n.kind === 'yield' ? `Yield: ${n.label}` : n.max === 1 ? n.label : `${n.label} #${copies + 1}`;

/** One node's state on a building's tree: copies owned, the next copy's cost, and why it can't be bought now (or null). `gate`: the
 *  reason before its cost (null: only the cost stands in the way, or nothing), which D-1157's buy-and-upgrade reads. */
export function nodeState(s: GameState, b: BuildingState, n: NodeDef, act = activeNodes(s, b)): { copies: number; cost: Cost; blocked: string | null; gate: string | null } {
  const copies = b.nodes[n.id] ?? 0, cost = nodeCost(b.name, n, copies);
  let blocked: string | null = null, gate: string | null = null;
  if (n.max != null && copies >= n.max) blocked = 'maxed';
  else if (n.parent !== 'b' && !act[n.parent]) blocked = `needs ${treeOf(b.name).find(x => x.id === n.parent)?.label ?? n.parent}`;
  else if (n.after && !act[n.after]) { const p = treeOf(b.name).find(x => x.id === n.after); blocked = `needs ${(p && (BUILDING_NAMES_DATA[b.name]?.items?.[p.label] ?? p.label)) ?? n.after} first`; } // D-1103 point 1584
  else if (n.kind === 'slot' && JOBS[b.name]?.[n.job!]?.kind === 'patient' && !act[BEDS_NODE]) blocked = 'needs Patient beds'; // D-0799: a second bed after the first
  else if (n.kind === 'slot' && JOBS[b.name]?.[n.job!]?.kind === 'worker' && hasPlaceNode(b.name) && !act[PLACE_NODE]) blocked = `needs ${placeName(b.name)}`; // D-1016: a second place after the first
  else if (needTier(n, copies) > activeTier(act)) blocked = `opens at T${needTier(n, copies)}`;
  else if (n.kind === 'room' && !firstSlotFor(s, b.name)) blocked = OPEN_SLOT; // D-1200: another room takes an open slot of the hold
  else if ((n.id === T5_NODE || n.id === LIFT_NODE(4)) && !hasBlueprint(s, t5Blueprint(b.name))) blocked = `needs the ${b.name} T5 blueprint (a faction's gift at favour 1000)`; // D-1103 point 981: Lavish servings is T5 too // D-1122 (D-1103 points 368, 409)
  else if (!libraryOpen(s)) blocked = firstPrestigeText; // D-0307, D-1136: Prestige opens with any Prestige building
  else { const sh = shortOf(s, cost); if (sh.length) blocked = `short of ${sh.join(', ')}`; return { copies, cost, blocked, gate }; }
  gate = blocked;
  return { copies, cost, blocked, gate };
}

/**
 * D-1157 (D-1103 point 643): a build (no `node`) or a tree node's next copy that is short only of goods the stall sells now: its
 * cost, the stall top-up (stallTopUp: the missing units at the stall's price, its gold and Prestige covered with that price on top)
 * and what it is for, in words. Null when it is not short, or short of anything else (the plain button says what).
 */
export function topUpFor(s: GameState, building: string, node?: string): { cost: Cost; topUp: StallTopUp; what: string; label: string } | null {
  if (node == null) {
    const cost = buildPrice(s, building); // D-1192: the Prestige too
    if (buildGate(s, building) || !shortOf(s, cost).length) return null;
    const t = stallTopUp(s, cost);
    return t ? { cost, topUp: t, what: `building the ${building}`, label: `build ${building}` } : null;
  }
  const b = s.base.buildings[building], n = treeOf(building).find(x => x.id === node);
  if (!b || !n) return null;
  const st = nodeState(s, b, n);
  if (st.gate || !st.blocked) return null;
  const t = stallTopUp(s, st.cost);
  return t ? { cost: st.cost, topUp: t, what: `${building}: ${nodeLabel(b, n, st.copies)}`, label: n.kind === 'room' ? roomBuyText(b, n) : `upgrade ${building}: ${buyLabel(b, n, st.copies)}` } : null;
}
/** D-1157: the buy-and-upgrade choice beside a short buy (`id`: the plain choice's id + "buy"), or [] when topUpFor finds none. */
function topUpChoice(s: GameState, id: string, building: string, node?: string): Choice[] {
  const v = topUpFor(s, building, node);
  if (!v) return [];
  const t = v.topUp, goods = t.goods.map(x => ({ good: x.good, units: x.units, gold: x.gold }));
  return [{
    id: `${id}buy`, label: `Buy ${topUpGoodsText(t)} (${t.gold} g) and ${v.label} (${costText(v.cost)})`, group: node == null || node === ROOM_NODE ? 'build' : 'upgrade',
    cmd: node == null ? { t: 'buyAndUpgrade', building } : { t: 'buyAndUpgrade', building, node },
    preview: { ...v.cost, stallGold: t.gold, goods, freeAfter: prestigeFree(s) - v.cost.prestige },
  }];
}

/** D-0453, D-0549, D-1018: one good's gold level at one production building (the code's "boost": +pct Effectiveness for that good's tiles a level, gold only), as both UIs and the auto-player read it. */
export interface BoostView {
  building: string; good: string; tier: number;
  copies: number;          // bought so far (no cap)
  factor: number;          // the good's gold-level Effectiveness now (0.1 = +10%; tiles.ts boostMods)
  next: number;            // ... after one more copy
  cost: Cost;              // the next level: gold, and Prestige held past the free levels (point 3033)
  made: number;            // units of the good it made last week
  nextMade: number;        // ... with one more copy (the tiles the work bound, not a target or an input, make more)
  gainGold: number;        // the extra units a week at the good's own work (its inputs are spent again), in gold (P.base.wpToGold)
  payback: number | null;  // weeks the next copy's gold takes to pay back at last week's production (null: none made, or no more could be)
  capped: boolean;         // some of last week's units were bound by the make-until target or short inputs (they gain nothing)
  blocked: string | null;  // why it can't be bought now (the Library first; short of gold), or null
  id: string;              // its choice id on Research: bo<building's ledger place>g<the good's place in boostGoods>
}
/**
 * D-0453, D-0549: every boost open now: each built production building's goods it makes now (starting goods and active yields), in
 * ledger order. The gain reads last week's tile plan (s.base.wp): the units on tiles the work bound (worked, or part-worked with the
 * work run out) grow by pct / (the building's Effectiveness + the good's boosts now); a tile its target or an input stopped gains none.
 */
export function boostView(s: GameState): BoostView[] {
  const out: BoostView[] = [];
  for (const name of BUILDING_NAMES) {
    const b = s.base.buildings[name];
    if (!b || !isProduction(name)) continue;
    const open = new Set(unlockedGoods(s, b)), all = boostGoods(name), mods = boostMods(s, b), w = s.base.wp[name];
    const E = b.eff > 1e-9 ? (w?.eff ?? 1) / b.eff : 1;
    all.forEach((good, k) => {
      if (!open.has(good)) return;
      const copies = b.boosts?.[good] ?? 0, cost = boostCost(name, good, copies), mod = mods[good] ?? 0, pct = P.base.goldBranch.pct;
      const rows = w?.tiles?.tiles.filter(r => r.good === good) ?? [];
      const made = rows.reduce((a, r) => a + r.units, 0), bound = rows.filter(r => r.state === 'worked' || (r.state === 'part' && !r.needs?.length)).reduce((a, r) => a + r.units, 0);
      const nextMade = made + (E + mod > 1e-9 ? (bound * pct) / (E + mod) : 0);
      // D-0894: each tile's extra units at its own recipe's work
      const gainGold = (E + mod > 1e-9 ? rows.filter(r => r.state === 'worked' || (r.state === 'part' && !r.needs?.length)).reduce((a, r) => a + ((r.units * pct) / (E + mod)) * unitWork(good, r.recipe), 0) : 0) * P.base.wpToGold;
      const sh = shortOf(s, cost);
      const blocked = !libraryOpen(s) ? firstPrestigeText : b.tier < P.base.goldBranch.fromTier ? goldLevelGate : sh.length ? `short of ${sh.join(' and ')} (${costText(cost, s)}; ${cost.prestige > 0 ? `◆${prestigeFree(s)} free, ` : 'have '}${s.gold} g)` : null;
      out.push({
        building: name, good, tier: cost.tier, copies, factor: round2(mod), next: round2(mod + pct), cost, made: round1(made), nextMade: round1(nextMade),
        gainGold: round1(gainGold), payback: gainGold > 1e-9 ? round1(cost.gold / gainGold) : null, capped: bound < made - 1e-9, blocked, id: boostId(name, k),
      });
    });
  }
  return out;
}
/** The designer, 2026-11-18 ("gold levels should only appear in T4."): why a gold level is shut on a building below P.base.goldBranch.fromTier (the node gate's words, as a tree node's "opens at T<n>"). */
export const goldLevelGate = `opens at T${P.base.goldBranch.fromTier}`;
/** D-0491, D-1018: one building's gold levels (a building neither production nor housing: gold and Prestige held), as both UIs and the auto-player read it. */
export interface GoldLevelView {
  building: string;
  levels: number;          // bought so far
  cap: number | null;      // at its tier (a Prestige building: P.base.goldBranch.prestigeCap a named step); null: none
  cost: Cost;              // the next level: gold (point 1635)
  blocked: string | null;  // 'build the Library first' | 'opens at T4' (goldLevelGate) | 'capped' (its next named step raises the cap) | 'short of gold / Prestige (...)' | null
  id: string;              // its choice id on Research: gb<building's ledger place>
}
/** D-0491, D-1018: the building-wide gold levels of every built building that has them, in ledger order. */
export function goldLevelView(s: GameState): GoldLevelView[] {
  const out: GoldLevelView[] = [];
  for (const name of BUILDING_NAMES) {
    const b = s.base.buildings[name];
    if (!b || !hasGoldBranch(name)) continue;
    const levels = b.goldLevels ?? 0, cap = goldLevelCap(name, b.tier), cost = goldLevelCost(levels);
    const sh = shortOf(s, cost);
    const blocked = b.tier < P.base.goldBranch.fromTier ? goldLevelGate : cap != null && levels >= cap ? 'capped' : sh.length ? `short of ${sh.join(' and ')} (${costText(cost, s)}; ◆${prestigeFree(s)} free, ${s.gold} g)` : null;
    out.push({ building: name, levels, cap, cost, blocked, id: goldLevelId(name) });
  }
  return out;
}
function goldLevelChoices(s: GameState): Choice[] {
  return goldLevelView(s).filter(v => !v.blocked).map(v => ({
    id: v.id, label: `Gold level ${v.levels + 1} at ${v.building} (+${Math.round(P.base.goldBranch.pct * 100)}% its output; ${v.cost.gold} g)`,
    group: 'boost', cmd: { t: 'goldLevel', building: v.building }, preview: { gold: v.cost.gold, prestige: v.cost.prestige, freeAfter: prestigeFree(s) - v.cost.prestige, levels: v.levels, cap: v.cap },
  }));
}
const round2 = (x: number): number => Math.round(x * 100) / 100;
/** D-0453, D-1018: the production gold levels bought so far over the base (copies) and the gold they cost (each at its price then: boostCost is a pure function of the level). */
export function boostTotals(s: GameState): { copies: number; gold: number } {
  let copies = 0, gold = 0;
  for (const b of Object.values(s.base.buildings)) for (const [g, n] of Object.entries(b.boosts ?? {})) for (let k = 0; k < n; k++) { copies++; gold += boostCost(b.name, g, k).gold; }
  return { copies, gold };
}
/** A production gold level's payback words (both UIs): the weeks, or why it would have made no more last week. */
export const paybackText = (v: BoostView): string =>
  v.payback != null ? `pays back in ~${v.payback} wk${v.capped ? ' (capped by its make-until target or inputs)' : ''}`
    : v.made > 0 ? 'no more last week: its make-until target or inputs, not WP, stopped it' : 'none made last week';
/** One production gold level as a line (both UIs' text): "wood at Work Yard: Lv 1, +5% → +10% effectiveness · next 225 g · made 6 → 6.3 last week · pays back in ~16 wk". */
export const boostText = (v: BoostView): string =>
  `${v.good} at ${v.building}: Lv ${v.copies}, +${Math.round(v.factor * 100)}% → +${Math.round(v.next * 100)}% effectiveness · next ${v.cost.prestige > 0 ? `◆${v.cost.prestige} held + ` : ''}${v.cost.gold} g · made ${v.made} → ${v.nextMade} last week · ${paybackText(v)}`;

/**
 * Next week's projected Prestige held if `delta` changes now (relic moves), and the entries it would dim (D-0292, D-0308).
 * Prestige buildings count from the Jobs as they stand now, less this week's squad (playtest E-0039: moving a Scribe or
 * Keeper off its Job dimmed the base with no warning while the projection read last week's output).
 */
export function projectDims(s: GameState, delta: number): { held: number; dims: { label: string; eff: number }[] } {
  const src = prestigeSources(s, projectedPrestigeWp(s, s.phase === 'plan' ? awayIds(s) : []));
  const held = Math.floor(Object.values(src).reduce((a, b) => a + b, 0) + delta + 1e-9);
  return { held, dims: dimsAt(s, held) };
}

/** D-0495: always none. A need's building serves from the moment it stands lit, with nobody home too (the designer's D-0490 and D-0492:
 *  a Morale building keeps its base value unstaffed; a worker adds service points), so no week leaves a need unserved for want of a
 *  worker. Kept for the UIs and the End-week preview that listed them. */
export function unstaffedNeeds(_s: GameState): { need: string; building: string }[] { return []; }

/**
 * The line both UIs show when a met Stranger has no room or cell (E-0043 playtest r9: "buy a cell (cells)" showed when every
 * cell of the tier stood, and the cells screen offered none; the next step is the tier that opens one).
 */
export function housingFull(s: GameState, kind: 'room' | 'cell'): string {
  const name = kind === 'room' ? 'Dormitory' : 'Prison', b = s.base.buildings[name], what = name; // D-1103 point 936: "another Dormitory"
  const n = b ? treeOf(name).find(x => x.kind === 'room') : undefined;
  const blocked = b && n ? nodeState(s, b, n).blocked : null;
  const tier = blocked?.match(/^opens at T(\d)/)?.[1];
  // D-1200: housing grows by hold slots of beds (cells)
  // D-1103 point 930: another room is built from the build menu
  const step = !b ? `build the ${name}` : tier ? `another ${what} opens at ${name} Tier ${tier}` : blocked === OPEN_SLOT ? `open a slot in the hold, then build another ${what} from the build menu` : `build another ${what} from the build menu`;
  return kind === 'room' ? `No free Dormitory bed: ${step}; or dismiss a merc (its card) to hire.` : `No free cell: ${step}; or sell a thrall (Market) or send one back to the pens (Pens).`; // D-0857: a thrall comes only from the Warden breaking a captive
}

/** Where Terror comes from (D-0299, D-1063: a thrall's Terror is its three needs' scores; low, it caps the thrall's level): each need, its
 *  core building, and whether that stands and serves now. The cells screens say so (E-0042: 7 captive workers, thralls since D-0428, sat at Terror 0 all game
 *  with nothing on screen naming the Captive Yard). */
export function dreadStatus(s: GameState): { dread: string; name: string; building: string; built: boolean; serving: boolean }[] {
  return Object.entries(NEED_OF).filter(([, n]) => (DREADS as readonly string[]).includes(n)).map(([building, dread]) => ({
    dread, name: needName(dread), building, built: !!s.base.buildings[building], serving: needServing(s, dread),
  }));
}

/**
 * What sending `squad` costs at home this week (E-0043 r8b; E-0042: fighters who also hold need Jobs swung Morale 4–9 points a
 * week with no word on the board): the needs left with nobody home, each with the Morale every merc loses (its score last
 * week, plus the Food penalty), and the Prestige held next week falls by (Prestige buildings left unstaffed, D-0300). Jobs
 * are standing (D-0320): the squad's slots idle, so the player plans who goes and who serves.
 */
export function awayCost(s: GameState, squad: string[]): { needs: { need: string; building: string; morale: number; text: string }[]; prestige: number } {
  const needs: { need: string; building: string; morale: number; text: string }[] = []; // D-0495: a need's building serves with nobody home, so the squad leaving costs no need
  const held = (away: string[]): number => Object.values(prestigeSources(s, projectedPrestigeWp(s, away))).reduce((a, b) => a + b, 0);
  return { needs, prestige: libraryOpen(s) ? Math.max(0, Math.floor(held([]) - held(squad) + 1e-9)) : 0 }; // projectedPrestigeWp adds the loans itself, so both sides count them
}

/**
 * D-1179: the state as it would stand with one relic given to `unit` (null: taken off; the unit's own relic comes off): a shallow view
 * for projections only. A held relic's Prestige counts once it works (D-0292: before a move, the game shows what would dim).
 */
function withHolder(s: GameState, relic: string, unit: string | null): GameState {
  const cur = unit ? relicOf(s, unit) : undefined;
  const relics = s.roster.relics.map(r => (r.id === relic ? { ...r, holder: unit, given: s.week } : cur && r.id === cur.id ? { ...r, holder: null } : r));
  return { ...s, roster: { ...s.roster, relics } };
}

/** D-0292, D-1179: next week's projected Prestige held and the dims if a relic comes off its unit (the take-off choice's preview; a held
 *  relic's sale at the Market takes it off the same way, so both UIs show it before the sale). */
export const takeOffPreview = (s: GameState, relic: string): { held: number; dims: { label: string; eff: number }[] } => projectDims(withHolder(s, relic, null), 0);

// ------------------------------------------------------------ choices

/** Choices on the base screens this module owns; phase 'plan' only (loop.md: everything at home happens before End week). */
export function baseChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen;
  switch (sc.name) {
    case 'base': return [...buildChoices(s), ...roomChoices(s), ...openChoices(s), ...upgradeDoors(s), ...switchChoices(s)];
    // D-1192 (D-1103 points 778, 796): one building's own upgrade screen (its id): its build while it stands not, else its tree's buys,
    // its gold levels, its Prestige entries' switches and its card; Auto tiles on a production building's
    case 'research': return sc.id && BUILDINGS[sc.id] ? upgradeChoices(s, sc.id) : [];
    case 'building': return sc.id && s.base.buildings[sc.id] ? cardChoices(s, sc.id, [...buildingChoices(s, s.base.buildings[sc.id]!), ...(sc.id === PIT ? trainingChoices(s) : [])]) : [];
    // D-1096 point 40: the Training Pit's lessons are set on the Pens (its trainees live there), with its Trainer places
    case 'pens': return trainingChoices(s); // D-1103 point 1472: no Trainer seats to assign
    case 'jobs': return jobsChoices(s);
    // the Broker's Hall's own screen (the designer, 2026-12-17: apart from the Contracts Office's): its Handler places, as on its card
    case 'broker': { const b = s.base.buildings["Broker's Hall"]; return b ? buildingChoices(s, b) : []; }
    case 'training': return trainingChoices(s);
    case 'pit': return trainingChoices(s);
    // D-1179 (D-1103 point 703): every relic action happens on the Relic menu, once the Reliquary stands
    case 'relics': return relicChoices(s);
    case 'needs': return needsChoices(s, sc.id, 'needs');
    case 'terror': return needsChoices(s, sc.id, 'terror'); // D-1103 point 1082: the thralls' dreads on their own screen
    default: return [];
  }
}

/** D-1192: the build menu's buys (the Base screen's, and an unbuilt building's own screen): one purchase pays the Prestige and the build. */
function buildChoices(s: GameState, only?: string): Choice[] {
  return buildable(s).filter(name => !only || name === only).flatMap(name => {
    if (buildGate(s, name)) return [];
    const cost = buildPrice(s, name);
    if (shortOf(s, cost).length) return topUpChoice(s, buildId(name), name); // D-1157: short only of stall goods
    // ids stable across builds: the building's place in the ledger (E-0039 playtest r3)
    return [{ id: buildId(name), label: `Build ${name} (${costText(cost)}${jobHint(name)})`, group: 'build', cmd: { t: 'build', building: name }, preview: { ...cost, freeAfter: prestigeFree(s) - cost.prestige } }];
  });
}
/** D-1103 point 930 (the designer: "it should be built from the build menu not upgrade / researhc menu"): a standing Dormitory's (Prison's)
 *  next room is bought from the build menu, under the building's build id (bd<n>, free once it stands; its stall top-up bd<n>buy); the
 *  room node stays the building's tree data (its copies, nodeCost, nodeState) but no upgrade screen lists it. */
export const ROOM_NODE = 'room';
export const HOUSING_NAMES: readonly string[] = ['Dormitory', PRISON];
/** The room buy in words, both UIs: "build another Dormitory (+4 beds)" (D-1103 point 936). */
export const roomBuyText = (b: BuildingState, n: NodeDef): string => `build ${placeBuyName(b.name, n.id)} (+${P.base.housing.beds} ${bedWord(b.name)}${b.name === 'Prison' ? `, +${P.captives.pens} pens` : ''})`; // D-1103 point 1238: another Prison's pens
function roomChoices(s: GameState): Choice[] {
  return HOUSING_NAMES.flatMap(name => {
    const b = s.base.buildings[name], n = treeOf(name).find(x => x.id === ROOM_NODE);
    if (!b || !n) return [];
    const st = nodeState(s, b, n);
    if (st.blocked) return st.gate ? [] : topUpChoice(s, buildId(name), name, n.id); // D-1157: short only of stall goods
    const t = roomBuyText(b, n);
    return [{ id: buildId(name), label: `${t.charAt(0).toUpperCase()}${t.slice(1)} (${costText(st.cost, s)})`, group: 'build', cmd: { t: 'buy', building: name, node: n.id }, preview: { ...st.cost, freeAfter: prestigeFree(s) - st.cost.prestige } }];
  });
}
/** D-1200: each slot that can be opened now and paid for: dig below ground, frame above (ids ho<column 1-5>_<floor>, m for a minus sign: ho2_m1). */
function openChoices(s: GameState): Choice[] {
  return frontier(s).filter(c => !shortOf(s, slotCost(c)).length).map(c => ({
    id: `ho${c.col + 1}_${String(c.floor).replace('-', 'm')}`, label: `${c.floor < 0 ? 'Dig' : 'Frame'} a room: column ${c.col + 1}, ${floorName(c.floor)} (${openPrice(c)} g)`, group: 'build',
    cmd: { t: 'openSlot', col: c.col, floor: c.floor }, preview: { gold: openPrice(c) },
  }));
}
const slotCost = (c: Cell): Cost => ({ prestige: 0, gold: openPrice(c), wp: 0, materials: [], tier: 1 });
/** A floor in words: "the ground floor", "floor +1", "floor -2". */
export const floorName = (floor: number): string => (floor === 0 ? 'the ground floor' : `floor ${floor > 0 ? '+' : ''}${floor}`);
/** A slot in words: "column 2, floor -1". */
const cellName = (c: Cell): string => `column ${c.col + 1}, ${floorName(c.floor)}`;

/** D-1192 (D-1103 point 796: "that individual research screen should be clikcable directly from the building menu"): each building's
 *  own upgrade screen from the Base screen's build menu, built or not (rs<n>: its place in the research tree). */
function upgradeDoors(s: GameState): Choice[] {
  return RESEARCH_ORDER.filter(n => BUILDINGS[n]).map(name => ({ id: researchId(name), label: `${name}: its upgrades${s.base.buildings[name] ? '' : ' (and its build)'}`, group: 'open', cmd: { t: 'open', screen: 'research', id: name } as const }));
}
/** D-1192: one building's upgrade screen: its build while it stands not; else its tree's buys, its gold levels, its Prestige entries'
 *  switches, the door to its card, and (a production building) the Auto tiles research. */
function upgradeChoices(s: GameState, name: string): Choice[] {
  const b = s.base.buildings[name];
  if (!b) return buildChoices(s, name);
  const auto = autoChoices(s, name);
  return [...treeBuyChoices(s, name), ...boostChoices(s).filter(c => (c.cmd as { building: string }).building === name), ...goldLevelChoices(s).filter(c => (c.cmd as { building: string }).building === name),
    ...auto, ...entryChoices(s, e => e.building === name), { id: 'card', label: `Open ${name}'s card`, group: 'open', cmd: { t: 'open', screen: 'building', id: name } }];
}

/**
 * D-1103 point 1445 (the designer: "pls embed the upgrade selector in buildings directly. also there should be a [bfeore] [next] buttons in
 * building card to go to previous/nnext building"): a building's card lists its upgrade screen's choices (its tree's buys, gold levels,
 * Prestige switches, Auto tiles) in place of its own mini tree's (up<n>, the same buy commands), and opens the building before and after
 * it in the hold's order (bprev, bnext; round the ends).
 */
function cardChoices(s: GameState, name: string, own: Choice[]): Choice[] {
  const up = upgradeChoices(s, name).filter(c => c.id !== 'card'), ids = new Set(up.map(c => c.id));
  const order = holdOrder(s), i = order.indexOf(name), at = (d: number): string => order[(i + d + order.length) % order.length]!;
  const walk: Choice[] = order.length > 1 ? [
    { id: 'bprev', label: `Before: ${at(-1)}'s card`, group: 'open', cmd: { t: 'open', screen: 'building', id: at(-1) } },
    { id: 'bnext', label: `Next: ${at(1)}'s card`, group: 'open', cmd: { t: 'open', screen: 'building', id: at(1) } },
  ] : [];
  return [...own.filter(c => !/^up\d+$/.test(c.id) && !ids.has(c.id)), ...up, ...walk];
}

/** The choice ids both UIs show for one building's buys (stable across buys: the building's ledger place, its research place, its
 * node's place in treeOf), so a read helper can name the id a listed choice will carry. */
export const buildId = (name: string): string => `bd${BUILDING_NAMES.indexOf(name) + 1}`;
export const researchId = (name: string): string => `rs${RESEARCH_ORDER.indexOf(name) + 1}`;
/** D-0491: the retired Effectiveness node held place 1 of every tree but housing's; its number is not reused, so ids stay as they were. */
export const buyId = (name: string, nodeIndex: number): string => `ru${BUILDING_NAMES.indexOf(name) + 1}n${nodeIndex + 1 + (isHousing(name) ? 0 : 1)}`;
export const goldLevelId = (name: string): string => `gb${BUILDING_NAMES.indexOf(name) + 1}`;
export const boostId = (name: string, goodIndex: number): string => `bo${BUILDING_NAMES.indexOf(name) + 1}g${goodIndex + 1}`;
/** D-1103 point 1224: what each of a building's own Auto tiles upgrades opens, in words (both UIs). */
export const AUTO_WHAT = ['a Manual/Auto switch here and a checklist of the recipe tiles Auto may paint', 'a lower limit and a priority for each good: below its limit a good is made first, the highest priority first'] as const;
/** D-1103 point 1224: a production building's own Auto tiles upgrades (gold only), the next one when open and affordable: at1 (its tier 2), at2 (II, its tier 4). On its upgrade screen and its card. */
export function autoChoices(s: GameState, name: string): Choice[] {
  const b = s.base.buildings[name];
  if (!b || !isProduction(name)) return [];
  const lv = autoLevel(b) + 1, c = autoNodeCost(lv);
  if (!autoNodeReady(b, lv) || shortOf(s, c).length) return [];
  return [{ id: `at${lv}`, label: `Buy ${autoNodeName(lv)} at ${name} (${costText(c)}): ${AUTO_WHAT[lv - 1]}`, group: 'production', cmd: { t: 'autoTiles', building: name, level: lv }, preview: { ...c } }];
}

/**
 * D-0453, D-1192: one built building's tree nodes that can be bought now on its upgrade screen (the same `buy` command as its card's
 * up<n>), ids stable across buys: ru<the building's ledger place>n<the node's place in its tree>.
 */
function treeBuyChoices(s: GameState, name: string): Choice[] {
  const out: Choice[] = [], b = s.base.buildings[name];
  if (!b) return out;
  const act = activeNodes(s, b);
  treeOf(name).forEach((n, i) => {
    if (n.kind === 'room') return; // D-1103 point 930: built from the build menu (roomChoices)
    const st = nodeState(s, b, n, act);
    if (!st.blocked) out.push({ id: buyId(name, i), label: `Buy ${name}: ${buyLabel(b, n, st.copies)} (${costText(st.cost, s)})`, group: 'upgrade', cmd: { t: 'buy', building: name, node: n.id }, preview: { ...st.cost, freeAfter: prestigeFree(s) - st.cost.prestige } });
    else if (!st.gate) out.push(...topUpChoice(s, buyId(name, i), name, n.id)); // D-1157
  });
  return out;
}
/** D-0453, D-1018: the production gold levels that can be bought now, each with its cost, output now and next, and payback. */
function boostChoices(s: GameState): Choice[] {
  return boostView(s).filter(v => !v.blocked).map(v => ({
    id: v.id, label: `Gold level ${v.copies + 1} for ${v.good} at ${v.building} (+${Math.round(v.factor * 100)}% → +${Math.round(v.next * 100)}% ${v.good} effectiveness; ${v.cost.prestige > 0 ? `◆${v.cost.prestige} held + ` : ''}${v.cost.gold} g; ${paybackText(v)})`,
    group: 'boost', cmd: { t: 'boost', building: v.building, good: v.good },
    preview: { gold: v.cost.gold, prestige: v.cost.prestige, copies: v.copies, factor: v.factor, next: v.next, made: v.made, nextMade: v.nextMade, payback: v.payback, capped: v.capped },
  }));
}

/** Disable / Enable for the in-use entries that pass `keep` (dis<k>/en<k>, k = the entry's place in the list). */
function entryChoices(_s: GameState, _keep: (e: PrestigeEntry) => boolean): Choice[] {
  return []; // D-1103 point 1291 (the designer: "Remove Disable"): every upgrade bought stays on
}

/** D-0324: the listed "make until" step: the current target (or stock, if higher) plus targetStepWp of the good, to a multiple of 5. */
export function nextTarget(s: GameState, b: BuildingState, g: string): number {
  const from = Math.max(b.targets?.[g] ?? 0, s.stock[g] ?? 0), step = P.base.targetStepWp / goodValue(g);
  return Math.ceil((from + step) / 5) * 5;
}
/** D-1103 point 1224 (Auto tiles II): a good's listed lower-limit steps, up and down by targetStepWp of the good from the limit now, to a multiple of 5 (0: none). */
export function floorSteps(b: BuildingState, g: string): { up: number; down: number | null } {
  const cur = autoFloor(b, g), step = P.base.targetStepWp / goodValue(g);
  return { up: Math.ceil((cur + step) / 5) * 5, down: cur > 0 ? Math.max(0, Math.floor((cur - step) / 5) * 5) : null };
}
/** D-1103 point 1224: the recipe tiles (tile keys) a building's Auto checklist lists: each good it makes now, each of its recipes here. */
export const autoKeys = (s: GameState, b: BuildingState): string[] => unlockedGoods(s, b).flatMap(g => tileKeys(b.name, g));

// D-0325: the level the Job reads (the attribute counted)
const skillOf = (s: GameState, m: Merc, b: string, k: number): number => { const j = workJob(s, b, JOBS[b]![k]!, m); return j.skill ? effLevel(m, j.skill) : 0; };
/** D-1103 point 1436 (the designer: "for sorting workers for eg farm, sort by nature THEN by nature star as tiebreaker"): the Job skill's star. */
const starOf = (s: GameState, m: Merc, b: string, k: number): number => { const j = workJob(s, b, JOBS[b]![k]!, m); return j.skill ? m.skills[j.skill as keyof Merc['skills']]?.star ?? 0 : 0; };
const jobLabel = (s: GameState, m: Merc, b: string, k: number): string => {
  const j = workJob(s, b, JOBS[b]![k]!, m), away = s.quest.plan.squad.includes(m.id) ? ' (on the quest: the slot idles this week)' : '';
  return `${m.name}${j.skill ? ` (${j.skill} ${effLevelText(m, j.skill)})` : ''} → ${j.name} @ ${b}${away}`;
};

/**
 * A unit's work in a Job, in WP a week, as runHomeWork would count it now (D-0302: W × (1 + worker mods) × (1 + building mods,
 * toggles not counted) × efficiency): the Job board's and Building card's preview. 0 for the Patient and Trainee Jobs (no skill).
 */
export function jobOutput(s: GameState, unit: string, building: string, job: number): number {
  const b = s.base.buildings[building], j = JOBS[building]?.[job], m = findUnit(s, unit);
  if (!b || !j || !m || j.kind !== 'worker') return 0;
  return round1(workerWp(s, m, building, job));
}

/** Assign choices for one building's free slots: every eligible unit not already there, best in the Job's skill first (D-0320). */
function assignFor(s: GameState, b: BuildingState, units: Merc[], act = activeNodes(s, b)): Choice[] {
  // the building's work now and after the assign, read as the tile reads it: the squad's slots idle (D-0504, D-0505); toggles the stock covers count on both sides
  const out: Choice[] = [], ctx = wpCtx(s, awayNow(s)), staff = staffOf(s, b, ctx, act), w0 = buildingWp(s, b.name, { ctx, act, staff }), now = round1(w0.wp);
  jobsOf(b.name).forEach((j, k) => {
    if ((b.name === TRAINING || b.name === PIT) && k === 0) return; // D-1103 point 1472: no seat in a Trainer place
    if (b.jobs[k]!.workers.length >= activeSlots(act, k, b.name)) return;
    const sim = (m: Merc): Wp | null => {
      if (j.kind !== 'worker' || ctx.gone.has(m.id) || ctx.taught.has(m.id)) return null; // a worker away or taught this week adds nothing
      const jw = workJob(s, b.name, j, m), power = workerW(m, jw) * (1 + workerMods(m, jw, b, s));
      return buildingWp(s, b.name, { ctx, act, staff: { present: [...staff.present, m], powers: [...staff.powers, power], raw: staff.raw + power } });
    };
    const after = (w: Wp | null): number => (w ? round1(w.wp) : now);
    // D-1143 (E-0409: the Work Yard's 2 starting tiles took 1.1 of a Lv 4 laborer's 2.6): the worker's work no tile takes, said on the assign itself
    const unused = (w: Wp | null): number => (w?.tiles ? round1(Math.max(0, w.tiles.unused - (w0.tiles?.unused ?? 0))) : 0);
    const why = (w: Wp): string => {
      const skips = skipWords(w.tiles!);
      return skips.length ? `the other tiles skip (${skips.join(', ')}): buy a tile or repaint` : 'no tile left for it: buy a tile';
    };
    const unusedText = (w: Wp | null): string => { const u = unused(w); return u > 0.05 ? `; ${u} WP of its work unused, ${why(w!)}` : ''; };
    units.filter(m => canWork(m, j) && !b.jobs[k]!.workers.includes(m.id) && (j.kind !== 'worker' || workFits(s, m))).sort((x, y) => skillOf(s, y, b.name, k) - skillOf(s, x, b.name, k) || starOf(s, y, b.name, k) - starOf(s, x, b.name, k)) // D-0859: a locked Warden stays
      .forEach(m => { const w = sim(m); out.push({ id: `as${unitNo(s, m)}b${buildingNo(s, b.name)}${jobsOf(b.name).length > 1 ? `j${k + 1}` : ''}`, label: `Assign ${jobLabel(s, m, b.name, k)}${unusedText(w)}`, group: 'jobs', cmd: { t: 'assign', unit: m.id, building: b.name, job: k }, preview: { level: round1(skillOf(s, m, b.name, k)), star: starOf(s, m, b.name, k), wp: jobOutput(s, m.id, b.name, k), from: now, to: after(w), ...(unused(w) > 0.05 ? { unused: unused(w), unusedWhy: why(w!) } : {}) } }); });
  });
  return out;
}
/**
 * Stable Job ids (E-0039 playtest r3): `as<unit>b<building>[j<job>]` and `un<unit>`, the unit's roster number (mercs 1.., thralls
 * th1..; as roster's `lv<n>`) and the building's number on the base grid (`b<n>`). Positional ids shifted after every assign, so a
 * chained `as2 as3` moved the wrong unit (playtests 1-3).
 */
const numbered = (cs: Choice[], prefix: string): Choice[] => cs.map((c, i) => ({ ...c, id: `${prefix}${i + 1}` }));
const unitNo = (s: GameState, m: Merc): string => (m.thrall ? `th${s.roster.thralls.indexOf(m) + 1}` : `${s.roster.mercs.indexOf(m) + 1}`);
const buildingNo = (s: GameState, name: string): number => holdOrder(s).indexOf(name) + 1;
function unassignFor(s: GameState, bs: BuildingState[]): Choice[] {
  return bs.flatMap(b => b.jobs.flatMap((j, k) => j.workers.map(id => {
    const m = findUnit(s, id);
    return { id: m ? `un${unitNo(s, m)}` : `un${id}`, label: `Unassign ${m?.name ?? id} from ${JOBS[b.name]![k]!.name} @ ${b.name}`, group: 'jobs', cmd: { t: 'unassign', unit: id } } as Choice;
  })));
}

/** D-1103 point 952 (the designer: "a new LAYER where i can see what toggles are available on the rooms, their effectiveness, and whether
 *  the toggles are activated/not ... and i can toggle/untoggle them"): the hold lists every room's toggle switches, as its card does
 *  (sw<room's ledger number>_<the toggle's place on its card>); the steps stay on the card. */
function switchChoices(s: GameState): Choice[] {
  return holdOrder(s).flatMap(name => {
    const b = s.base.buildings[name]!, act = activeNodes(s, b), bi = BUILDING_NAMES.indexOf(name) + 1;
    return treeOf(name).filter(n => n.kind === 'toggle' && act[n.id]).map((n, i): Choice => {
      const on = b.toggles[n.id] !== false;
      return { id: `sw${bi}_${i + 1}`, label: `${name}: switch ${n.label} ${on ? 'off' : 'on'}`, group: 'toggle', cmd: { t: 'toggle', building: name, toggle: n.id, on: !on } };
    });
  });
}

function buildingChoices(s: GameState, b: BuildingState): Choice[] {
  const act = activeNodes(s, b), out: Choice[] = [];
  // the mini tree (D-0307): every buyable node, numbered by its place in the tree
  treeOf(b.name).forEach((n, i) => {
    const st = nodeState(s, b, n, act);
    if (!st.blocked) out.push({ id: `up${i + 1}`, label: `Buy ${buyLabel(b, n, st.copies)} (${costText(st.cost, s)})`, group: 'upgrade', cmd: { t: 'buy', building: b.name, node: n.id }, preview: { ...st.cost, freeAfter: prestigeFree(s) - st.cost.prestige } });
    else if (!st.gate) out.push(...topUpChoice(s, `up${i + 1}`, b.name, n.id)); // D-1157
  });
  // toggles (D-0300): owned, active; a need or dread good is a toggle too. D-1023: an output toggle's step, - and + (tgd<n>, tgu<n>),
  // between its own tier and the building's supplies cap
  const cap = toggleCap(act);
  treeOf(b.name).filter(n => n.kind === 'toggle' && act[n.id]).forEach((n, i) => {
    const on = b.toggles[n.id] !== false;
    out.push({ id: `tog${i + 1}`, label: `Switch ${n.label} ${on ? 'off' : 'on'}${n.item ? '' : ` (${toggleText(n, toggleLevel(b, n, act))})`}`, group: 'toggle', cmd: { t: 'toggle', building: b.name, toggle: n.id, on: !on } });
    if (n.item) return;
    const l = toggleLevel(b, n, act);
    if (l < cap) out.push({ id: `tgu${i + 1}`, label: `Raise ${n.label} to step ${l + 1}: ${toggleText(n, l + 1)} (now ${toggleText(n, l)})`, group: 'toggle', cmd: { t: 'toggleLevel', building: b.name, toggle: n.id, level: l + 1 } });
    if (l > n.tier) out.push({ id: `tgd${i + 1}`, label: `Lower ${n.label} to step ${l - 1}: ${toggleText(n, l - 1)}`, group: 'toggle', cmd: { t: 'toggleLevel', building: b.name, toggle: n.id, level: l - 1 } });
  });
  // D-0669, D-0690, D-0939: the Inn's (D-1068: and the Captive Market's) Wanted notice, once bought: name one skill (sk<n>, by its place in
  // ALL_SKILLS) or stop looking (skx). A free lean on every Unknown it brings
  if (KIN_BUILDINGS[b.name] && act[INN_SEEK_NODE]) {
    const odds = timesText(P.quest.innSeekStrength), noun = KIN_BUILDINGS[b.name]!.noun, on = b.name === 'Inn' ? {} : { building: b.name }; // the Inn's command names no building
    if (b.seek) out.push({ id: 'skx', label: `Stop looking for ${b.seek}`, group: 'seek', cmd: { t: 'innSeek', skill: null, ...on } });
    ALL_SKILLS.forEach((k, i) => { if (k !== b.seek) out.push({ id: `sk${i + 1}`, label: `Look for ${k} ${noun}s (the guaranteed skill becomes ${k} at its star ${odds}, free)`, group: 'seek', cmd: { t: 'innSeek', skill: k, ...on } }); });
  }
  // D-1068: the Kin notice, once bought: tick or untick each race (rc<n>, by RACES) and gender (gd<n>, by GENDERS); its scope (ksa: every
  // Unknown of its kind, kso: its own only); with the Sharp and Exact notices its strength (kst<n>, n its place in kinStrengths)
  if (kinOpen(s, b.name)) {
    const k = kinOf(s, b.name), noun = KIN_BUILDINGS[b.name]!.noun, odds = timesText(kinStrength(s, b.name));
    RACES.forEach((r, i) => { const on = k.races.includes(r); if (!on && !raceSearched(s, r)) return; out.push({ id: `rc${i + 1}`, label: `${on ? 'Untick' : 'Tick'} ${raceLabel(r)} (now ${on ? 'ticked' : 'not'}; a ${noun} leans to a ticked race ${odds})`, group: 'kin', cmd: { t: 'kinTick', building: b.name, axis: 'race', value: r, on: !on } }); });
    GENDERS.forEach((g, i) => { const on = k.genders.includes(g); out.push({ id: `gd${i + 1}`, label: `${on ? 'Untick' : 'Tick'} ${gendersWord(g)} (now ${on ? 'ticked' : 'not'}; a ${noun} leans to a ticked gender ${odds})`, group: 'kin', cmd: { t: 'kinTick', building: b.name, axis: 'gender', value: g, on: !on } }); });
    out.push(k.all
      ? { id: 'kso', label: `Lean ${b.name === 'Inn' ? 'the Inn\'s recruits' : `the ${b.name}'s captives`} only (now every ${noun} Unknown)`, group: 'kin', cmd: { t: 'kinScope', building: b.name, all: false } }
      : { id: 'ksa', label: `Lean every ${noun} Unknown, quest finds and the Market's too (now ${b.name === 'Inn' ? 'the Inn\'s recruits' : `the ${b.name}'s captives`} only)`, group: 'kin', cmd: { t: 'kinScope', building: b.name, all: true } });
    const sts = kinStrengths(s, b.name), cur = kinStrength(s, b.name);
    if (sts.length > 1) sts.forEach((x, i) => { if (x !== cur) out.push({ id: `kst${i + 1}`, label: `Kin leans at ${timesText(x)} (now ${Math.round(P.tickets.strength[cur] * 100)}%)`, group: 'kin', cmd: { t: 'kinStrength', building: b.name, strength: x } }); });
  }
  if (isProduction(b.name)) {
    // D-0549: the dashed "+ Tile" plot buys a tile in place (gold only); painting is the free `paint` command (any tile, any good)
    out.push(...autoChoices(s, b.name)); // D-1103 point 1224: its own Auto tiles upgrades, bought from its tiles too
    if (autoLevel(b) >= 1) out.push({ id: 'ta', label: `Switch ${b.name}'s tiles to ${b.auto ? 'Manual' : 'Auto (lowest stock first until its target)'}`, group: 'production', cmd: { t: 'tileMode', building: b.name, auto: !b.auto } });
    const price = tilePrice(b);
    if (price <= s.gold) out.push({ id: 'tb', label: `Buy tile ${b.tiles.length + 1} at ${b.name} (${price} g; it starts as ${autoOn(s, b) ? AUTO_NEXT : lastGood(b) ? tileLabel(lastGood(b)!) : 'empty'})`, group: 'production', cmd: { t: 'buyTile', building: b.name }, preview: { gold: price, prestige: 0 } });
    // D-0324: make-until targets: raise a good's by a step (mk<n>), clear one (mk<n>x); any number: the free `makeUntil` command
    // D-1103 point 1224, with Auto tiles II: each good's lower limit, up (lo<n>) and down (lo<n>d) a step (any number: the free
    // `autoFloor` command), and its priority (pr<n>: the next, 1 to autoPrioMax and round to 1)
    const lv = autoLevel(b);
    unlockedGoods(s, b, act).forEach((g, i) => {
      const cur = b.targets?.[g];
      out.push({ id: `mk${i + 1}`, label: `Make ${g} until ${nextTarget(s, b, g)}${cur != null ? ` (target ${cur})` : ''}`, group: 'production', cmd: { t: 'makeUntil', building: b.name, good: g, n: nextTarget(s, b, g) } });
      if (cur != null) out.push({ id: `mk${i + 1}x`, label: `Clear the ${g} target (${cur})`, group: 'production', cmd: { t: 'makeUntil', building: b.name, good: g, n: null } });
      if (lv < 2) return;
      const f = autoFloor(b, g), st = floorSteps(b, g), pr = autoPrio(b, g);
      out.push({ id: `lo${i + 1}`, label: `Auto: ${g}'s lower limit ${st.up} (now ${f || 'none'}; below it ${g} is made first)`, group: 'production', cmd: { t: 'autoFloor', building: b.name, good: g, n: st.up } });
      if (st.down != null) out.push({ id: `lo${i + 1}d`, label: `Auto: ${g}'s lower limit ${st.down || 'none'} (now ${f})`, group: 'production', cmd: { t: 'autoFloor', building: b.name, good: g, n: st.down } });
      const nx = pr >= P.base.tile.autoPrioMax ? 1 : pr + 1;
      out.push({ id: `pr${i + 1}`, label: `Auto: ${g}'s priority ${nx} (now ${pr} of ${P.base.tile.autoPrioMax}; below the lower limits the higher goes first)`, group: 'production', cmd: { t: 'autoPrio', building: b.name, good: g, n: nx } });
    });
    // D-1103 point 1224, with Auto tiles: check or uncheck each recipe tile for Auto (ak<n>, by its place in autoKeys)
    if (lv >= 1) autoKeys(s, b).forEach((k, i) => {
      const on = autoKeyOn(b, k);
      out.push({ id: `ak${i + 1}`, label: `Auto: ${on ? 'uncheck' : 'check'} ${tileLabel(k)} (now ${on ? 'checked: Auto may paint it' : 'unchecked: Auto never paints it'})`, group: 'production', cmd: { t: 'autoKey', building: b.name, key: k, on: !on } });
    });
  }
  out.push(...assignFor(s, b, allUnits(s), act), ...unassignFor(s, [b]));
  out.push(...entryChoices(s, e => e.building === b.name));
  return out;
}

/**
 * D-1103 point 1526 (the designer: "dragging a unit from job layer in base is extremely laggy"): the Job board's rows for one unit,
 * the same choices jobsChoices lists for it, worked out for that unit alone (and, given `building`, its assigns there alone): the
 * drag plans each slot on these, not on the whole board's list (3 s a pickup with a 74-unit company).
 */
export function unitJobChoices(s: GameState, unit: string, building?: string): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'jobs') return [];
  const bs = holdOrder(s).map(n => s.base.buildings[n]!);
  const working = new Set(bs.flatMap(b => b.jobs.flatMap(j => j.workers)));
  const m = working.has(unit) ? undefined : allUnits(s).find(x => x.id === unit);
  return [...(m ? bs.filter(b => !building || b.name === building).flatMap(b => assignFor(s, b, [m])) : []), ...unassignFor(s, bs).filter(c => c.cmd.t === 'unassign' && c.cmd.unit === unit)];
}

function jobsChoices(s: GameState): Choice[] {
  const bs = holdOrder(s).map(n => s.base.buildings[n]!);
  const working = new Set(bs.flatMap(b => b.jobs.flatMap(j => j.workers)));
  const idle = allUnits(s).filter(m => !working.has(m.id));
  return [...bs.flatMap(b => assignFor(s, b, idle)), ...unassignFor(s, bs)];
}

const dimText = (d: { label: string; eff: number }[]): string => (d.length ? ` (next week dims: ${d.map(x => `${x.label} ${Math.round(x.eff * 100)}%`).join(', ')})` : '');
/**
 * D-1179 (D-1103 points 700-704): the Relic menu's choices, once the Reliquary stands. With no unit picked: pick a unit (rpu<unit's
 * number>: the menu reopens on it, its stock sorted by the effect each relic would give it), take a held relic off (rtk<relic's
 * number>), sell a relic (rsl<relic's number>, the Market's price; a held one comes off) and reveal a relic Unknown (rid<ticket's number>).
 * With a unit picked: give it each relic it does not hold (rgv<relic's number>: from the stock, or moved off another unit; its own goes
 * back to the stock), best first, and take its own off. A relic given works at once (D-1103 point 1033; was next week, point 701). D-1237: pick a relic
 * (rpr<relic's number>) for its orb uses and hunts (relicOrbChoices). Ids stay stable as the lists change (E-0039 playtest r4).
 */
export function relicChoices(s: GameState): Choice[] {
  if (!relicMenuOpen(s)) return [];
  const id = s.screen.name === 'relics' ? s.screen.id : undefined;
  const out: Choice[] = [], unit = id ? relicHolders(s).find(u => u.id === id) : undefined, picked = id ? s.roster.relics.find(r => r.id === id) : undefined;
  const takeOff = (relic: string, name: string, who: string): Choice => {
    const p = takeOffPreview(s, relic);
    return { id: `rtk${idNum(relic)}`, label: `Take ${name} off ${who} (back to the stock; it stops at once)${dimText(p.dims)}`, group: 'relic', cmd: { t: 'takeRelic', relic }, preview: p };
  };
  const pickRelic = (r: { id: string; name: string }): Choice => ({ id: `rpr${idNum(r.id)}`, label: `Pick ${r.name} (orbs, hunt)`, group: 'open', cmd: { t: 'open', screen: 'relics', id: r.id } });
  if (picked) return [...relicOrbChoices(s, picked), { id: 'rpux', label: 'Back to every unit', group: 'open', cmd: { t: 'open', screen: 'relics' } }];
  if (unit) {
    for (const f of relicsFor(s, unit)) {
      const p = projectDims(withHolder(s, f.relic.id, unit.id), 0), own = relicOf(s, unit.id);
      const from = f.holder ? ` (off ${f.holder.name})` : '', net = swapNet(unit, f.relic, own, reliquaryE(s)).text, swap = own ? `; ${own.name} goes back to the stock; change: ${net}` : `; gives: ${net}`; // D-1103 point 1102
      out.push({ id: `rgv${idNum(f.relic.id)}`, label: `Give ${unit.name} ${relicForLine(f)}${from}${swap}${dimText(p.dims)}`, group: 'relic', cmd: { t: 'giveRelic', relic: f.relic.id, unit: unit.id }, preview: { ...p, gain: f.power } });
    }
    const own = relicOf(s, unit.id);
    if (own) out.push(takeOff(own.id, own.name, unit.name), pickRelic(own));
    out.push({ id: 'rpux', label: 'Back to every unit', group: 'open', cmd: { t: 'open', screen: 'relics' } });
    return out;
  }
  for (const u of relicHolders(s)) {
    const own = relicOf(s, u.id);
    out.push({ id: `rpu${idNum(u.id)}`, label: `Pick ${u.name} (${u.thrall ? 'thrall' : 'merc'}; ${own ? `holds ${own.name}` : 'holds no relic'})`, group: 'open', cmd: { t: 'open', screen: 'relics', id: u.id } });
    if (own) out.push(takeOff(own.id, own.name, u.name));
  }
  for (const r of s.roster.relics) out.push(pickRelic(r));
  // D-1103 point 1009: Best fit, every move at once (the GUI's ✨ list; its pins skip units, the text UI's moves every unit)
  const fit = bestFit(s);
  if (fit.length) out.push({ id: 'rbf', label: `Best fit: ${fit.length} move${fit.length === 1 ? '' : 's'} (${fit.map(m => `${m.unit.name} ← ${m.relic.name} ${starText(m.relic.star)}, +${round1(m.gain)}`).join('; ')})`, group: 'relic', cmd: { t: 'bestFit' } });
  const price = new Map(sellables(s).filter(x => x.kind === 'relic').map(x => [x.id, x.price]));
  for (const r of s.roster.relics) out.push({ id: `rsl${idNum(r.id)}`, label: `Sell ${r.name} ${relicLine(r)} for ${price.get(r.id) ?? marketPrice(r)} gold${r.holder ? ` (held by ${holderOf(s, r)?.name ?? '?'}: it comes off)` : ''}`, group: 'relic', cmd: { t: 'sell', kind: 'relic', id: r.id }, preview: { gold: price.get(r.id) ?? marketPrice(r) } });
  for (const t of s.roster.tickets.filter(x => x.kind === 'relic')) out.push({ id: `rid${idNum(t.id)}`, label: `Reveal ${t.text}`, group: 'relic', cmd: { t: 'reveal', ticket: t.id } });
  return out;
}

/**
 * D-1237 (text-UI parity with the GUI's orb bench): a picked relic's orb uses and hunts, while planning. Each held reroll or exalt stack
 * that can work on it (ro<k>, k its place in the stacks: a `useItem` with the relic), and the Reliquary's hunt (rh<n>, n the skill's place
 * in ALL_SKILLS) for each skill its holder holds (a loose relic: every skill), at the relic's own star, where the mod can land.
 */
export function relicOrbChoices(s: GameState, r: Relic): Choice[] {
  if (s.phase !== 'plan') return [];
  const out: Choice[] = [], stacks = s.inv?.stacks ?? [];
  stacks.forEach((k, i) => {
    if (k.n <= 0 || !isOrb(k) || orbBlock(k.kind, k.star ?? 1, r)) return;
    out.push({ id: `ro${i + 1}`, label: `Use ${itemName(k)} on ${r.name} (×${k.n} held): ${k.kind === 'reroll' ? 'every mod rerolls' : 'a mod fills an empty slot'} · now ${modsLine(r, reliquaryE(s))}`, group: 'use', cmd: { t: 'useItem', key: itemKey(k), relic: r.id } });
  });
  const holder = holderOf(s, r), star = Math.floor(r.star * 2) / 2, held = huntOrbs(s, r).reduce((a, k) => a + k.n, 0);
  const skills = holder ? ALL_SKILLS.filter(k => holder.skills[k]) : ALL_SKILLS;
  if (held) skills.forEach(k => {
    const mod = `skill:${k}`;
    if (!huntPossible(r, mod, star) || huntHit(r, mod, star)) return;
    out.push({ id: `rh${ALL_SKILLS.indexOf(k as SkillName) + 1}`, label: `Hunt ${k} ≥${starText(star)} (${held} reroll orb${held === 1 ? '' : 's'} held)`, group: 'use', cmd: { t: 'hunt', relic: r.id, mod, star } });
  });
  return out;
}

/** D-0931: what a good draws and gives at a spending level, for both UIs: "0.03 fish a merc-week for 3 points". */
export const levelText = (need: string, good: string, level: number, s?: Pick<GameState, 'difficulty'>): string => {
  const own = needItems(need).find(i => i.goods.includes(good))?.tier ?? level;
  return `${figText(itemDrawShare(need, good, level, own) * (s ? needsMult(s) : 1))} ${good} a ${isDread(need) ? 'thrall' : 'merc'}-week for ${figText(itemPoints(need, level, own))} points`;
};

/**
 * The Morale screen ('needs', the mercs' needs) and the Terror screen ('terror', the thralls' dreads; D-1103 point 1082): one tab per
 * need (dread) of its own screen (acc<Need>); inside a tab, a checkbox per unit per good (acc<n>, D-0300): the
 * served goods, or before the building a basic need's ration good (rationItems, D-0451). D-0450: a merc's last good of a basic
 * need has no untick choice (as a blocked node has no buy, the UIs grey it with accessLock's reason) and the command is refused.
 */
function needsChoices(s: GameState, tab: string | undefined, screen: 'needs' | 'terror'): Choice[] {
  const dread = screen === 'terror';
  const out: Choice[] = (dread ? DREADS : NEEDS).filter(n => n !== tab).map(n => ({ id: `acc${n}`, label: `${dread ? `Thralls' ${needName(n)}` : n} tab`, group: 'open', cmd: { t: 'open', screen, id: n } as const }));
  if (!tab || (DREADS as readonly string[]).includes(tab) !== dread) return out; // a tab of the other screen: no tab here
  const goods = [...new Set(rationItems(s, tab).flatMap(i => i.goods))];
  const units = dread ? s.roster.thralls : s.roster.mercs, acc: Choice[] = [];
  // D-1189 (D-1103 point 773): each good's Everyone / Nobody / Custom (ae<n>, an<n>, ac<n>), and under Custom what new recruits get (ar<n>)
  const ae: Choice[] = [], an: Choice[] = [], ac: Choice[] = [], ar: Choice[] = [];
  for (const g of goods) {
    const v = accessView(s, tab, g), mode = (m: 'everyone' | 'nobody' | 'custom'): Choice['cmd'] => ({ t: 'accessMode', need: tab, good: g, mode: m });
    if (v.mode !== 'everyone') ae.push({ id: '', label: `Everyone draws ${g}`, group: 'access', cmd: mode('everyone') });
    if (v.mode !== 'nobody') an.push({ id: '', label: `Nobody draws ${g}${dread ? '' : ' (a merc\'s last good of a basic need stays on)'}`, group: 'access', cmd: mode('nobody') });
    if (v.mode !== 'custom') ac.push({ id: '', label: `Custom: pick who draws ${g}`, group: 'access', cmd: mode('custom') });
    else ar.push({ id: '', label: `New recruits get ${g}: ${v.recruits ? 'yes → no' : 'no → yes'}`, group: 'access', cmd: { t: 'accessRecruits', need: tab, good: g, on: !v.recruits } });
  }
  for (const m of units) for (const g of goods) {
    const on = hasAccess(s, m.id, g); // D-0450: a floor-kept ration good reads on
    if (on && accessLock(s, m.id, g)) continue;
    acc.push({ id: '', label: `${on ? 'Untick' : 'Tick'} ${g} for ${m.name}`, group: 'access', cmd: { t: 'access', unit: m.id, good: g, on: !on } });
  }
  // D-0931: each good's spending level, − and + (lvd<n>, lvu<n>), once the need's portions node lets it rise past its own tier
  const cap = levelCap(s, tab), lv: Choice[] = [], lvd: Choice[] = [];
  for (const i of servedItems(s, tab)) for (const g of i.goods) {
    if (cap <= i.tier) continue;
    const l = goodLevel(s, tab, g, i.tier);
    if (l < cap) lv.push({ id: '', label: `Raise ${g} (${needName(tab)}) to tier ${l + 1}: ${levelText(tab, g, l + 1, s)} (now ${levelText(tab, g, l, s)})`, group: 'level', cmd: { t: 'level', need: tab, good: g, level: l + 1 } });
    if (l > i.tier) lvd.push({ id: '', label: `Lower ${g} (${needName(tab)}) to tier ${l - 1}`, group: 'level', cmd: { t: 'level', need: tab, good: g, level: l - 1 } });
  }
  return [...out, ...numbered(ae, 'ae'), ...numbered(an, 'an'), ...numbered(ac, 'ac'), ...numbered(ar, 'ar'), ...numbered(acc, 'acc'), ...numbered(lv, 'lvu'), ...numbered(lvd, 'lvd')];
}

// ------------------------------------------------------------ commands

function newEntry(s: GameState, e: Omit<PrestigeEntry, 'id' | 'eff' | 'disabled' | 'week'>): PrestigeEntry {
  const entry: PrestigeEntry = { ...e, id: `pe${s.nextId++}`, eff: 1, disabled: false, week: s.week };
  s.base.prestige.entries.push(entry);
  return entry;
}

/** A freshly built building at tier 1: its Jobs with their included first slots (D-0303, D-0349), a production building's starting tiles (D-0549), housing's starting rooms. */
export function makeBuilding(name: string): BuildingState {
  const def = BUILDINGS[name];
  if (!def) throw new Error(`no building ${name}`);
  const rooms = isHousing(name) ? P.base.housing.beds : 0; // D-1200: housing comes with one slot of beds (cells)
  return {
    // D-0760, D-1016: a Morale building's worker place is not there until its place upgrade (the Market's Trader until its tier)
    name, tier: 1, nodes: {}, jobs: (JOBS[name] ?? []).map((j, k) => ({ slots: (j.kind === 'worker' && placeTier(name) > 1) || j.kind === 'patient' ? 0 : baseSlots(name, k), workers: [] })), toggles: {}, // D-0799: no Patient bed before its upgrade; D-0857: no Warden before the Interrogation Room
    tiles: startTiles(name),
    rooms: Array.from({ length: rooms }, (_, i) => ({ variant: i % 4, occupant: null })), theme: null, eff: 1,
  };
}

/** Apply a BaseCommand (already checked against choices(); 'theme' comes outside choices and is checked here). */
export function applyBaseCommand(s: GameState, cmd: BaseCommand, ev: GameEvent[]): void {
  switch (cmd.t) {
    case 'build': {
      // D-1192 (D-1103 points 778, 796): one purchase, the build's goods and gold (point 2793: no Prestige; its research entry holds 0)
      const name = cmd.building, cost = buildPrice(s, name), gate = buildGate(s, name);
      if (gate) return err(ev, `${name}: ${gate}.`); // D-0301, D-0307
      if (shortOf(s, cost).length) return err(ev, `${name}: short of ${shortOf(s, cost).join(', ')}.`);
      pay(s, cost);
      if (!s.base.research.includes(name)) {
        s.base.research.push(name);
        newEntry(s, { kind: 'research', building: name, node: null, label: name, cost: cost.prestige });
        tally(s, 'research');
      }
      s.base.hold.slots[cellKey(firstSlotFor(s, name)!)] = name; // D-1200: the first open slot it may stand on (the gate checked one is there)
      s.base.buildings[name] = makeBuilding(name); // D-1179: no relic slot, so no wants dealt
      applyEff(s);
      tally(s, 'build');
      (s.raised ??= []).push({ building: name, built: true }); // D-0600: the report's dialogue speaks of it
      ev.push({ t: 'built', building: name, text: `Built ${name} (${costText(cost)}).` });
      return;
    }
    case 'research': {
      if (!libraryOpen(s)) return err(ev, 'Research opens once a Prestige building stands.'); // D-0300, D-0307, D-1136
      return err(ev, `${cmd.building}: build it from the build menu (its goods and gold).`); // D-1192
    }
    case 'buy': {
      const b = s.base.buildings[cmd.building], n = treeOf(cmd.building).find(x => x.id === cmd.node);
      if (!b || !n) return err(ev, `No node ${cmd.node} on ${cmd.building}.`);
      const st = nodeState(s, b, n);
      if (st.blocked) return err(ev, `${n.label}: ${st.blocked}.`);
      const lbl = nodeLabel(b, n, st.copies), copy = st.copies + 1;
      pay(s, st.cost);
      b.nodes[n.id] = copy;
      // D-0455: a node that costs no Prestige (an unlimited Job's slot) holds no entry: it never dims and has no Disable
      if (st.cost.prestige > 0) newEntry(s, { kind: 'upgrade', building: b.name, node: n.max === 1 ? n.id : `${n.id}#${copy}`, label: `${b.name}: ${lbl}`, cost: st.cost.prestige });
      if (n.kind === 'tier') { b.tier = Math.max(b.tier, n.tier) as BuildingState['tier']; (s.raised ??= []).push({ building: b.name, built: false }); } // D-0600
      if (n.kind === 'tier' && n.tier === placeTier(b.name) && !hasPlaceNode(b.name)) jobsOf(b.name).forEach((j, k) => { if (j.kind === 'worker') b.jobs[k]!.slots += baseSlots(b.name, k); }); // D-0780: the Market's Trader place opens (D-1016: a Morale building's with its place upgrade)
      if (n.kind === 'slot') b.jobs[n.job!]!.slots++;
      if (n.kind === 'room') { // D-1200: another slot of beds (cells), in the first open slot of the hold (nodeState checked one is there)
        s.base.hold.slots[cellKey(firstSlotFor(s, b.name)!)] = b.name;
        for (let i = 0; i < P.base.housing.beds; i++) b.rooms.push({ variant: b.rooms.length % 4, occupant: null });
      }
      if (n.kind === 'toggle') b.toggles[n.id] = true;
      // D-1103 point 1246 (the designer: "when you buy fine supplies it should automatically increase the toggle consjuption to the new max"):
      // a supplies upgrade raises every switched-on-able good's bar to its step; a good switched on later starts at the bar's top
      if (n.id === TOGGLE_LIFT(n.tier)) for (const x of treeOf(b.name)) if (x.kind === 'toggle' && !x.item && x.tier < n.tier) (b.toggleLevels ??= {})[x.id] = n.tier;
      if (n.kind === 'toggle' && !n.item) { const cap = toggleCap(activeNodes(s, b)); if (cap > n.tier) (b.toggleLevels ??= {})[n.id] = cap; }
      if (n.id === PLACE_NODE) jobsOf(b.name).forEach((j, k) => { if (j.kind === 'worker') b.jobs[k]!.slots += baseSlots(b.name, k); }); // D-1016: the worker place
      if (n.id === BEDS_NODE) jobsOf(b.name).forEach((j, k) => { if (j.kind === 'patient') b.jobs[k]!.slots += baseSlots(b.name, k); }); // D-0799: the first bed
      tally(s, 'upgrade');
      ev.push({ t: 'upgraded', building: b.name, node: n.id, text: `${b.name}: bought ${lbl} (${costText(st.cost)}).` });
      applyEff(s);
      return;
    }
    case 'buyAndUpgrade': { // D-1157 (D-1103 point 643): the missing goods at the stall, then the purchase, in one step
      const v = topUpFor(s, cmd.building, cmd.node);
      if (!v) return err(ev, `${cmd.building}: nothing to buy at the stall for it (short of more than the stall's goods, or not short).`);
      buyTopUp(s, v.topUp, v.what, ev);
      return applyBaseCommand(s, cmd.node == null ? { t: 'build', building: cmd.building } : { t: 'buy', building: cmd.building, node: cmd.node }, ev);
    }
    case 'boost': { // D-0549, D-1018: a production good's gold level, no cap: gold, and past the free levels Prestige held (an entry; point 3033)
      const b = s.base.buildings[cmd.building], v = boostView(s).find(x => x.building === cmd.building && x.good === cmd.good);
      if (!b || !v) return err(ev, `${cmd.building} makes no ${cmd.good} for a gold level now.`);
      if (v.blocked) return err(ev, `${cmd.good} gold level at ${cmd.building}: ${v.blocked}.`);
      s.gold -= v.cost.gold;
      b.boosts = { ...(b.boosts ?? {}), [cmd.good]: v.copies + 1 };
      if (v.cost.prestige > 0) newEntry(s, { kind: 'level', building: b.name, node: `${cmd.good}#${v.copies + 1}`, label: `${b.name}: ${cmd.good}, gold level ${v.copies + 1}`, cost: v.cost.prestige });
      tally(s, 'boost');
      ev.push({ t: 'upgraded', building: b.name, node: `boost:${cmd.good}`, text: `${b.name}: ${cmd.good} +${Math.round(v.next * 100)}% effectiveness (gold level ${v.copies + 1}: ${v.cost.prestige > 0 ? `◆${v.cost.prestige} held, ` : ''}${v.cost.gold} g).` });
      return;
    }
    case 'goldLevel': { // D-0491, D-1018: a building's gold level: gold and Prestige held (an entry: dims newest first, D-0292; Disable/Enable); a Prestige building capped a named step
      const b = s.base.buildings[cmd.building], v = goldLevelView(s).find(x => x.building === cmd.building);
      if (!b || !v) return err(ev, `${cmd.building} has no gold levels.`);
      if (v.blocked) return err(ev, `${cmd.building} gold level: ${v.blocked === 'capped' ? `capped at ${v.cap} until its next step` : v.blocked}.`);
      pay(s, v.cost);
      b.goldLevels = v.levels + 1;
      newEntry(s, { kind: 'level', building: b.name, node: `level#${v.levels + 1}`, label: `${b.name}: gold level ${v.levels + 1}`, cost: v.cost.prestige });
      applyEff(s);
      tally(s, 'boost');
      ev.push({ t: 'upgraded', building: b.name, node: 'gold', text: `${b.name}: gold level ${v.levels + 1} (+${Math.round(P.base.goldBranch.pct * 100)}% its output; ◆${v.cost.prestige} held, ${v.cost.gold} g).` });
      return;
    }
    case 'disable': case 'enable': {
      const i = s.base.prestige.entries.findIndex(e => e.id === cmd.entry), e = s.base.prestige.entries[i];
      if (!e) return err(ev, 'No such entry.');
      if (cmd.t === 'disable') {
        if (e.disabled) return err(ev, `${e.label} is already disabled.`);
        e.disabled = true; // D-0307: stays built, goes dark, frees its Prestige; nothing refunds goods or gold
        e.week = s.week;   // the week it was last switched (the auto-player switches an entry at most once a plan)
      } else {
        if (!e.disabled) return err(ev, `${e.label} is already on.`);
        if (!prestigeCovers(e.cost, prestigeFree(s))) return err(ev, `${e.label}: needs ◆${e.cost} free.`); // D-0308
        e.disabled = false;
        e.week = s.week;
        s.base.prestige.entries.splice(i, 1);
        s.base.prestige.entries.push(e); // prestige.md Open details: re-enabled = the newest
      }
      applyEff(s);
      ev.push({ t: cmd.t === 'disable' ? 'disabled' : 'enabled', building: e.building, ...(e.node ? { node: e.node } : {}), text: `${cmd.t === 'disable' ? 'Disabled' : 'Enabled'} ${e.label} (◆${e.cost}).` });
      return;
    }
    case 'toggleLevel': { // D-1023: an output toggle's step, between its own tier and the supplies cap
      const b = s.base.buildings[cmd.building], n = b && treeOf(b.name).find(x => x.id === cmd.toggle && x.kind === 'toggle' && !x.item);
      const act = b ? activeNodes(s, b) : {};
      if (!b || !n || !act[n.id]) return err(ev, 'No such toggle.');
      if (!Number.isInteger(cmd.level) || cmd.level < n.tier || cmd.level > Math.max(n.tier, toggleCap(act))) return err(ev, `${n.label} can be set from step ${n.tier} to ${Math.max(n.tier, toggleCap(act))}.`);
      (b.toggleLevels ??= {})[n.id] = cmd.level;
      return info(ev, `${b.name}: ${n.label} at step ${cmd.level} (${toggleText(n, cmd.level)}).`);
    }
    case 'toggle': {
      const b = s.base.buildings[cmd.building];
      if (!b || !activeNodes(s, b)[cmd.toggle]) return err(ev, 'No such toggle.');
      b.toggles[cmd.toggle] = cmd.on;
      return info(ev, `${b.name}: ${treeOf(b.name).find(n => n.id === cmd.toggle)?.label} ${cmd.on ? 'on' : 'off'}.`);
    }
    case 'innSeek': { // D-0669, D-0690, D-0939; D-1068: the Captive Market's too
      const name = cmd.building ?? 'Inn', b = s.base.buildings[name];
      if (!b || !KIN_BUILDINGS[name] || !activeNodes(s, b)[INN_SEEK_NODE]) return err(ev, `The ${name} has no Wanted notice.`);
      if (cmd.skill !== null && !(ALL_SKILLS as readonly string[]).includes(cmd.skill)) return err(ev, `No skill ${cmd.skill}.`);
      if (cmd.skill) b.seek = cmd.skill; else delete b.seek;
      const noun = KIN_BUILDINGS[name]!.noun;
      return info(ev, cmd.skill ? `${name}: looking for ${cmd.skill} ${noun}s (a ${noun} has it ${timesText(P.quest.innSeekStrength)}).` : `${name}: no longer looking for a skill.`);
    }
    case 'kinTick': case 'kinScope': case 'kinStrength': { // D-1068: the Kin notice
      const b = s.base.buildings[cmd.building];
      if (!b || !kinOpen(s, cmd.building)) return err(ev, `The ${cmd.building} has no Kin notice.`);
      const k = (b.kin ??= { races: [], genders: [] });
      if (cmd.t === 'kinTick') {
        const all: readonly string[] = cmd.axis === 'race' ? RACES : GENDERS, list = cmd.axis === 'race' ? 'races' : 'genders';
        if (!all.includes(cmd.value)) return err(ev, `No ${cmd.axis} ${cmd.value}.`);
        // D-1122 (D-1103 points 385, 1306): a race is ticked only once its faction sent its blueprint (its free lane)
        if (cmd.axis === 'race' && cmd.on && !raceSearched(s, cmd.value)) return err(ev, `The ${raceLabel(cmd.value)} search needs its blueprint (from the ${FACTION_OF_RACE[cmd.value as keyof typeof FACTION_OF_RACE]?.name ?? 'race\'s faction'}).`);
        k[list] = cmd.on ? [...k[list].filter(x => x !== cmd.value), cmd.value] : k[list].filter(x => x !== cmd.value);
        const word = cmd.axis === 'race' ? raceLabel(cmd.value) : gendersWord(cmd.value);
        return info(ev, `${cmd.building}: ${word} ${cmd.on ? 'ticked' : 'unticked'} on the Kin notice.`);
      }
      if (cmd.t === 'kinScope') {
        if (cmd.all) k.all = true; else delete k.all;
        return info(ev, `${cmd.building}: the Kin notice leans ${cmd.all ? `every ${KIN_BUILDINGS[cmd.building]!.noun} Unknown` : 'its own only'}.`);
      }
      if (!kinStrengths(s, cmd.building).includes(cmd.strength)) return err(ev, 'That strength is not open.');
      k.strength = cmd.strength;
      return info(ev, `${cmd.building}: the Kin notice's leans now ${timesText(cmd.strength)}.`);
    }
    case 'openSlot': { // D-1200: dig or frame a slot; a new floor gets its stair at once (D-1194, D-1103 point 810)
      const c = { col: cmd.col, floor: cmd.floor }, cost = slotCost(c);
      if (!canOpen(s, c)) return err(ev, `That slot can't be opened (${cellName(c)}).`);
      if (shortOf(s, cost).length) return err(ev, `Opening a room needs ${openPrice(c)} g.`);
      const lower = c.floor > 0 ? c.floor - 1 : c.floor, fresh = !Object.keys(s.base.hold.slots).some(k => parseCell(k).floor === c.floor);
      pay(s, cost);
      s.base.hold.slots[cellKey(c)] = '';
      if (fresh) s.base.hold.stairs[String(lower)] = stairClamp(s, lower, c.col + 0.5)!;
      return info(ev, `${c.floor < 0 ? 'Dug' : 'Framed'} a room at ${cellName(c)} (${openPrice(c)} g).`);
    }
    case 'move': { // D-1200: free and instant; the slot left stays open; onto a building, the two swap; the placement rules hold both ways
      const why = moveWhy(s, cmd.from, cmd.to);
      if (why) return err(ev, `${why}.`);
      const slots = s.base.hold.slots, a = slots[cmd.from]!, b = slots[cmd.to]!;
      slots[cmd.to] = a; slots[cmd.from] = b;
      return info(ev, b ? `${a} and ${b} swap places.` : `${a} moves to ${cellName(parseCell(cmd.to))}.`);
    }
    case 'demolish': { // D-1103 point 2841: one Dormitory or Prison room taken down: its beds go, its sleepers move over, the slot stays open; nothing comes back
      const why = demolishWhy(s, cmd.at);
      if (why) return err(ev, `${why}.`);
      const slots = s.base.hold.slots, name = slots[cmd.at]!, b = s.base.buildings[name]!, last = slotOf(s, name).length <= 1;
      slots[cmd.at] = '';
      if (last) { // the only Prison: the building goes, its tier with it; built again it starts at tier 1
        delete s.base.buildings[name];
        s.base.prestige.entries = s.base.prestige.entries.filter(e => e.building !== name || e.kind === 'research');
      } else {
        for (let i = b.rooms.length - 1, left = P.base.housing.beds; i >= 0 && left > 0; i--) if (!b.rooms[i]!.occupant) { b.rooms.splice(i, 1); left--; }
        b.nodes.room = Math.max(0, (b.nodes.room ?? 0) - 1); // the next room costs what this one did
      }
      applyEff(s);
      return info(ev, `${name} demolished: ${cellName(parseCell(cmd.at))} is an open room again.`);
    }
    case 'stair': { // D-1195, D-1103 point 809: flavour only, kept where both floors are
      const x = Number.isFinite(cmd.x) && s.base.hold.stairs[String(cmd.floor)] != null ? stairClamp(s, cmd.floor, cmd.x) : null;
      if (x == null) return err(ev, `No stair goes up from ${floorName(cmd.floor)}.`);
      s.base.hold.stairs[String(cmd.floor)] = x;
      return;
    }
    case 'decor': { // D-1195, D-1200: a decoration from the chest to a walkway, moved along one, or put back (null); free; kept on the walkway
      const h = s.base.hold, i = h.decor.findIndex(d => d.n === cmd.n), name = decorName(cmd.n);
      if (i < 0 && !h.chest.includes(cmd.n)) return err(ev, `You have no ${name}.`);
      if (!cmd.at) {
        if (i < 0) return err(ev, `${name} is already in the chest.`);
        h.decor.splice(i, 1); h.chest.push(cmd.n);
        return info(ev, `${name} goes back in the chest.`);
      }
      const w = Number.isFinite(cmd.at.x) ? walkSpan(s, cmd.at.floor) : null;
      if (!w) return err(ev, `No walkway on ${floorName(cmd.at.floor)}.`);
      const spot = { n: cmd.n, floor: cmd.at.floor, x: Math.min(w.max, Math.max(w.min, cmd.at.x)) };
      if (i >= 0) h.decor[i] = spot; else { h.chest = h.chest.filter(n => n !== cmd.n); h.decor.push(spot); }
      return info(ev, `${name} stands on ${floorName(spot.floor)}.`);
    }
    case 'makeUntil': { // D-0324: any whole number ≥ 0 (outside choices, checked here)
      const b = s.base.buildings[cmd.building];
      if (!b || !isProduction(b.name) || (!unlockedGoods(s, b).includes(cmd.good) && !(cmd.n == null && b.targets?.[cmd.good] != null))) return err(ev, `${cmd.building} can't make ${cmd.good}.`);
      if (cmd.n != null && !(Number.isFinite(cmd.n) && cmd.n >= 0)) return err(ev, 'A target is a number of units, 0 or more.');
      const targets = { ...(b.targets ?? {}) };
      if (cmd.n == null) delete targets[cmd.good];
      else targets[cmd.good] = Math.round(cmd.n);
      b.targets = targets;
      return info(ev, cmd.n == null ? `${b.name}: no ${cmd.good} target.` : `${b.name}: makes ${cmd.good} until ${targets[cmd.good]} in stock.`);
    }
    case 'paint': { // D-0549: free in the plan phase (outside choices: any tile, any good, checked here)
      const b = s.base.buildings[cmd.building];
      if (!b || !isProduction(b.name)) return err(ev, `${cmd.building} has no tiles.`);
      if (s.phase !== 'plan') return err(ev, 'Tiles are painted in the plan phase.');
      if (autoOn(s, b)) return err(ev, `${b.name} is on Auto: switch it to Manual to paint.`);
      if (!Number.isInteger(cmd.tile) || cmd.tile < 0 || cmd.tile >= b.tiles.length) return err(ev, `${b.name} has tiles 1 to ${b.tiles.length}.`);
      if (cmd.good != null && !unlockedGoods(s, b).includes(tileGood(cmd.good))) return err(ev, `${b.name} can't make ${tileGood(cmd.good)} now.`);
      // D-0871: one tile, one recipe: a good with several recipes here is painted with one of them
      if (cmd.good != null && !tileRecipe(b.name, cmd.good)) return err(ev, `${tileGood(cmd.good)} has ${tileKeys(b.name, tileGood(cmd.good)).length} recipes at ${b.name}: paint one of ${tileKeys(b.name, tileGood(cmd.good)).join(', ')}.`);
      b.tiles = b.tiles.map((g, i) => (i === cmd.tile ? cmd.good : g));
      return info(ev, `${b.name}: tile ${cmd.tile + 1} ${cmd.good ? tileLabel(cmd.good) : 'empty'}.`);
    }
    case 'tileMode': { // D-0549: listed once the building's own Auto tiles is bought (D-1103 point 1224)
      const b = s.base.buildings[cmd.building];
      if (!b || autoLevel(b) < 1) return err(ev, `${cmd.building} has no Auto switch (buy its ${autoNodeName(1)}).`);
      b.auto = cmd.auto;
      return info(ev, `${b.name}: tiles on ${cmd.auto ? 'Auto (lowest stock first until its target)' : 'Manual'}.`);
    }
    case 'autoTiles': { // D-1103 point 1224: the building's own Auto tiles upgrades, gold only, no Prestige entry (never dims, no Disable)
      const b = s.base.buildings[cmd.building], c = autoNodeCost(cmd.level);
      if (!b || !isProduction(b.name) || !autoNodeReady(b, cmd.level)) return err(ev, `${autoNodeName(cmd.level)} at ${cmd.building}: not available.`);
      if (shortOf(s, c).length) return err(ev, `${autoNodeName(cmd.level)} at ${b.name}: ${costText(c)} (have ${s.gold} gold).`);
      pay(s, c);
      b.autoLv = cmd.level;
      b.auto = true; // D-1103 point 1256 (the designer: "buying autotile on a production building should immediatley use it"): bought means switched on
      tally(s, 'upgrade');
      ev.push({ t: 'upgraded', building: b.name, node: 'auto', text: `${b.name}: bought ${autoNodeName(cmd.level)} (${costText(c)}): ${AUTO_WHAT[cmd.level - 1]}.` });
      return;
    }
    case 'autoKey': { // D-1103 point 1224: listed with Auto tiles, for each recipe tile of the goods the building makes now
      const b = s.base.buildings[cmd.building];
      if (!b || autoLevel(b) < 1) return err(ev, `${cmd.building} has no Auto checklist (buy its ${autoNodeName(1)}).`);
      if (!autoKeys(s, b).includes(cmd.key)) return err(ev, `${b.name} has no ${cmd.key} tile now.`);
      const off = (b.autoOff ?? []).filter(k => k !== cmd.key);
      if (!cmd.on) off.push(cmd.key);
      if (off.length) b.autoOff = off; else delete b.autoOff;
      return info(ev, `${b.name}: Auto ${cmd.on ? 'may paint' : 'never paints'} ${tileLabel(cmd.key)}.`);
    }
    case 'autoFloor': case 'autoPrio': { // D-1103 point 1224: with Auto tiles II; a lower limit takes any whole number ≥ 0 (outside choices), a priority 1 to autoPrioMax
      const b = s.base.buildings[cmd.building];
      if (!b || autoLevel(b) < 2) return err(ev, `${cmd.building} has no lower limits or priorities (buy its ${autoNodeName(2)}).`);
      if (!unlockedGoods(s, b).includes(cmd.good)) return err(ev, `${b.name} can't make ${cmd.good}.`);
      const n = Math.round(cmd.n);
      if (cmd.t === 'autoFloor') {
        if (!(Number.isFinite(n) && n >= 0)) return err(ev, 'A lower limit is a number of units, 0 or more.');
        const f = { ...(b.floors ?? {}) };
        if (n > 0) f[cmd.good] = n; else delete f[cmd.good];
        b.floors = f;
        return info(ev, n > 0 ? `${b.name}: below ${n} ${cmd.good}, Auto makes it first.` : `${b.name}: no lower limit on ${cmd.good}.`);
      }
      if (!(n >= 1 && n <= P.base.tile.autoPrioMax)) return err(ev, `A priority is 1 to ${P.base.tile.autoPrioMax}.`);
      const pr = { ...(b.prio ?? {}) };
      if (n > 1) pr[cmd.good] = n; else delete pr[cmd.good];
      b.prio = pr;
      return info(ev, `${b.name}: ${cmd.good}'s Auto priority ${n}.`);
    }
    case 'buyTile': { // D-0549: gold only; the new tile copies the last painted tile's good
      const b = s.base.buildings[cmd.building];
      if (!b || !isProduction(b.name)) return err(ev, `${cmd.building} has no tiles.`);
      const price = tilePrice(b), good = lastGood(b);
      if (price > s.gold) return err(ev, `Tile ${b.tiles.length + 1} at ${b.name}: ${price} g (have ${s.gold}).`);
      s.gold -= price;
      b.tiles = [...b.tiles, good];
      ev.push({ t: 'upgraded', building: b.name, node: 'tile', text: `${b.name}: bought tile ${b.tiles.length} (${price} g), ${autoOn(s, b) ? AUTO_NEXT : good ? tileLabel(good) : 'empty'}.` });
      return;
    }
    case 'buyTiles': { // D-1103 point 2165: End week's missing tiles, in the order given, each at its own price while the gold lasts
      let got = 0;
      for (const [name, n] of Object.entries(cmd.tiles)) {
        const b = s.base.buildings[name];
        if (!b || !isProduction(name)) continue;
        let k = 0, gold = 0;
        for (; k < n && tilePrice(b) <= s.gold; k++) { const g = tilePrice(b); s.gold -= g; gold += g; b.tiles = [...b.tiles, lastGood(b)]; }
        if (k) ev.push({ t: 'upgraded', building: name, node: 'tile', text: `${name}: bought ${k} tile${k === 1 ? '' : 's'} (${gold} g).` });
        got += k;
      }
      if (!got) err(ev, 'No tile bought: not enough gold.');
      return;
    }
    case 'assign': {
      const b = s.base.buildings[cmd.building], j = JOBS[cmd.building]?.[cmd.job], m = findUnit(s, cmd.unit);
      if (!b || !j || !m) return err(ev, 'No such Job or unit.');
      if (!canWork(m, j)) return err(ev, laidUp(m) && j.kind !== 'patient' ? `${m.name} is laid up (${P.roster.maxInjuries} injuries): only a Patient bed in the Infirmary.` : `${m.name} can't work as ${j.name}.`); // D-0298, D-0299; D-1103 point 1422
      if ((b.name === TRAINING || b.name === PIT) && cmd.job === 0) return err(ev, `Nobody sits in the ${b.name}'s Trainer places: start a lesson on its screen, and the Trainer teaches from its own seat.`); // D-1103 point 1472
      if (b.jobs[cmd.job]!.workers.filter(w => w !== m.id).length >= activeSlots(activeNodes(s, b), cmd.job, b.name)) return err(ev, `${j.name}: no free slot.`);
      if (j.kind === 'worker' && !workFits(s, m)) return err(ev, workBlock(s, m)); // D-1103 point 1031: only the manpower limit's worth works
      for (const x of Object.values(s.base.buildings)) for (const y of x.jobs) y.workers = y.workers.filter(w => w !== m.id); // one Job each
      b.jobs[cmd.job]!.workers.push(m.id);
      info(ev, j.kind === 'patient' ? `${m.name} rests in a bed at the ${b.name}${m.injuries.length ? `: ${injuryLabel(worstInjury(m)!)}, ${healFeeText(s, m)}` : ''}.` : `${m.name} works as ${j.name} at ${b.name}.`); // D-0671: a bed, not a job
      return bark(s, m, j.kind === 'patient' ? 'gift' : 'job', ev); // D-0625; D-0784 (designer): a Patient bed is thanked for, not taken as a job
    }
    case 'unassign': {
      const m = findUnit(s, cmd.unit);
      for (const x of Object.values(s.base.buildings)) for (const y of x.jobs) y.workers = y.workers.filter(w => w !== cmd.unit);
      return info(ev, `${m?.name ?? cmd.unit} has no Job.`);
    }
    case 'lesson': case 'endLesson': return applyLessonCommand(s, cmd, ev);
    case 'level': { // D-0931: a good's spending level, between its item's own tier and the need's portions cap
      const it = needItems(cmd.need).find(i => i.goods.includes(cmd.good) && i.tier > 0);
      if (!it) return err(ev, `${cmd.good} is not one of ${cmd.need}'s goods.`);
      const cap = levelCap(s, cmd.need);
      if (cmd.level < it.tier || cmd.level > Math.max(it.tier, cap)) return err(ev, `${cmd.good} can go from tier ${it.tier} to ${Math.max(it.tier, cap)} (${cap < 4 ? `buy the ${NEED_BUILDING[cmd.need as keyof typeof NEED_BUILDING]}'s ${PORTIONS_NAME(Math.max(it.tier, cap) + 1)} for more` : 'the top'}).`);
      const key = `${cmd.need}|${cmd.good}`, levels = (s.base.levels ??= {});
      if (cmd.level === it.tier) delete levels[key]; else levels[key] = cmd.level;
      return info(ev, `${cmd.need}: ${cmd.good} now tier ${cmd.level}: ${levelText(cmd.need, cmd.good, cmd.level, s)}.`);
    }
    case 'access': {
      const locked = cmd.on ? null : accessLock(s, cmd.unit, cmd.good); // D-0450: the last good of a basic need stays on
      if (locked) return err(ev, `Can't untick ${cmd.good}: ${locked}.`);
      const off = s.base.noAccess[cmd.unit] ?? [];
      s.base.noAccess[cmd.unit] = cmd.on ? off.filter(g => g !== cmd.good) : [...off.filter(g => g !== cmd.good), cmd.good];
      if (!s.base.noAccess[cmd.unit]!.length) delete s.base.noAccess[cmd.unit];
      // D-1189: a tick against the mode (an untick under Everyone, a tick under Nobody) turns the good to Custom, new recruits as they
      // were (Everyone: yes, Nobody: no); an untick under Nobody (a unit the floor kept on, freed since) keeps Nobody
      const th = !!findUnit(s, cmd.unit)?.thrall, was = goodAccess(s, th, cmd.good);
      if ((was.mode === 'everyone' && !cmd.on) || (was.mode === 'nobody' && cmd.on)) setGoodAccess(s, th, cmd.good, { mode: 'custom', recruits: was.mode === 'everyone' });
      holdNobody(s, th); // a good switched on may free a unit the floor kept on another good's Nobody
      return info(ev, `${findUnit(s, cmd.unit)?.name}: ${cmd.good} ${cmd.on ? 'ticked' : 'unticked'}.`);
    }
    case 'accessMode': { // D-1189 (D-1103 point 773): Everyone ticks every unit of the tab's side, Nobody unticks each one D-0450's floor lets go
      const th = isDread(cmd.need), units = th ? s.roster.thralls : s.roster.mercs, was = goodAccess(s, th, cmd.good);
      if (!rationItems(s, cmd.need).some(i => i.goods.includes(cmd.good))) return err(ev, `${cmd.good} is not on the ${needName(cmd.need)} tab.`);
      if (cmd.mode === 'custom') {
        setGoodAccess(s, th, cmd.good, { mode: 'custom', recruits: was.mode === 'custom' ? was.recruits : was.mode === 'everyone' });
        return info(ev, `${cmd.good}: custom, pick who draws it.`);
      }
      for (const m of units) {
        const off = s.base.noAccess[m.id] ?? [];
        if (cmd.mode === 'everyone') { s.base.noAccess[m.id] = off.filter(g => g !== cmd.good); if (!s.base.noAccess[m.id]!.length) delete s.base.noAccess[m.id]; }
        else if (!off.includes(cmd.good) && !accessLock(s, m.id, cmd.good)) s.base.noAccess[m.id] = [...off, cmd.good];
      }
      setGoodAccess(s, th, cmd.good, { mode: cmd.mode, recruits: cmd.mode === 'everyone' });
      holdNobody(s, th); // Everyone may free units the floor kept on another good's Nobody
      const kept = accessView(s, cmd.need, cmd.good).kept;
      return info(ev, cmd.mode === 'everyone' ? `${cmd.good}: everyone draws it.` : `${cmd.good}: nobody draws it.${kept.length ? ` Kept on (last good of a basic need): ${kept.map(k => k.name).join(', ')}.` : ''}`);
    }
    case 'accessRecruits': { // D-1189: under Custom, what a unit joining later gets
      const th = isDread(cmd.need), was = goodAccess(s, th, cmd.good);
      if (was.mode !== 'custom') return err(ev, `${cmd.good} is not on Custom.`);
      setGoodAccess(s, th, cmd.good, { mode: 'custom', recruits: cmd.on });
      return info(ev, `${cmd.good}: new recruits ${cmd.on ? 'get it' : 'go without it'}.`);
    }
    case 'bestFit': { // D-1103 point 1009: every Best fit move at once, as giveRelic gives them
      if (s.phase !== 'plan' || !relicMenuOpen(s)) return err(ev, 'Not now.');
      const moves = bestFit(s, cmd.skip ?? []);
      if (!moves.length) return info(ev, 'Every unit already holds its best fit.');
      for (const m of moves) applyBaseCommand(s, { t: 'giveRelic', relic: m.relic.id, unit: m.unit.id }, ev);
      return;
    }
    case 'giveRelic': { // D-1179: the Relic menu; the unit's own relic back to the stock; a relic another holds moves; it works at once (point 1033)
      // D-1103 point 1009: sent straight from the GUI's ranked list (outside the listed choices), so it checks the phase itself
      const r = s.roster.relics.find(x => x.id === cmd.relic), u = allUnits(s).find(x => x.id === cmd.unit);
      if (s.phase !== 'plan') return err(ev, 'Relics are given while planning.');
      if (!relicMenuOpen(s)) return err(ev, `Build the ${RELIQUARY} to give relics.`);
      if (!r || !u || !canHoldRelic(s, u.id)) return err(ev, u?.thrall ? `Thralls hold a relic from the ${RELIQUARY}'s tier ${P.slots.thrallTier}.` : 'That unit cannot hold a relic.');
      if (r.holder === u.id) return err(ev, `${u.name} already holds ${r.name}.`);
      const cur = relicOf(s, u.id), was = holderOf(s, r);
      if (cur) { cur.holder = null; delete cur.given; }
      if (!r.holder) tally(s, 'place'); // moving a held relic is not progress (D-0292: no reward for rotating)
      r.holder = u.id; r.given = s.week;
      info(ev, `${u.name} holds ${r.name}${was ? ` (from ${was.name})` : ''}${cur ? `; ${cur.name} goes back to the stock` : ''}. It works at once.`); // D-1103 point 1033
      return bark(s, u, 'gift', ev); // D-0626: given a relic; a thrall too (D-1103 point 1385)
    }
    case 'takeRelic': { // D-1103 point 1327: offered wherever a held relic shows (the Relic menu's card and Who gains, the merc card)
      const r = s.roster.relics.find(x => x.id === cmd.relic), u = r ? holderOf(s, r) : undefined;
      if (s.phase !== 'plan') return err(ev, 'Relics are taken off while planning.');
      if (!r?.holder) return err(ev, 'Nobody holds that relic.');
      r.holder = null; delete r.given;
      return info(ev, `${r.name} taken off${u ? ` ${u.name}` : ''}, back to the stock.`);
    }
    case 'theme': {
      // D-0303, D-0308: only the Job's title, flavor and wanted traits change (the AI fills them, stage 6);
      // skill, slots and output never do. The Dormitory cannot be themed (D-0300). Renovation cost: the balancer's (free for now).
      const b = s.base.buildings[cmd.building], text = cmd.text.trim().slice(0, 200);
      if (!b || b.name === 'Dormitory' || !text) return err(ev, `${cmd.building} can't be themed.`);
      b.theme = { text, title: JOBS[b.name]?.find(j => j.kind === 'worker')?.name ?? b.name, flavor: '', traits: [] };
      themeRequest(s, b); // ui-ai.md: the theme call (D-0303); with the AI off the default title stands
      return info(ev, `${b.name} themed: "${text}".`);
    }
  }
}

export { needItems };
