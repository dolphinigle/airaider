// engine/base/actions.ts: the base screens' choices and the BaseCommands. Screens: base (+ Build), research (D-0453: every
// purchase: research, builds, every building's tree, the gold levels: per good on production, per building elsewhere, D-0491, D-1018), building (its card and mini tree), jobs, dorm, cells,
// needs (one tab per need), stock (read only). Ids: bd rs ru bo gb up tog tick as un acc rel unrel dis en (ARCHITECTURE.md "Choice
// ids"). Design: base.md, prestige.md, ui-ai.md "Screens".

import { P } from '../params';
import { ALL_SKILLS, BUILDINGS, BUILDING_NAMES, DREADS, GENDERS, RACES, raceLabel, JOBS, NEEDS, QUALITY_VALUES, RELIC_SKILLS, RESEARCH, RESEARCH_NODES, SKILL_ATTR, isBattleSkill, parentsMet, type RelicType, type SkillName } from '../data';
import type { BaseCommand, BuildingState, Choice, GameEvent, GameState, Merc, PrestigeEntry, Relic, RelicSlotRef, Want, Wp } from '../types';
import { pick, seedRng } from '../rng';
import { INN_SEEK_NODE, KIN_BUILDINGS, injuryLabel, worstInjury, gendersWord, kinOf, kinOpen, kinStrength, kinStrengths, isLocked, PIT, slotTypeOf, openForge, effLevel, effLevelText, roomEffectText, minStar, timesText, traitMorale, traitTerror, valueBonus } from '../roster';
import { allUnits, err, findUnit, hash, hashPick, idNum, info, round1, tally } from '../util';
import { themeRequest } from '../text';
import { needFree } from '../events/read';
import { awayIds, loanedOut } from '../contracts/read';
import {
  activeNodes, activeSlots, activeTier, placeTier, applyEff, askText, canWork, costText, dimsAt, fitsSlot, jobsOf, pay, prestigeCovers, prestigeFree, relicIn, sameSlot, shortOf,
  slotAsk, slotOpen, slotScore, slotUnit, slotWants, workJob, workerMods, workerW, relicMod,
} from './rules';
import { bark } from '../quest/dialogue';
import { AUTO_NODE, BEDS_NODE, PLACE_NODE, WARD_NODE, FORGE, hasPlaceNode, placeName, NEED_OF, RELIC_NODE, autoNodeCost, baseSlots, boostCost, boostGoods, buildCost, copyTier, goldLevelCap, goldLevelCost, goodValue, hasEff, hasGoldBranch, isHousing, isPrestigeBuilding, isProduction, nodeCost, relicNodeCost, researchDepth, treeOf, unitWork, nodeRecipes, recipeText, type Cost, type NodeDef } from './tree';
import { TRAINING, applyLessonCommand, awayNow, isTrainer, lessonFor, lessonsFor, taughtStudents, trainingChoices } from './training';
import { accessLock, goodLevel, hasAccess, healFeeText, levelCap, needItems, needServing, prestigeSources, projectedPrestigeWp, rationItems, servedItems, unlockedGoods } from './week';
import { figText, toggleCap, toggleLevel, toggleText } from './wp';
import { PORTIONS_NAME, buildTier as nodeBuildTier, isDread, itemDrawShare, itemPoints } from './tree';
import { NEED_BUILDING, needName } from '../data';
import { buildingWp, staffOf, workerWp, wpCtx } from './wp';
import { AUTO_NEXT, autoNodeReady, autoOn, boostMods, lastGood, startTiles, tileGood, tileKeys, tileLabel, tilePrice, tileRecipe } from './tiles';
import { T5_NODE, hasBlueprint, raceSearched, t5Blueprint } from '../factions/keys';
import { FACTION_OF_RACE } from '../data/factions';
import { buyTopUp, stallTopUp, topUpGoodsText, type StallTopUp } from './stall';

// ------------------------------------------------------------ reads the screens share

/** E-0039 playtest r2: a research choice said nothing of the build it opens (Smithy: ◆4 spent, then 400 g and planks found). */
const jobHint = (name: string): string => {
  const j = JOBS[name]?.[0], need = NEED_OF[name];
  // a need building names what it serves first (E-0039 playtest r3: the Tavern stood idle until a water yield was bought)
  const t1 = need ? needItems(need).filter(i => i.tier === 1) : [];
  const serves = t1.length ? `; serves ${need}: ${t1.map(i => (i.goods.length ? `${i.label} (${i.goods.join('/')})` : `${i.label} (no goods)`)).join(', ')}` : '';
  return `${madeHint(name)}${j ? `; Job ${j.name}${j.skill ? ` (${j.skill})` : ''}` : ''}${serves}`;
};
/** D-1103 point 318: what a production building's research or Build opens making of, with its materials ("; makes woodenware from wood"); '' none. */
const madeHint = (name: string): string => { const t = recipeText(nodeRecipes(name, 'build'), true); return t ? `; makes ${t}` : ''; };
/** A node's buy as its listed choice says it: its label, then the materials of the good it opens (D-1103 point 318: "Yield: bread from flour + water"). */
const buyLabel = (b: BuildingState, n: NodeDef, copies: number): string => { const t = recipeText(nodeRecipes(b.name, n)); return `${nodeLabel(b, n, copies)}${t ? ` ${t}` : ''}`; };

/** D-1103 point 557 (D-1136): research and Prestige purchases open once ANY Prestige building stands (D-0300, D-0307: unstaffed, any tier;
 *  was the Library only). The name stays: the default company's first Prestige building is the Library (START_RESEARCH). */
export const libraryOpen = (s: GameState): boolean => Object.keys(s.base.buildings).some(isPrestigeBuilding);
/** The words for a shut research: the first Prestige building the company owns (the default company's Library). */
export const firstPrestigeText = 'build a Prestige building first (the Library)';

/** Buildings research has unlocked and that are not built yet (+ Build lists these, D-0317, D-0320). */
export const buildable = (s: GameState): string[] => s.base.research.filter(n => BUILDINGS[n] && !s.base.buildings[n]);

/** D-0307: research costs Prestige only: one Prestige price a tier (P.prestige.purchase, balance-numbers.md "Time"), read at the building's build tier. */
export function researchCost(_s: GameState, id: string): number {
  return P.prestige.purchase[nodeBuildTier(id) - 1] ?? 0;
}
/** Every research node not yet owned, in data order (the rs<n> numbering), with whether its parents are owned. */
export function researchOpen(s: GameState): { id: string; section: string; ready: boolean; cost: number }[] {
  return RESEARCH.sections.flatMap(sec => sec.nodes.filter(n => !s.base.research.includes(n.id)).map(n => ({
    id: n.id, section: sec.name, ready: parentsMet(n, s.base.research), cost: researchCost(s, n.id),
  })));
}
/** The relic-slot node is open once any building reaches tier 2 (base.md Open details). */
export const relicNodeReady = (s: GameState): boolean => !s.base.relicSlots && Object.values(s.base.buildings).some(b => b.tier >= 2);

/** The tier a building must run at to buy a node's next copy: a tier step from the tier below, the rest at their own (D-0303). */
export const needTier = (n: NodeDef, copies: number): number => (n.kind === 'tier' ? n.tier - 1 : copyTier(n, copies));
/** A node's next copy as shown: "Farmer slot 2", "Room 5", "Tier 2". */
export const nodeLabel = (b: BuildingState, n: NodeDef, copies: number): string =>
  n.kind === 'slot' ? `${n.label} ${b.jobs[n.job!]!.slots + 1}` : n.kind === 'room' ? `${n.label} ${b.rooms.length + 1}` : n.kind === 'yield' ? `Yield: ${n.label}` : n.max === 1 ? n.label : `${n.label} #${copies + 1}`;

/** One node's state on a building's tree: copies owned, the next copy's cost, and why it can't be bought now (or null). `gate`: the
 *  reason before its cost (null: only the cost stands in the way, or nothing), which D-1157's buy-and-upgrade reads. */
export function nodeState(s: GameState, b: BuildingState, n: NodeDef, act = activeNodes(s, b)): { copies: number; cost: Cost; blocked: string | null; gate: string | null } {
  const copies = b.nodes[n.id] ?? 0, cost = nodeCost(b.name, n, copies);
  let blocked: string | null = null, gate: string | null = null;
  if (n.max != null && copies >= n.max) blocked = 'maxed';
  else if (n.parent !== 'b' && !act[n.parent]) blocked = `needs ${treeOf(b.name).find(x => x.id === n.parent)?.label ?? n.parent}`;
  else if (n.kind === 'slot' && JOBS[b.name]?.[n.job!]?.kind === 'patient' && !act[BEDS_NODE]) blocked = 'needs Patient beds'; // D-0799: a second bed after the first
  else if (n.kind === 'slot' && JOBS[b.name]?.[n.job!]?.kind === 'worker' && hasPlaceNode(b.name) && !act[PLACE_NODE]) blocked = `needs ${placeName(b.name)}`; // D-1016: a second place after the first
  else if (needTier(n, copies) > activeTier(act)) blocked = `opens at T${needTier(n, copies)}`;
  else if (n.id === T5_NODE && !hasBlueprint(s, t5Blueprint(b.name))) blocked = `needs the ${b.name} T5 blueprint (a faction's gift at favour 1000)`; // D-1122 (D-1103 points 368, 409)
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
    const res = s.base.prestige.entries.find(e => e.kind === 'research' && e.building === building), cost = buildCost(building);
    if (!buildable(s).includes(building) || res?.disabled || !shortOf(s, cost).length) return null;
    const t = stallTopUp(s, cost);
    return t ? { cost, topUp: t, what: `building the ${building}`, label: `build ${building}` } : null;
  }
  const b = s.base.buildings[building], n = treeOf(building).find(x => x.id === node);
  if (!b || !n) return null;
  const st = nodeState(s, b, n);
  if (st.gate || !st.blocked) return null;
  const t = stallTopUp(s, st.cost);
  return t ? { cost: st.cost, topUp: t, what: `${building}: ${nodeLabel(b, n, st.copies)}`, label: `upgrade ${building}: ${buyLabel(b, n, st.copies)}` } : null;
}
/** D-1157: the buy-and-upgrade choice beside a short buy (`id`: the plain choice's id + "buy"), or [] when topUpFor finds none. */
function topUpChoice(s: GameState, id: string, building: string, node?: string): Choice[] {
  const v = topUpFor(s, building, node);
  if (!v) return [];
  const t = v.topUp, goods = t.goods.map(x => ({ good: x.good, units: x.units, gold: x.gold }));
  return [{
    id: `${id}buy`, label: `Buy ${topUpGoodsText(t)} (${t.gold} g) and ${v.label} (${costText(v.cost)})`, group: node == null ? 'build' : 'upgrade',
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
  cost: Cost;              // the next level: gold only (D-1018)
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
      const copies = b.boosts?.[good] ?? 0, cost = boostCost(good, copies), mod = mods[good] ?? 0, pct = P.base.goldBranch.pct;
      const rows = w?.tiles?.tiles.filter(r => r.good === good) ?? [];
      const made = rows.reduce((a, r) => a + r.units, 0), bound = rows.filter(r => r.state === 'worked' || (r.state === 'part' && !r.needs?.length)).reduce((a, r) => a + r.units, 0);
      const nextMade = made + (E + mod > 1e-9 ? (bound * pct) / (E + mod) : 0);
      // D-0894: each tile's extra units at its own recipe's work
      const gainGold = (E + mod > 1e-9 ? rows.filter(r => r.state === 'worked' || (r.state === 'part' && !r.needs?.length)).reduce((a, r) => a + ((r.units * pct) / (E + mod)) * unitWork(good, r.recipe), 0) : 0) * P.base.wpToGold;
      const sh = shortOf(s, cost);
      const blocked = !libraryOpen(s) ? firstPrestigeText : b.tier < P.base.goldBranch.fromTier ? goldLevelGate : sh.length ? `short of ${sh.join(' and ')} (${costText(cost, s)}; have ${s.gold} g)` : null;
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
  cost: Cost;              // the next level: gold and Prestige held (D-1018)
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
    const blocked = !libraryOpen(s) ? firstPrestigeText : b.tier < P.base.goldBranch.fromTier ? goldLevelGate : cap != null && levels >= cap ? 'capped' : sh.length ? `short of ${sh.join(' and ')} (${costText(cost, s)}; ◆${prestigeFree(s)} free, ${s.gold} g)` : null;
    out.push({ building: name, levels, cap, cost, blocked, id: goldLevelId(name) });
  }
  return out;
}
function goldLevelChoices(s: GameState): Choice[] {
  return goldLevelView(s).filter(v => !v.blocked).map(v => ({
    id: v.id, label: `Gold level ${v.levels + 1} at ${v.building} (+${Math.round(P.base.goldBranch.pct * 100)}% its output; ◆${v.cost.prestige} held + ${v.cost.gold} g)`,
    group: 'boost', cmd: { t: 'goldLevel', building: v.building }, preview: { gold: v.cost.gold, prestige: v.cost.prestige, freeAfter: prestigeFree(s) - v.cost.prestige, levels: v.levels, cap: v.cap },
  }));
}
const round2 = (x: number): number => Math.round(x * 100) / 100;
/** D-0453, D-1018: the production gold levels bought so far over the base (copies) and the gold they cost (each at its price then: boostCost is a pure function of the level). */
export function boostTotals(s: GameState): { copies: number; gold: number } {
  let copies = 0, gold = 0;
  for (const b of Object.values(s.base.buildings)) for (const [g, n] of Object.entries(b.boosts ?? {})) for (let k = 0; k < n; k++) { copies++; gold += boostCost(g, k).gold; }
  return { copies, gold };
}
/** A production gold level's payback words (both UIs): the weeks, or why it would have made no more last week. */
export const paybackText = (v: BoostView): string =>
  v.payback != null ? `pays back in ~${v.payback} wk${v.capped ? ' (capped by its make-until target or inputs)' : ''}`
    : v.made > 0 ? 'no more last week: its make-until target or inputs, not WP, stopped it' : 'none made last week';
/** One production gold level as a line (both UIs' text): "wood at Work Yard: Lv 1, +5% → +10% effectiveness · next 225 g · made 6 → 6.3 last week · pays back in ~16 wk". */
export const boostText = (v: BoostView): string =>
  `${v.good} at ${v.building}: Lv ${v.copies}, +${Math.round(v.factor * 100)}% → +${Math.round(v.next * 100)}% effectiveness · next ${v.cost.gold} g · made ${v.made} → ${v.nextMade} last week · ${paybackText(v)}`;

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
  const name = kind === 'room' ? 'Dormitory' : 'Prison', b = s.base.buildings[name];
  const n = b ? treeOf(name).find(x => x.kind === 'room') : undefined;
  const blocked = b && n ? nodeState(s, b, n).blocked : null;
  const tier = blocked?.match(/^opens at T(\d)/)?.[1];
  const step = !b ? `build the ${name}` : tier ? `the next ${kind} opens at ${name} Tier ${tier}` : blocked === 'maxed' ? `every ${kind} is built` : `buy a ${kind} at the ${name}`;
  return kind === 'room' ? `No free Dormitory room: ${step}; or dismiss a merc (its card) to hire.` : `No free cell: ${step}; or sell a thrall (Market) or send one back to the pens (Pens).`; // D-0857: a thrall comes only from the Warden breaking a captive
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
 * The state as it would stand with one relic moved to `slot` (null: taken out; the slot's old relic comes out): a shallow
 * view for projections only. A relic in a Prestige building also lifts its output (relic mod) and the Museum's bonus, so a
 * move is projected whole, never as its star alone (D-0292: before a move, the game shows what would dim).
 */
function withRelicAt(s: GameState, relic: string, slot: RelicSlotRef | null): GameState {
  const cur = slot ? relicIn(s, slot) : undefined;
  const relics = s.roster.relics.map(r => (r.id === relic ? { ...r, slot } : cur && r.id === cur.id ? { ...r, slot: null } : r));
  return { ...s, roster: { ...s.roster, relics } };
}

/** D-0292: next week's projected Prestige held and the dims if a relic leaves its slot (the unrel choice's preview; a placed
 *  relic's sale at the Market pulls it out the same way, so both UIs show it before the sale). */
export const unplacePreview = (s: GameState, relic: string): { held: number; dims: { label: string; eff: number }[] } => projectDims(withRelicAt(s, relic, null), 0);

/** Every relic slot that is open now: buildings (the global node), rooms and cells (their housing node). */
export function openSlots(s: GameState): RelicSlotRef[] {
  const out: RelicSlotRef[] = [];
  for (const b of Object.values(s.base.buildings).sort((x, y) => x.pos - y.pos)) {
    const ref: RelicSlotRef = { kind: 'building', building: b.name };
    if (slotOpen(s, ref)) out.push(ref);
    b.rooms.forEach((_, i) => { const r: RelicSlotRef = { kind: b.name === 'Dormitory' ? 'room' : 'cell', index: i }; if (slotOpen(s, r)) out.push(r); });
  }
  return out;
}
export const slotName = (_s: GameState, r: RelicSlotRef): string => (r.kind === 'building' ? r.building : `${r.kind} ${r.index + 1}`);

// ------------------------------------------------------------ choices

/** Choices on the base screens this module owns; phase 'plan' only (loop.md: everything at home happens before End week). */
export function baseChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen;
  switch (sc.name) {
    case 'base': return buildChoices(s);
    // the designer, 2026-11-14: "disable building straight from research screen. makes no sense": a building is built on the Base screen only
    case 'research': return [...researchChoices(s), ...treeBuyChoices(s), ...boostChoices(s), ...goldLevelChoices(s), ...entryChoices(s, () => true), ...treeChoices(s)];
    case 'building': return sc.id && s.base.buildings[sc.id] ? [...buildingChoices(s, s.base.buildings[sc.id]!), ...(sc.id === PIT ? trainingChoices(s) : [])] : [];
    // D-1096 point 40: the Training Pit's lessons are set on the Pens (its trainees live there), with its Trainer places
    case 'pens': return s.base.buildings[PIT] && !s.screen.id ? [...trainingChoices(s), ...assignFor(s, s.base.buildings[PIT]!, allUnits(s)), ...unassignFor(s, [s.base.buildings[PIT]!])] : trainingChoices(s);
    case 'jobs': return jobsChoices(s);
    case 'training': return s.base.buildings[TRAINING] && !s.screen.id ? [...trainingChoices(s), ...assignFor(s, s.base.buildings[TRAINING]!, allUnits(s)), ...unassignFor(s, [s.base.buildings[TRAINING]!])] : trainingChoices(s);
    case 'dorm': case 'cells': return housingChoices(s, sc.name === 'dorm' ? 'Dormitory' : 'Prison');
    case 'merc': return sc.id ? mercSlotChoices(s, sc.id) : [];
    // D-0426 item 5: a relic goes into a slot from where it is found: the Stock screen places any loose relic into any open slot
    // that takes it (or swaps one out); the forge screen places the relic it just made
    case 'stock': return relicChoices(s, openSlots(s), () => true, false);
    // D-0802: the Forge's screen: its one Forger place (assign, unassign) and the relic it last made, placed from its reveal
    case 'forge': {
      const b = s.base.buildings[FORGE], f = s.roster.forged?.relic;
      return [...(b ? [...assignFor(s, b, allUnits(s)), ...unassignFor(s, [b])] : []), ...(f ? relicChoices(s, openSlots(s), r => r.id === f, false) : [])];
    }
    case 'needs': return needsChoices(s, sc.id);
    default: return [];
  }
}

function buildChoices(s: GameState): Choice[] {
  return buildable(s).flatMap(name => {
    const cost = buildCost(name), res = s.base.prestige.entries.find(e => e.kind === 'research' && e.building === name);
    if (res?.disabled) return [];
    if (shortOf(s, cost).length) return topUpChoice(s, buildId(name), name); // D-1157: short only of stall goods
    // ids stable across builds: the building's place in the ledger (E-0039 playtest r3)
    return [{ id: buildId(name), label: `Build ${name} (${costText(cost)}${madeHint(name)})`, group: 'build', cmd: { t: 'build', building: name }, preview: { ...cost } }];
  });
}

const RESEARCH_ORDER = RESEARCH.sections.flatMap(sec => sec.nodes.map(n => n.id));
/** The choice ids both UIs show for one building's buys (stable across buys: the building's ledger place, its research place, its
 * node's place in treeOf), so a read helper can name the id a listed choice will carry. */
export const buildId = (name: string): string => `bd${BUILDING_NAMES.indexOf(name) + 1}`;
export const researchId = (name: string): string => `rs${RESEARCH_ORDER.indexOf(name) + 1}`;
/** D-0491: the retired Effectiveness node held place 1 of every tree but housing's; its number is not reused, so ids stay as they were. */
export const buyId = (name: string, nodeIndex: number): string => `ru${BUILDING_NAMES.indexOf(name) + 1}n${nodeIndex + 1 + (isHousing(name) ? 0 : 1)}`;
export const goldLevelId = (name: string): string => `gb${BUILDING_NAMES.indexOf(name) + 1}`;
export const boostId = (name: string, goodIndex: number): string => `bo${BUILDING_NAMES.indexOf(name) + 1}g${goodIndex + 1}`;
function researchChoices(s: GameState): Choice[] {
  if (!libraryOpen(s)) return [];
  const free = prestigeFree(s), out: Choice[] = [];
  researchOpen(s).forEach(r => { // ids stable across research: the node's place in the tree (E-0039 playtest r3)
    if (r.ready && prestigeCovers(r.cost, free)) out.push({ id: researchId(r.id), label: `Research ${r.id} (${r.section}, ◆${r.cost}; then build ${costText(buildCost(r.id))}${jobHint(r.id)})`, group: 'research', cmd: { t: 'research', building: r.id }, preview: { prestige: r.cost, freeAfter: free - r.cost } });
  });
  const ac = autoNodeCost(); // D-0549: the paid Auto tiles research (gold only)
  if (autoNodeReady(s) && !shortOf(s, ac).length) out.push({ id: 'rsauto', label: `Research ${AUTO_NODE}: a Manual/Auto switch on every production building (${costText(ac)}; Auto makes the lowest stock first until its target)`, group: 'research', cmd: { t: 'research', building: AUTO_NODE }, preview: { ...ac } });
  const rc = relicNodeCost();
  if (relicNodeReady(s) && !shortOf(s, rc).length) out.push({ id: 'rsrelic', label: `Research ${RELIC_NODE}: a relic slot in every building (${costText(rc)})`, group: 'research', cmd: { t: 'research', building: RELIC_NODE }, preview: { ...rc } });
  return out;
}

/**
 * D-0453: Research holds every purchase: each built building's tree nodes that can be bought now (the same `buy` command as its
 * card's up<n>), ids stable across buys: ru<the building's ledger place>n<the node's place in its tree>.
 */
function treeBuyChoices(s: GameState): Choice[] {
  const out: Choice[] = [];
  for (const name of BUILDING_NAMES) {
    const b = s.base.buildings[name];
    if (!b) continue;
    const act = activeNodes(s, b);
    treeOf(name).forEach((n, i) => {
      const st = nodeState(s, b, n, act);
      if (!st.blocked) out.push({ id: buyId(name, i), label: `Buy ${name}: ${buyLabel(b, n, st.copies)} (${costText(st.cost, s)})`, group: 'upgrade', cmd: { t: 'buy', building: name, node: n.id }, preview: { ...st.cost, freeAfter: prestigeFree(s) - st.cost.prestige } });
      else if (!st.gate) out.push(...topUpChoice(s, buyId(name, i), name, n.id)); // D-1157
    });
  }
  return out;
}
/** D-0453, D-1018: the production gold levels that can be bought now (gold only), each with its cost, output now and next, and payback. */
function boostChoices(s: GameState): Choice[] {
  return boostView(s).filter(v => !v.blocked).map(v => ({
    id: v.id, label: `Gold level ${v.copies + 1} for ${v.good} at ${v.building} (+${Math.round(v.factor * 100)}% → +${Math.round(v.next * 100)}% ${v.good} effectiveness; ${v.cost.gold} g; ${paybackText(v)})`,
    group: 'boost', cmd: { t: 'boost', building: v.building, good: v.good },
    preview: { gold: v.cost.gold, prestige: 0, copies: v.copies, factor: v.factor, next: v.next, made: v.made, nextMade: v.nextMade, payback: v.payback, capped: v.capped },
  }));
}

/** prestige.md "The mock": an owned building's node opens its own tree (rsb<n>: the building card, by grid order). */
function treeChoices(s: GameState): Choice[] {
  if (!libraryOpen(s)) return [];
  return Object.values(s.base.buildings).sort((x, y) => x.pos - y.pos).map((b, i) => ({
    id: `rsb${i + 1}`, label: `Open ${b.name}'s tree`, group: 'open', cmd: { t: 'open', screen: 'building', id: b.name } as const,
  }));
}

/** Disable / Enable for the in-use entries that pass `keep` (dis<k>/en<k>, k = the entry's place in the list). */
function entryChoices(s: GameState, keep: (e: PrestigeEntry) => boolean): Choice[] {
  const free = prestigeFree(s), out: Choice[] = [];
  s.base.prestige.entries.forEach((e, i) => {
    if (!keep(e)) return;
    if (!e.disabled) out.push({ id: `dis${i + 1}`, label: `Disable ${e.label} (frees ◆${e.cost}; no refund)`, group: 'prestige', cmd: { t: 'disable', entry: e.id } });
    else if (prestigeCovers(e.cost, free)) out.push({ id: `en${i + 1}`, label: `Enable ${e.label} (◆${e.cost})`, group: 'prestige', cmd: { t: 'enable', entry: e.id } });
  });
  return out;
}

/** D-0324: the listed "make until" step: the current target (or stock, if higher) plus targetStepWp of the good, to a multiple of 5. */
export function nextTarget(s: GameState, b: BuildingState, g: string): number {
  const from = Math.max(b.targets?.[g] ?? 0, s.stock[g] ?? 0), step = P.base.targetStepWp / goodValue(g);
  return Math.ceil((from + step) / 5) * 5;
}

// D-0325: the level the Job reads (the attribute counted)
const skillOf = (s: GameState, m: Merc, b: string, k: number): number => { const j = workJob(s, b, JOBS[b]![k]!, m); return j.skill ? effLevel(m, j.skill) : 0; };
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
  if (!b || !j || !m || (j.kind !== 'worker' && j.kind !== 'warden')) return 0;
  return round1(workerWp(s, m, building, job));
}

/** Assign choices for one building's free slots: every eligible unit not already there, best in the Job's skill first (D-0320). */
function assignFor(s: GameState, b: BuildingState, units: Merc[], act = activeNodes(s, b)): Choice[] {
  // the building's work now and after the assign, read as the tile reads it: the squad's slots idle (D-0504, D-0505); toggles the stock covers count on both sides
  const out: Choice[] = [], ctx = wpCtx(s, awayNow(s)), staff = staffOf(s, b, ctx, act), w0 = buildingWp(s, b.name, { ctx, act, staff }), now = round1(w0.wp);
  jobsOf(b.name).forEach((j, k) => {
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
      const skips = [...new Set(w.tiles!.tiles.filter(r => r.state === 'skip').map(r => r.why))];
      return skips.length ? `the other tiles skip (${skips.map(x => (x === 'input' ? 'inputs short' : x === 'skill' ? 'a skill gate' : x === 'target' ? 'at target' : x === 'locked' ? 'not made now' : x)).join(', ')}): buy a tile or repaint` : 'no tile left for it: buy a tile';
    };
    const unusedText = (w: Wp | null): string => { const u = unused(w); return u > 0.05 ? `; ${u} WP of its work unused, ${why(w!)}` : ''; };
    units.filter(m => canWork(m, j) && !b.jobs[k]!.workers.includes(m.id) && !((b.name === TRAINING || b.name === PIT) && lessonsFor(s, m.id).some(l => l.building === b.name)) && !isLocked(s, m.id)).sort((x, y) => skillOf(s, y, b.name, k) - skillOf(s, x, b.name, k)) // D-0859: a locked Warden stays
      .forEach(m => { const w = sim(m); out.push({ id: `as${unitNo(s, m)}b${buildingNo(s, b.name)}${jobsOf(b.name).length > 1 ? `j${k + 1}` : ''}`, label: `Assign ${jobLabel(s, m, b.name, k)}${unusedText(w)}`, group: 'jobs', cmd: { t: 'assign', unit: m.id, building: b.name, job: k }, preview: { level: round1(skillOf(s, m, b.name, k)), wp: jobOutput(s, m.id, b.name, k), from: now, to: after(w), ...(unused(w) > 0.05 ? { unused: unused(w), unusedWhy: why(w!) } : {}) } }); });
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
const buildingNo = (s: GameState, name: string): number => Object.values(s.base.buildings).sort((x, y) => x.pos - y.pos).findIndex(b => b.name === name) + 1;
function unassignFor(s: GameState, bs: BuildingState[]): Choice[] {
  return bs.flatMap(b => b.jobs.flatMap((j, k) => j.workers.filter(id => !isLocked(s, id)).map(id => { // D-0859: a locked Warden is freed by the unlock, not here
    const m = findUnit(s, id);
    return { id: m ? `un${unitNo(s, m)}` : `un${id}`, label: `Unassign ${m?.name ?? id} from ${JOBS[b.name]![k]!.name} @ ${b.name}`, group: 'jobs', cmd: { t: 'unassign', unit: id } } as Choice;
  })));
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
    ALL_SKILLS.forEach((k, i) => { if (k !== b.seek) out.push({ id: `sk${i + 1}`, label: `Look for ${k} ${noun}s (a ${noun} has ${k} ${odds}, free)`, group: 'seek', cmd: { t: 'innSeek', skill: k, ...on } }); });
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
    if (s.base.autoTiles) out.push({ id: 'ta', label: `Switch ${b.name}'s tiles to ${b.auto ? 'Manual' : 'Auto (lowest stock first until its target)'}`, group: 'production', cmd: { t: 'tileMode', building: b.name, auto: !b.auto } });
    const price = tilePrice(b);
    if (price <= s.gold) out.push({ id: 'tb', label: `Buy tile ${b.tiles.length + 1} at ${b.name} (${price} g; it starts as ${autoOn(s, b) ? AUTO_NEXT : lastGood(b) ? tileLabel(lastGood(b)!) : 'empty'})`, group: 'production', cmd: { t: 'buyTile', building: b.name }, preview: { gold: price, prestige: 0 } });
    // D-0324: make-until targets: raise a good's by a step (mk<n>), clear one (mk<n>x); any number: the free `makeUntil` command
    unlockedGoods(s, b, act).forEach((g, i) => {
      const cur = b.targets?.[g];
      out.push({ id: `mk${i + 1}`, label: `Make ${g} until ${nextTarget(s, b, g)}${cur != null ? ` (target ${cur})` : ''}`, group: 'production', cmd: { t: 'makeUntil', building: b.name, good: g, n: nextTarget(s, b, g) } });
      if (cur != null) out.push({ id: `mk${i + 1}x`, label: `Clear the ${g} target (${cur})`, group: 'production', cmd: { t: 'makeUntil', building: b.name, good: g, n: null } });
    });
  }
  out.push(...assignFor(s, b, allUnits(s), act), ...unassignFor(s, [b]));
  // its relic slot (D-0300: any relic fits; D-0427's Type gate is the next stage)
  const slot: RelicSlotRef = { kind: 'building', building: b.name };
  if (slotOpen(s, slot)) out.push(...relicChoices(s, [slot]));
  out.push(...entryChoices(s, e => e.building === b.name));
  return out;
}

function jobsChoices(s: GameState): Choice[] {
  const bs = Object.values(s.base.buildings).sort((x, y) => x.pos - y.pos);
  const working = new Set(bs.flatMap(b => b.jobs.flatMap(j => j.workers)));
  const idle = allUnits(s).filter(m => !working.has(m.id));
  return [...bs.flatMap(b => assignFor(s, b, idle)), ...unassignFor(s, bs)];
}

const dimText = (d: { label: string; eff: number }[]): string => (d.length ? ` (next week dims: ${d.map(x => `${x.label} ${Math.round(x.eff * 100)}%`).join(', ')})` : '');
/** Place (rel<n>: each unplaced relic into each given slot) and take out (unrel<n>), with the dims a move would cause (D-0292). */
/** What a relic would do in a slot, from its score (E-0039 playtest r3: the choice named only the stars, so a +4% building slot and a +1.5 Morale room looked alike). */
function relicEffect(s: GameState, r: Relic, slot: RelicSlotRef): string {
  const score = slotScore(r, slotWants(s, slot)), vb = valueBonus(r); // relics.md section 4: Value's small bonus on the effect
  if (slot.kind === 'building') return `score ${round1(score)}: +${Math.round(relicMod(score) * vb * 100)}% output`;
  // D-1022: a room's (cell's) relic folds Morale (Terror) and its Skill and Attribute qualities' bonus on the unit living there
  const u = slotUnit(s, slot), fx = roomEffectText(r, u);
  return `score ${round1(score)}: +${round1(score * (slot.kind === 'cell' ? P.morale.cellRelicPerPoint : P.morale.roomRelicPerPoint) * vb + (slot.kind === 'cell' ? traitTerror(r) : traitMorale(r)))} ${slot.kind === 'room' ? 'Morale' : 'Terror'}${fx === 'no Skill or Attribute quality' ? '' : `, ${fx}`}`; // D-0427: Blessed (D-1063: in a cell too, as Terror)
}
/** Stable ids: rel<relic's number><slot> (r<room>, c<cell>, b<building>) and unrel<relic's number>, so a chain of
 *  placements never slides onto another relic or room as the list shrinks (E-0039 playtest r4). */
const slotCode = (s: GameState, slot: RelicSlotRef): string =>
  (slot.kind === 'building' ? `b${buildingNo(s, slot.building)}` : `${slot.kind === 'room' ? 'r' : 'c'}${slot.index + 1}`);
/**
 * D-0427: only a loose relic whose Type the slot asks for is offered (the screens say why the rest do not fit: rules' unfitText).
 * D-0426 item 5: each place choice names the slot's asked Type and, over a relic already there (a swap), the score it replaces;
 * its preview adds `ask`, `score` and `gain` to the projected dims.
 */
function relicChoices(s: GameState, slots: RelicSlotRef[], which: (r: Relic) => boolean = () => true, takeOut = true): Choice[] {
  const loose = s.roster.relics.filter(r => !r.slot && which(r)), place: Choice[] = [], take: Choice[] = [];
  for (const slot of slots) {
    const cur = relicIn(s, slot);
    for (const r of loose.filter(x => fitsSlot(s, x, slot))) {
      const p = projectDims(withRelicAt(s, r.id, slot), 0), f = fitOf(s, r, slot, cur ?? null);
      const swap = cur ? ` (replaces ${cur.name}, score ${round1(f.now)} → ${round1(f.score)})` : '';
      place.push({
        id: `rel${idNum(r.id)}${slotCode(s, slot)}`, label: `Place ${r.name} (${r.star}★ ${r.type}; ${f.effect}) in ${slotName(s, slot)}, takes ${f.ask.join(' or ')}${swap}${dimText(p.dims)}`,
        group: 'relic', cmd: { t: 'placeRelic', relic: r.id, slot }, preview: { ...p, ask: f.ask, score: f.score, gain: f.gain },
      });
    }
    if (cur && takeOut) { const p = unplacePreview(s, cur.id); take.push({ id: `unrel${idNum(cur.id)}`, label: `Take ${cur.name} out of ${slotName(s, slot)}${dimText(p.dims)}`, group: 'relic', cmd: { t: 'unplaceRelic', relic: cur.id }, preview: p }); }
  }
  return [...place, ...take];
}

/** D-0426 item 5: one open slot as seen from a relic: its asked Type, whether the relic fits, what sits there and the score change. */
export interface SlotFit {
  slot: RelicSlotRef; name: string; ask: RelicType[]; fits: boolean;
  cur: Relic | null;       // the relic in it now (placing swaps it back to the stock)
  score: number;           // the relic's slot score there
  now: number;             // the score of the relic there now (0 when empty)
  gain: number;            // score − now
  effect: string;          // what the relic would do there (relicEffect)
  curEffect: string;       // what the relic there now does ('' when empty)
}
function fitOf(s: GameState, r: Relic, slot: RelicSlotRef, cur: Relic | null): SlotFit {
  const ask = slotAsk(s, slot), wants = slotWants(s, slot);
  const score = round1(slotScore(r, wants)), now = round1(cur ? slotScore(cur, wants) : 0);
  return {
    slot, name: slotName(s, slot), ask, fits: ask.includes(r.type), cur, score, now, gain: round1(score - now),
    effect: relicEffect(s, r, slot), curEffect: cur ? relicEffect(s, cur, slot) : '',
  };
}
/**
 * D-0426 item 5 (both UIs' relic assignment): every open slot that asks a Type (an empty room asks none), seen from `r`: fitting
 * slots first, empty before taken, the best score first; the slot `r` sits in is left
 * out. `r` may be a draft's expected relic (the forge's "where it would fit", roster's draftRelic): it needs no id in the stock.
 */
export function slotFits(s: GameState, r: Relic): SlotFit[] {
  const out = openSlots(s).filter(x => slotAsk(s, x).length && !(r.slot && sameSlot(r.slot, x))).map(x => {
    const cur = relicIn(s, x) ?? null;
    return fitOf(s, r, x, cur && cur.id === r.id ? null : cur);
  });
  const rank = (f: SlotFit): number[] => [f.fits ? 0 : 1, f.cur ? 1 : 0, -f.gain];
  return out.sort((a, b) => { const x = rank(a), y = rank(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i]! - y[i]!; return 0; });
}
/** The fits as screen lines (both UIs' text): each fitting slot with its score or effect, then the rest in one line by asked Type. */
export function fitLines(s: GameState, r: Relic, indent = '  '): string[] {
  const fs = slotFits(s, r), ok = fs.filter(f => f.fits), off = fs.filter(f => !f.fits);
  const line = (f: SlotFit): string => `${indent}${f.name} (takes ${f.ask.join(' or ')}): ${f.effect}${f.cur ? `, over ${f.cur.name} (score ${f.now}, ${f.gain >= 0 ? '+' : ''}${f.gain})` : ', empty'}`;
  return [
    ...(ok.length ? ok.map(line) : [`${indent}No open slot takes a ${r.type} now.`]),
    ...(off.length ? [`${indent}Wrong Type for ${off.length}: ${off.map(f => `${f.name} (${f.ask.join('/')})`).join(', ')}`] : []),
  ];
}

/** D-0427, D-1022: the unit card's one slot: its room's (a thrall's cell's) relic, once that slot is open. */
function mercSlotChoices(s: GameState, unit: string): Choice[] {
  const u = allUnits(s).find(m => m.id === unit);
  if (!u) return [];
  const h = s.base.buildings[u.thrall ? 'Prison' : 'Dormitory'], i = h?.rooms.findIndex(r => r.occupant === unit) ?? -1;
  const slots: RelicSlotRef[] = [];
  if (i >= 0) { const r: RelicSlotRef = { kind: u.thrall ? 'cell' : 'room', index: i }; if (slotOpen(s, r)) slots.push(r); }
  return relicChoices(s, slots);
}

function housingChoices(s: GameState, name: string): Choice[] {
  const h = s.base.buildings[name];
  if (!h) return [];
  const out: Choice[] = [], room = treeOf(name).find(n => n.kind === 'room')!;
  const st = nodeState(s, h, room);
  if (!st.blocked) out.push({ id: 'up1', label: `Buy ${nodeLabel(h, room, st.copies)} (${costText(st.cost)})`, group: 'upgrade', cmd: { t: 'buy', building: name, node: room.id }, preview: { ...st.cost } });
  const slots = h.rooms.map((_, i): RelicSlotRef => ({ kind: name === 'Dormitory' ? 'room' : 'cell', index: i })).filter(r => slotOpen(s, r));
  return [...out, ...relicChoices(s, slots)];
}

/** D-0931: what a good draws and gives at a spending level, for both UIs: "0.03 fish a merc-week for 3 points". */
export const levelText = (need: string, good: string, level: number): string => {
  const own = needItems(need).find(i => i.goods.includes(good))?.tier ?? level;
  return `${figText(itemDrawShare(need, good, level, own))} ${good} a ${isDread(need) ? 'thrall' : 'merc'}-week for ${figText(itemPoints(need, level, own))} points`;
};

/**
 * The Needs screen: one tab per need and dread (acc<Need>); inside a tab, a checkbox per unit per good (acc<n>, D-0300): the
 * served goods, or before the building a basic need's ration good (rationItems, D-0451). D-0450: a merc's last good of a basic
 * need has no untick choice (as a blocked node has no buy, the UIs grey it with accessLock's reason) and the command is refused.
 */
function needsChoices(s: GameState, tab: string | undefined): Choice[] {
  const out: Choice[] = [...NEEDS, ...(s.base.buildings['Prison'] ? DREADS : [])].filter(n => n !== tab).map(n => ({ id: `acc${n}`, label: `${(DREADS as readonly string[]).includes(n) ? `Thralls' ${needName(n)}` : n} tab`, group: 'open', cmd: { t: 'open', screen: 'needs', id: n } as const }));
  if (!tab) return out;
  const dread = (DREADS as readonly string[]).includes(tab);
  const goods = [...new Set(rationItems(s, tab).flatMap(i => i.goods))];
  const units = dread ? s.roster.thralls : s.roster.mercs, acc: Choice[] = [];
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
    if (l < cap) lv.push({ id: '', label: `Raise ${g} (${needName(tab)}) to tier ${l + 1}: ${levelText(tab, g, l + 1)} (now ${levelText(tab, g, l)})`, group: 'level', cmd: { t: 'level', need: tab, good: g, level: l + 1 } });
    if (l > i.tier) lvd.push({ id: '', label: `Lower ${g} (${needName(tab)}) to tier ${l - 1}`, group: 'level', cmd: { t: 'level', need: tab, good: g, level: l - 1 } });
  }
  return [...out, ...numbered(acc, 'acc'), ...numbered(lv, 'lvu'), ...numbered(lvd, 'lvd')];
}

// ------------------------------------------------------------ commands

/**
 * A building's relic wants (D-0299, D-0303; mercs.md "What a slot wants"): its Job's skill, the attribute that skill reads (D-0431:
 * an Attribute quality matching the Job's attribute counts toward the score), then one random quality want (D-0427: Type is the
 * slot's gate, dealt apart: dealAsk); the theme's Style comes with the AI theme. Housing has none (its slots are its rooms').
 */
export function rollWants(name: string, rnd: (xs: readonly string[]) => string): Want[] {
  if (!hasEff(name)) return []; // D-1136: the Dormitory has a building relic slot (Quarters)
  const j = JOBS[name]?.find(x => x.kind === 'worker'), out: Want[] = [];
  if (j?.skill) out.push({ group: 'Skill', value: isBattleSkill(j.skill) ? 'Magic' : RELIC_SKILLS.includes(j.skill) ? j.skill : 'Combat' });
  const attr = j?.skill && j.skill in SKILL_ATTR ? SKILL_ATTR[j.skill as SkillName] : null;
  if (attr) out.push({ group: 'Attribute', value: attr });
  const group = rnd(P.slots.buildingWantGroups) as Want['group']; // D-0432: never Style (the theme's)
  if (group === 'Value') { out.push({ group, value: 'Value' }); return out; } // D-1096 point 7: a slot may ask the Value quality
  const value = rnd(QUALITY_VALUES[group].filter(v => !out.some(w => w.group === group && w.value === v)));
  out.push({ group, value });
  return out;
}
export const hashWants = (name: string): Want[] => { let k = 0; return rollWants(name, xs => hashPick(`${name}:${k++}`, xs)); };
/** D-0431: a building's slot Type when nothing deals one from s.rng (a test's makeBuilding): hashed from its name. */
export const hashAsk = (name: string): RelicType[] => slotTypeOf(name); // relics.md section 10 (D-1136): the slot table, no deal

function newEntry(s: GameState, e: Omit<PrestigeEntry, 'id' | 'eff' | 'disabled' | 'week'>): PrestigeEntry {
  const entry: PrestigeEntry = { ...e, id: `pe${s.nextId++}`, eff: 1, disabled: false, week: s.week };
  s.base.prestige.entries.push(entry);
  return entry;
}

/** A freshly built building at tier 1: its Jobs with their included first slots (D-0303, D-0349), a production building's starting tiles (D-0549), housing's starting rooms. */
export function makeBuilding(name: string, pos: number, wants: Want[] = hashWants(name), ask: RelicType[] = hashAsk(name)): BuildingState {
  const def = BUILDINGS[name];
  if (!def) throw new Error(`no building ${name}`);
  const rooms = name === 'Dormitory' ? P.base.dormRooms[0]! : name === 'Prison' ? P.base.cells[0]! : 0;
  return {
    // D-0760, D-1016: a Morale building's worker place is not there until its place upgrade (the Market's Trader until its tier)
    name, tier: 1, nodes: {}, jobs: (JOBS[name] ?? []).map((j, k) => ({ slots: (j.kind === 'worker' && placeTier(name) > 1) || j.kind === 'patient' || j.kind === 'warden' ? 0 : baseSlots(name, k), workers: [] })), toggles: {}, // D-0799: no Patient bed before its upgrade; D-0857: no Warden before the Interrogation Room
    tiles: startTiles(name), relicWants: wants, relicAsk: slotTypeOf(name).length ? ask : [],
    rooms: Array.from({ length: rooms }, (_, i) => ({ variant: i % 4, occupant: null })), theme: null, eff: 1, pos,
  };
}

/** Free plots the base map always shows past its last building (show only, D-0317): room to build at or move to. */
export const SPARE_PLOTS = 3;

/** Each building's plot: its pos, or (two sharing a pos, as a hand-made save can) the next free plot after it, in pos then name order. */
function plotsOf(s: GameState): Map<string, number> {
  const out = new Map<string, number>(), taken = new Set<number>();
  for (const b of Object.values(s.base.buildings).sort((x, y) => x.pos - y.pos || x.name.localeCompare(y.name))) {
    let p = Math.max(0, Math.round(b.pos));
    while (taken.has(p)) p++;
    taken.add(p); out.set(b.name, p);
  }
  return out;
}

/** The base map's plots in order (D-0317, the designer 2026-11-09 "when you decide to build something you have to pick a location",
 *  "yes its show only"): every plot up to the last building's and SPARE_PLOTS more, each with its building or null. Show only: a
 *  plot changes no number (work order is the ledger's, base.md); it orders the map and the b<n> lists. */
export function basePlots(s: GameState): { plot: number; building: string | null }[] {
  const at = new Map([...plotsOf(s)].map(([name, plot]) => [plot, name] as const));
  const last = Math.max(-1, ...at.keys());
  return Array.from({ length: last + 1 + SPARE_PLOTS }, (_, plot) => ({ plot, building: at.get(plot) ?? null }));
}

/** Apply a BaseCommand (already checked against choices(); 'theme' comes outside choices and is checked here). */
export function applyBaseCommand(s: GameState, cmd: BaseCommand, ev: GameEvent[]): void {
  switch (cmd.t) {
    case 'build': {
      const name = cmd.building, cost = buildCost(name);
      if (!buildable(s).includes(name)) return err(ev, `${name} is not researched or already built.`); // D-0301, D-0307
      if (shortOf(s, cost).length) return err(ev, `${name}: short of ${shortOf(s, cost).join(', ')}.`);
      pay(s, cost); // D-0307: goods and gold, no Prestige
      const pos = Math.max(-1, ...Object.values(s.base.buildings).map(b => b.pos)) + 1;
      const wants = rollWants(name, xs => pick(s.rng, xs)); // D-0431: the wants, then the slot's Type, from s.rng as it is built
      s.base.buildings[name] = makeBuilding(name, pos, wants, slotTypeOf(name));
      applyEff(s);
      tally(s, 'build');
      (s.raised ??= []).push({ building: name, built: true }); // D-0600: the report's dialogue speaks of it
      ev.push({ t: 'built', building: name, text: `Built ${name} (${costText(cost)}).` });
      if (name === FORGE) openForge(s, ev); // D-0797, D-0798, D-0802: the guaranteed Material and the forge's notice, once a game
      return;
    }
    case 'research': {
      if (!libraryOpen(s)) return err(ev, 'Research opens once a Prestige building stands (the Library).'); // D-0300, D-0307, D-1136
      if (cmd.building === AUTO_NODE) { // D-0549: gold only, no Prestige entry (never dims, no Disable)
        const c = autoNodeCost();
        if (!autoNodeReady(s) || shortOf(s, c).length) return err(ev, `${AUTO_NODE}: not available.`);
        pay(s, c);
        s.base.autoTiles = true;
        tally(s, 'upgrade');
        ev.push({ t: 'researched', building: '', node: AUTO_NODE, text: `Researched ${AUTO_NODE} (${costText(c)}): each production building has a Manual/Auto switch.` });
        return;
      }
      if (cmd.building === RELIC_NODE) {
        const c = relicNodeCost();
        if (!relicNodeReady(s) || shortOf(s, c).length) return err(ev, `${RELIC_NODE}: not available.`);
        pay(s, c);
        s.base.relicSlots = true;
        newEntry(s, { kind: 'upgrade', building: '', node: RELIC_NODE, label: RELIC_NODE, cost: c.prestige });
        tally(s, 'upgrade'); // balance.md §2: the relic-slot node is an upgrade
        ev.push({ t: 'researched', building: '', node: RELIC_NODE, text: `Researched ${RELIC_NODE}: every building has a relic slot.` });
        applyEff(s);
        return;
      }
      const r = researchOpen(s).find(x => x.id === cmd.building);
      if (!r || !r.ready) return err(ev, `${cmd.building} can't be researched now (its parent first).`);
      if (!prestigeCovers(r.cost, prestigeFree(s))) return err(ev, `${cmd.building}: needs ◆${r.cost} free.`); // D-0308
      s.base.research.push(r.id);
      newEntry(s, { kind: 'research', building: r.id, node: null, label: `Research: ${r.id}`, cost: r.cost });
      tally(s, 'research');
      ev.push({ t: 'researched', building: r.id, text: `Researched ${r.id} (◆${r.cost}); build it with goods and gold.` });
      applyEff(s);
      return;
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
      if (n.kind === 'room') b.rooms.push({ variant: b.rooms.length % 4, occupant: null });
      if (n.kind === 'toggle') b.toggles[n.id] = true;
      if (n.id === PLACE_NODE) jobsOf(b.name).forEach((j, k) => { if (j.kind === 'worker') b.jobs[k]!.slots += baseSlots(b.name, k); }); // D-1016: the worker place
      if (n.id === BEDS_NODE) jobsOf(b.name).forEach((j, k) => { if (j.kind === 'patient') b.jobs[k]!.slots += baseSlots(b.name, k); }); // D-0799: the first bed
      if (n.id === WARD_NODE) jobsOf(b.name).forEach((j, k) => { if (j.kind === 'warden') b.jobs[k]!.slots += baseSlots(b.name, k); }); // D-0857: the Warden's place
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
    case 'boost': { // D-0549, D-1018: a production good's gold level: gold only (no Prestige entry: never dims, no Disable), no cap
      const b = s.base.buildings[cmd.building], v = boostView(s).find(x => x.building === cmd.building && x.good === cmd.good);
      if (!b || !v) return err(ev, `${cmd.building} makes no ${cmd.good} for a gold level now.`);
      if (v.blocked) return err(ev, `${cmd.good} gold level at ${cmd.building}: ${v.blocked}.`);
      s.gold -= v.cost.gold;
      b.boosts = { ...(b.boosts ?? {}), [cmd.good]: v.copies + 1 };
      tally(s, 'boost');
      ev.push({ t: 'upgraded', building: b.name, node: `boost:${cmd.good}`, text: `${b.name}: ${cmd.good} +${Math.round(v.next * 100)}% effectiveness (gold level ${v.copies + 1}: ${v.cost.gold} g).` });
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
        // D-1122 (D-1103 point 385): a race is ticked only once its free search is bought (its blueprint from its faction's free lane)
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
    case 'place': { // D-0317 (show only): a building to a plot; a building already there takes the moved one's plot
      const b = s.base.buildings[cmd.building];
      const last = basePlots(s).length - 1;
      if (!b) return err(ev, `${cmd.building} is not built.`);
      for (const [name, plot] of plotsOf(s)) s.base.buildings[name]!.pos = plot; // the plots as the map shows them
      if (!Number.isInteger(cmd.plot) || cmd.plot < 0 || cmd.plot > last) return err(ev, `Plot ${cmd.plot + 1} is off the map (plots 1 to ${last + 1}).`);
      if (b.pos === cmd.plot) return;
      const other = Object.values(s.base.buildings).find(x => x.pos === cmd.plot);
      if (other) other.pos = b.pos;
      b.pos = cmd.plot;
      return info(ev, other ? `${b.name} and ${other.name} swap plots.` : `${b.name} moves to plot ${cmd.plot + 1}.`);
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
    case 'tileMode': { // D-0549: listed once the Auto tiles research is bought
      const b = s.base.buildings[cmd.building];
      if (!b || !isProduction(b.name) || !s.base.autoTiles) return err(ev, `${cmd.building} has no Auto switch.`);
      b.auto = cmd.auto;
      return info(ev, `${b.name}: tiles on ${cmd.auto ? 'Auto (lowest stock first until its target)' : 'Manual'}.`);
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
    case 'assign': {
      const b = s.base.buildings[cmd.building], j = JOBS[cmd.building]?.[cmd.job], m = findUnit(s, cmd.unit);
      if (!b || !j || !m) return err(ev, 'No such Job or unit.');
      if (!canWork(m, j)) return err(ev, `${m.name} can't work as ${j.name}.`); // D-0298, D-0299
      if ((b.name === TRAINING || b.name === PIT) && lessonsFor(s, m.id).some(l => l.building === b.name)) return err(ev, `${m.name} is the trainee here: stop the lesson first (a Trainer's week is teaching).`); // D-0405
      if (b.jobs[cmd.job]!.workers.filter(w => w !== m.id).length >= activeSlots(activeNodes(s, b), cmd.job, b.name)) return err(ev, `${j.name}: no free slot.`);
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
      return info(ev, `${cmd.need}: ${cmd.good} now tier ${cmd.level}: ${levelText(cmd.need, cmd.good, cmd.level)}.`);
    }
    case 'access': {
      const locked = cmd.on ? null : accessLock(s, cmd.unit, cmd.good); // D-0450: the last good of a basic need stays on
      if (locked) return err(ev, `Can't untick ${cmd.good}: ${locked}.`);
      const off = s.base.noAccess[cmd.unit] ?? [];
      s.base.noAccess[cmd.unit] = cmd.on ? off.filter(g => g !== cmd.good) : [...off.filter(g => g !== cmd.good), cmd.good];
      if (!s.base.noAccess[cmd.unit]!.length) delete s.base.noAccess[cmd.unit];
      return info(ev, `${findUnit(s, cmd.unit)?.name}: ${cmd.good} ${cmd.on ? 'ticked' : 'unticked'}.`);
    }
    case 'placeRelic': {
      const r = s.roster.relics.find(x => x.id === cmd.relic);
      if (!r || !slotOpen(s, cmd.slot)) return err(ev, 'That relic slot is not open.');
      if (!fitsSlot(s, r, cmd.slot)) return err(ev, `${r.name} is a ${r.type}; ${slotName(s, cmd.slot)} takes ${askText(s, cmd.slot)}.`);
      const cur = relicIn(s, cmd.slot);
      if (cur && cur.id !== r.id) cur.slot = null;
      if (!r.slot) tally(s, 'place'); // moving a placed relic is not progress (D-0292: no reward for rotating)
      r.slot = cmd.slot;
      info(ev, `${r.name} placed in ${slotName(s, cmd.slot)}.`);
      return cmd.slot.kind === 'room' ? bark(s, slotUnit(s, cmd.slot), 'gift', ev) : undefined; // D-0626: its room's
    }
    case 'unplaceRelic': {
      const r = s.roster.relics.find(x => x.id === cmd.relic);
      if (!r?.slot) return err(ev, 'That relic is not placed.');
      const where = slotName(s, r.slot);
      r.slot = null;
      return info(ev, `${r.name} taken out of ${where}.`);
    }
    case 'theme': {
      // D-0303, D-0308: only the Job's title, flavor, wanted traits and the relic Style change (the AI fills them, stage 6);
      // skill, slots and output never do. The Dormitory cannot be themed (D-0300). Renovation cost: the balancer's (free for now).
      const b = s.base.buildings[cmd.building], text = cmd.text.trim().slice(0, 200);
      if (!b || b.name === 'Dormitory' || !text) return err(ev, `${cmd.building} can't be themed.`);
      b.theme = { text, title: JOBS[b.name]?.find(j => j.kind === 'worker')?.name ?? b.name, flavor: '', traits: [], style: null };
      b.relicWants = b.relicWants.filter(w => w.group !== 'Style');
      themeRequest(s, b); // ui-ai.md: the theme call (D-0303); with the AI off the default title stands
      return info(ev, `${b.name} themed: "${text}".`);
    }
  }
}

export { sameSlot, needItems };
