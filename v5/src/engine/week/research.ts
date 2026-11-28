// engine/week/research.ts: the Research screen's view models (docs/design/research-screen.md; D-0491, D-0492, D-0453). Pure reads:
// no rule of their own, no s.rng draw, the state never changed. Both UIs draw them line for line:
// - buildingTree: one building's tree in rows (Build, then each named step, then the repeatable gold row), every node with
//   its roleplaying name (data/names.ts), one effect line made from the tree and params, its state, its cost chips and its choice id;
// - researchMap: the five research lanes, each building's card; readyList: what can be bought now; needsBar: the six needs;
// - previewBuy: a buy's before and after, from the engine itself (the state stepped by the buy's command, then the End-week
//   projection read on both), so the UI does no maths;
// - upkeep: the Prestige in use, newest first, with its switch off / on choices.

import { T5_NODE } from '../factions/keys';
import { P } from '../params';
import { BUILDINGS, GOODS, JOBS, type JobDef, NEEDS, NEED_GLYPH, RESEARCH, RESEARCH_NODES, RESOURCE_GLYPH, goodGlyph, needName, parentsMet } from '../data';
import { BUILDING_NAMES_DATA, RELIC_NAME, type BuildingNames } from '../data/names';
import { autoNodeReady, boostMods, tileGate, tileGood, tileRecipe } from '../base/tiles';
import type { BuildingState, Command, GameState } from '../types';
import { activeNodes, activeSlots, jobWho, materialUnits, prestigeCovers, prestigeFree, shortOf } from '../base/rules';
import { boostId, boostView, buildId, buyId, goldLevelId, goldLevelView, libraryOpen, nodeState, relicNodeReady, researchId, researchOpen, topUpFor } from '../base/actions';
import { topUpGoodsText, type TopUpGood } from '../base/stall';
import { AUTO_NODE, BEDS_NODE, PLACE_NODE, isPlaceNode, TOGGLE_LIFT, HOUSING, hasPlaceNode, NEED_OF, RELIC_NODE, isForgeUpgrade, autoNodeCost, baseSlots, boostCost, boostGoods, buildCost, goldLevelCap, goldLevelCost, goodValue, hasEff, hasGoldBranch, isDread, isHousing, isPrestigeBuilding, isProduction, needItems, nodeCost, nodeRecipes, recipeText, relicNodeCost, researchDepth, stallGold, treeOf, unitWork, inputUnits, itemPoints, type Cost, type NodeDef, type RecipeView } from '../base/tree';
import { isConsumed } from '../base/week';
import { goodsMult } from '../base/wp';
import { figText, raisesText, raisesOf, itemRaise, effRaise, ofWord, toggleCostText, type Raise } from '../base/wp';
import { buildingEff } from '../base/index';
import { controlNow } from '../base/manpower';
import { buildingKey, costView, levelGate, needScore, pitXp, previewMorale, prestigeBar, projectedState, type CostItem } from './views';
import { OFFICE, officeText } from '../contracts/index';
import { lessonFor } from '../base/training';
import { awayNow, trainerOutput, trainersOf } from '../base/training';
import { INN_SEEK_NODE, KIN_BUILDINGS, KIN_STRENGTHS, meanTicketStar, ticketIr, timesText } from '../roster/index';
import { stallFamilies } from '../base/stall';
import { MARKET, STALL_FAMILIES, STALL_NODE, familyGoods } from '../base/tree';
import { choices, step } from '../index';

const EPS = 1e-9;
const r1 = (x: number): number => Math.round(x * 10) / 10;
const n1 = (x: number): string => String(r1(x) || 0);
const pctText = (x: number): string => `${Math.round(x * 100)}%`;
const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const list = (xs: string[]): string => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);

// ------------------------------------------------------------ lanes and goals

/** The five research lanes: the engine's research sections, in data order (research-screen.md "Lanes"). */
export interface Lane { name: string; label: string; icon: string }
const LANE_ICON: Record<string, string> = { Morale: RESOURCE_GLYPH.morale, Captives: '⛓️', Production: '⚒️', Prestige: RESOURCE_GLYPH.prestige, Quest: '🗺️' };
export const LANES: Lane[] = RESEARCH.sections.map(sec => ({ name: sec.name, label: sec.name === 'Quest' ? 'Quests' : sec.name, icon: LANE_ICON[sec.name] ?? '•' }));
/** A building's lane: its research section. */
export const laneOf = (name: string): string => RESEARCH_NODES[name]?.section ?? 'Quest';

/** The "I want more" chips (research-screen.md "Navigation"). */
export type Goal = 'Morale' | 'Prestige' | 'Goods' | 'Recruits' | 'Quests';
export const GOALS: { goal: Goal; icon: string }[] = [
  { goal: 'Morale', icon: RESOURCE_GLYPH.morale }, { goal: 'Prestige', icon: RESOURCE_GLYPH.prestige }, { goal: 'Goods', icon: '📦' },
  { goal: 'Recruits', icon: '🧑' }, { goal: 'Quests', icon: '🗺️' },
];
const QUEST_BUILDINGS = ['War Room', 'Market', 'Training Ground', 'Contracts Office', 'Training Pit'];
/** The goals a building's buys serve (from NEED_OF, the lane and its kind; Claude's reading of research-screen.md "Data needed"). */
export function goalsOf(name: string): Goal[] {
  const need = NEED_OF[name];
  if (need && !isDread(need)) return ['Morale'];
  if (isPrestigeBuilding(name)) return ['Prestige'];
  if (isProduction(name)) return ['Goods'];
  if (name === 'Inn' || name === 'Dormitory' || name === 'Prison') return ['Recruits'];
  if (QUEST_BUILDINGS.includes(name)) return ['Quests'];
  return [];
}

// ------------------------------------------------------------ names (data/names.ts) and a building's key number

const NO_NAMES: BuildingNames = { icon: '🏠', role: '', build: '', steps: [{ name: 'Second step', flavour: '' }, { name: 'Third step', flavour: '' }, { name: 'Fourth step', flavour: '' }] };
export const namesOf = (name: string): BuildingNames => BUILDING_NAMES_DATA[name] ?? NO_NAMES;
/** A building's step name at a tier: the building's own name at tier 1, then its three named steps (D-0491: never "Tier N"). */
export const stepName = (name: string, tier: number): string => (tier <= 1 ? name : namesOf(name).steps[tier - 2]?.name ?? name);

export type KeyKind = 'need' | 'goods' | 'prestige' | 'housing' | 'service';
/** What a building's one key number is, in its own unit (research-screen.md "The WP gauge"): a need a merc, goods a week, the ◆ it
 *  holds, rooms or cells, and for a Quests building what its work raises (quest pay, a recruit's or an Unknown's mean
 *  star, a lesson's XP, the Broker's gold). Never "work" or "WP". */
export interface KeyInfo { kind: KeyKind; label: string; icon: string; unit: string; good?: string } // good: a goods key's good (the GUI draws its picture, D-1103 point 632)
const SERVICE_KEY: Record<string, Omit<KeyInfo, 'kind'>> = {
  'War Room': { label: 'quest pay', icon: '🪙', unit: '% more' }, // D-1019: its Effectiveness raises the reward budget
  Inn: { label: 'recruit ★', icon: '⭐', unit: 'on average' },
  Market: { label: 'goods', icon: '🛒', unit: 'kinds on the stall' }, // D-1138: the stall sells goods only
  'Training Ground': { label: 'XP', icon: '✦', unit: 'a student a week' },
  'Training Pit': { label: 'XP', icon: '✦', unit: 'a captive a week' },
  'Contracts Office': { label: 'Broker gold', icon: '🪙', unit: 'a week' }, // D-1019, D-1035: the Broker's work, paid as gold
  'Torture Chamber': { label: 'Control', icon: '🔗', unit: 'over the thralls\' Defiance' }, // D-1063: its Thrall masters' work x P.captives.controlPerWp
};
export function keyInfo(name: string): KeyInfo {
  const need = NEED_OF[name];
  if (need) return { kind: 'need', label: needName(need), icon: NEED_GLYPH[need] ?? RESOURCE_GLYPH.morale, unit: isDread(need) ? 'a thrall' : 'a merc' };
  if (isHousing(name)) return { kind: 'housing', label: name === 'Dormitory' ? 'rooms' : 'cells', icon: name === 'Dormitory' ? RESOURCE_GLYPH.room : RESOURCE_GLYPH.cell, unit: '' };
  if (isProduction(name)) { const g = BUILDINGS[name]?.base.goods[0]; return { kind: 'goods', label: 'goods', icon: goodGlyph(g ?? ''), unit: 'a week', ...(g ? { good: g } : {}) }; }
  if (isPrestigeBuilding(name)) return { kind: 'prestige', label: 'Prestige', icon: RESOURCE_GLYPH.prestige, unit: '' };
  return { kind: 'service', ...(SERVICE_KEY[name] ?? { label: 'output', icon: '⚙️', unit: 'a week' }) };
}
/** The word a percentage on this building is "of": its need ("+25% Food effectiveness"), "Prestige", or "output" (wp.ts ofWord). */
const multWord = ofWord;

/** A Quests building's key number this week as planned (the projection's output, read by the engine's own rules). */
function serviceValue(s: GameState, name: string): number {
  const p = projectedState(s);
  switch (name) {
    case 'War Room': return Math.round(buildingEff(p, 'War Room') * 100);
    case 'Inn': return r1(meanTicketStar('recruit', ticketIr(p, 'Inn'))); // D-1099 point 5: the ticket's mean star at its Effectiveness
    case 'Captive Market': return r1(meanTicketStar('captive', ticketIr(p, 'Captive Market')));
    case 'Market': return stallFamilies(p).filter(f => f.open).reduce((a, f) => a + f.goods.length, 0); // D-1138: the goods kinds the stall sells
    case 'Training Ground': {
      const away = new Set(awayNow(s)), ts = trainersOf(s).filter(m => !away.has(m.id));
      return ts.length ? r1(ts.reduce((a, m) => a + P.training.xpPerWp * trainerOutput(s, m, lessonFor(s, m.id, true)?.skill ?? 'Leadership'), 0) / ts.length) : 0;
    }
    case 'Training Pit': return pitXp(s);
    case 'Contracts Office': return Math.round(buildingEff(p, 'Contracts Office') * 100);
    case "Broker's Hall": return Math.round(buildingEff(p, "Broker's Hall") * 100);
    case 'Torture Chamber': return r1(controlNow(s)); // D-1063: this week as planned (the masters home)
    default: return buildingKey(s, name).value;
  }
}

/**
 * A goods building's units of a good this week as planned, and whether its make-until target stops it (Claude's reading of "its
 * output before the make-until stop: WP x effectiveness in its good's units"): a good its target binds (target set, stock plus
 * this week's making at or over it) counts what the building's work this week could make on that good's tiles (D-0549: the
 * workers' work, capped at those tiles, × its effectiveness), at its boosts, capped by the recipe inputs in stock; any other good, the projection's units.
 * So a building at its target still shows what its work and its buys can make. Read off the End-week projection (cached there).
 */
export function goodsWeek(s: GameState, name: string, good: string): { units: number; atTarget: boolean } {
  const b = s.base.buildings[name], p = projectedState(s), made = p.base.made[name]?.[good] ?? 0;
  const target = b?.targets?.[good];
  if (!b || target == null || (s.stock[good] ?? 0) + made + 0.05 < target) return { units: made, atTarget: false };
  // D-0549: the work its tiles of that good could take this week (the workers' work, capped at those tiles), at its effectiveness;
  // D-0871, D-0894: each recipe tile at its own work, capped by its own inputs in stock (the work shared by tile count)
  const w = p.base.wp[name], keys = b.tiles.filter((x): x is string => !!x && tileGood(x) === good), per = ((w?.eff ?? 0) + (boostMods(s, b)[good] ?? 0) * b.eff) * goodsMult(s, name); // D-1125: the Output event and the base's biome, as the tile plan reads them
  const share = keys.length ? Math.min(w?.tiles?.raw ?? 0, keys.length) / keys.length : 0;
  let all = 0;
  for (const k of new Set(keys)) {
    const rc = tileRecipe(name, k) ?? [], n = keys.filter(x => x === k).length;
    all += Math.min(rc.length ? Math.min(...rc.map(x => (s.stock[x] ?? 0) / inputUnits(good, rc, x))) : Infinity, (n * share * per) / unitWork(good, rc)); // E-0363: inputs at their share
  }
  return { units: Math.max(made, all), atTarget: all > made + 0.05 };
}
/** A goods building's main good: the good it makes most this week (the engine's key number), else last week's, else its first starting good. */
export const mainGood = (s: GameState, name: string): string | undefined => (s.base.buildings[name] ? buildingKey(s, name).goods[0]?.good : undefined) ?? BUILDINGS[name]?.base.goods[0];
/** The building's key number this week as planned (the End-week projection), in its own unit; a goods building's main good as
 *  goodsWeek reads it, so a building at its target still shows its work. */
export function keyValue(s: GameState, name: string, good?: string): number {
  const k = keyInfo(name), b = s.base.buildings[name];
  if (!b) return 0;
  if (k.kind === 'need') return needScore(s, NEED_OF[name]!).projected;
  if (k.kind === 'housing') return b.rooms.length;
  if (k.kind === 'service') return serviceValue(s, name);
  if (k.kind === 'goods') { const g = good ?? mainGood(s, name); return g ? goodsWeek(s, name, g).units : buildingKey(s, name).value; }
  return buildingKey(s, name).value;
}
/** A goods building stopped by its make-until target this week on its main good (or `good`). */
export function atTarget(s: GameState, name: string, good?: string): boolean {
  const g = good ?? mainGood(s, name);
  return !!g && !!s.base.buildings[name] && keyInfo(name).kind === 'goods' && goodsWeek(s, name, g).atTarget;
}

/**
 * The key-number gauge's full mark (research-screen.md "The scale", Claude's reading): the key number with every node the current
 * step has opened (its extras, the earlier steps' too; not the places, not the next step, not an extra whose goods are neither in
 * stock nor made) owned and switched on, at today's staffing and stock; housing: the rooms or cells the current step allows. It is frozen per step: a buy of an extra never moves it, a named
 * step sets the next one. Never below today's value. Cached per state, building and good.
 */
const SCALES = new WeakMap<GameState, Map<string, number>>();
export function gaugeScale(s: GameState, name: string, good?: string): number {
  const b = s.base.buildings[name];
  if (!b) return 0;
  const memo = SCALES.get(s) ?? new Map<string, number>();
  SCALES.set(s, memo);
  const id = `${name}/${good ?? ''}`, hit = memo.get(id);
  if (hit != null) return hit;
  const now = keyValue(s, name, good);
  let full: number;
  if (isHousing(name) && !NEED_OF[name]) full = HOUSING[name]?.[b.tier - 1] ?? b.rooms.length;
  else {
    const nodes = { ...b.nodes }, toggles = { ...b.toggles }, entries = [...s.base.prestige.entries];
    for (const n of treeOf(name)) {
      if (n.kind === 'tier' || n.kind === 'slot' || n.kind === 'room') continue;
      const row = n.parent === 'b' ? 1 : Number(n.parent.slice(1));
      if (!(row <= b.tier)) continue;
      // a node whose goods are neither in stock nor made would serve nothing (and a need's unserved item lowers its share): left out
      const goods = n.consumes ?? (n.item ? needItems(n.item).find(i => i.node === n.id)?.goods : undefined) ?? [];
      if (!(b.nodes[n.id] ?? 0) && goodsNote(s, goods).note) continue;
      const had = nodes[n.id] ?? 0, want = n.max ?? 1;
      if (had >= want) continue;
      nodes[n.id] = want;
      if (n.kind === 'toggle') toggles[n.id] = true;
      // each copy as a buy holds it (an entry running at full), holding no ◆ so the mark never dims the rest
      for (let c = had + 1; c <= want; c++) entries.push({ id: `scale:${n.id}#${c}`, kind: 'upgrade', building: name, node: want === 1 ? n.id : `${n.id}#${c}`, label: n.label, cost: 0, disabled: false, eff: 1, week: s.week });
    }
    const x: GameState = { ...s, base: { ...s.base, prestige: { ...s.base.prestige, entries }, buildings: { ...s.base.buildings, [name]: { ...b, nodes, toggles } } } };
    full = keyValue(x, name, good);
  }
  const v = Math.max(full, now);
  memo.set(id, v);
  return v;
}

// ------------------------------------------------------------ the node view

export type RState = 'owned' | 'ready' | 'short' | 'locked' | 'off';
export type Branch = 'research' | 'build' | 'step' | 'extra' | 'place' | 'gold';
/** A node's effect as data (research-screen.md "Per node: derived by the engine"): what it raises, by how much, of what. */
export interface REffect {
  lever: 'base' | 'eff' | 'opens' | 'place' | 'special'; // the part it raises (Base WP or Effectiveness: raises[0]), else what kind of node it is
  raises: Raise[];         // what it raises, from wp.ts raisesOf (the one place a node kind says Base or Effectiveness): the line is made from it
  scope: string;           // 'building' | 'good:<g>' | 'need:<n>' | 'prestige' | 'housing'
  amount: number;          // in the unit below (a percentage as 15, not 0.15)
  unit: string;            // '%' | 'points' | 'places' | '◆' | ''
  cond: 'stock' | 'lasts' | null; // a need item: while its good is in stock, or the good lasts (durable)
  opens: string[];         // node keys a step opens
}
export interface RNode {
  key: string;             // stable in the building: 'research' | 'build' | a tree node id | 'item:<label>' | 'gold:<good>' | 'goldlv' | 'relic'
  building: string;        // '' for the relic-slot research
  branch: Branch;
  row: number;             // 0 the Build row, 1-3 the named steps, 4 the gold row
  name: string;            // the roleplaying name
  icon: string;            // a glyph stand-in (a step's picture is the building's art at `tier`)
  good?: string;           // an item node's good: the GUI draws its picture (D-1103 point 632)
  tier: number | null;     // a step or Build: the picture's tier
  flavour: string | null;  // one sentence, no fact
  effect: REffect;
  line: string;            // the effect line, made from `effect` (never "Tier N", never "WP")
  state: RState;
  repeat: boolean;         // a repeatable buy (places, rooms, gold levels): never "owned" until a cap
  copies: number;          // bought so far
  max: number | null;      // its cap (null: none)
  cost: Cost | null;       // the next copy's (owned: null)
  chips: CostItem[];       // costView of it (every state but owned: a locked node shows its price too)
  then?: CostItem[];       // Research only: the building's build cost, paid after the research (gold and goods)
  choice: string | null;   // the listed choice id while it can be bought now (the UI finds it in choices())
  cmd: Command | null;     // the command that buys it (the preview steps it)
  gate: string | null;     // locked: what opens it, in words ("after Long Tables")
  why: string[];           // why it can't be bought now, one reason a line ([] when it can)
  note: string | null;     // an amber note: "no meat yet" (it can be bought, but serves nothing until the good is in stock)
  sources: string[];       // where a missing good comes from ("Hunter's Lodge", "Market 🪙8 each")
  idle: boolean;           // it would add nothing this week (no good in stock, or a gold level on a good not made)
  goals: Goal[];
  recipes: RecipeView[];   // D-1103 point 318: the goods it opens making of and their materials (a yield; a production building's research and Build); [] none
  recipeLine: string;      // ... in words, both UIs: "from flour + water" (a yield, its good named in the line), "woodenware from wood" (research, Build); '' none
  topUp?: NodeTopUp;       // D-1157: short only of goods the stall sells now: its buy-and-upgrade (the goods, their gold); absent otherwise
}
/** D-1157 (D-1103 point 643): a short node's "Buy & upgrade": the research screen's choice id, its label, the goods it buys first and their gold. */
export interface NodeTopUp { choice: string; label: string; text: string; gold: number; goods: TopUpGood[] }

/** Where a good comes from: the buildings that make it (built ones marked), the Market's price a unit, and whether this week as
 *  planned makes any (the End-week projection's units, so a maker that stands but makes 0 does not count). */
export function sourceOf(s: GameState, good: string): { makers: { building: string; built: boolean }[]; market: number; made: boolean } {
  const g = GOODS[good], pm = projectedState(s).base.made;
  const makers = (g?.sources ?? []).map(x => ({ building: x.building, built: !!s.base.buildings[x.building] }));
  const made = makers.some(m => (pm[m.building]?.[good] ?? 0) > EPS);
  return { makers, market: Math.ceil(stallGold(good)), made };
}
/** The amber "no <good> yet" note and its sources for a node that consumes goods none of which is in stock or made this week. */
function goodsNote(s: GameState, goods: string[]): { note: string | null; sources: string[] } {
  if (!goods.length || goods.some(g => (s.stock[g] ?? 0) > EPS || sourceOf(s, g).made)) return { note: null, sources: [] };
  const g = goods[0]!, src = sourceOf(s, g);
  return { note: `no ${g} yet`, sources: [...src.makers.map(m => m.building), `Market 🪙${src.market} each`] };
}

/** "Need 4 more ◆ free", "Need 30 more gold", "Need 2.5 more wood": one reason a line for a cost the base can't pay now. */
function shortWhy(s: GameState, c: Cost): string[] {
  const out: string[] = [];
  for (const it of costView(s, c)) {
    if (!it.short) continue;
    const gap = n1(it.need - it.have);
    if (it.kind === 'prestige') out.push(`Need ${gap} more ◆ free`);
    else if (it.kind === 'gold') out.push(`Need ${gap} more gold`);
    else if (it.kind === 'goods') out.push(`Need ${gap} more ${it.tip[0] ?? 'goods'}`); // D-1136: one chip a material, each required
    else out.push(`Need ${gap} more ${c.seed?.good ?? 'goods'} (the seed)`); // D-1103 point 617: the purchase never buys it
  }
  if (!out.length && shortOf(s, c).length) out.push(`Short of ${shortOf(s, c).join(', ')}`);
  return out;
}

// ------------------------------------------------------------ one building's tree

export interface RRow { tier: number; name: string; step: RNode | null; nodes: RNode[] }
export interface RTree {
  building: string;
  lane: string;
  icon: string;
  role: string;
  state: 'built' | 'researched' | 'open' | 'locked';
  tier: number;            // the tier it stands at (0: not built)
  stepName: string;        // its current step's name
  key: KeyInfo & { value: number; atTarget: boolean }; // atTarget: a goods building its make-until target stops this week
  rows: RRow[];            // Build, then each named step (a step's extras in its row)
  gold: RNode[];           // the gold levels (D-0491, D-1018: production buildings one per good, gold only; others but housing one for the building, gold and ◆)
  ready: number;           // nodes that can be bought now
  parent: string | null;   // its research parent
  children: string[];      // the buildings its research opens
  gate: string | null;     // not yet open to research: what opens it
}

/** D-1103 point 318: the recipes a node opens and their words (base/tree.ts nodeRecipes, recipeText): a yield's line names its
 *  good, so its words are "from …"; a research or Build names each good ("woodenware from wood"). */
function recipesOf(name: string, n: NodeDef | 'build'): Pick<RNode, 'recipes' | 'recipeLine'> {
  const recipes = nodeRecipes(name, n);
  return { recipes, recipeLine: recipeText(recipes, n === 'build') };
}

/** A tree node's name: the data's name for its ledger label, a step's, a place's. */
function nodeName(name: string, n: NodeDef): string {
  const nm = namesOf(name);
  if (n.kind === 'tier') return stepName(name, n.tier);
  if (n.kind === 'slot') return JOBS[name]!.length > 1 ? `${JOBS[name]![n.job!]!.name} place` : 'Extra place';
  if (n.kind === 'room') return name === 'Dormitory' ? 'New room' : 'New cell';
  return nm.items?.[n.id] ?? nm.items?.[n.label] ?? cap(n.label);
}
const nodeIcon = (name: string, n: NodeDef): string => {
  if (n.kind === 'tier') return namesOf(name).icon;
  if (n.kind === 'slot' || n.id === PLACE_NODE) return n.kind === 'slot' && JOBS[name]![n.job!]!.kind === 'patient' ? '🛏️' : '👤';
  if (n.kind === 'room') return name === 'Dormitory' ? RESOURCE_GLYPH.room : RESOURCE_GLYPH.cell;
  if (n.kind === 'relic') return '🏺';
  if (n.kind === 'yield') return goodGlyph(n.good!);
  if (n.consumes?.length) return goodGlyph(n.consumes[0]!);
  if (n.item) return NEED_GLYPH[n.item] ?? '✨';
  return '✨';
};

/** The places of a slot or room node now (Build's plus the copies bought), for "+1 place (2 → 3)". */
function placesNow(name: string, n: NodeDef, b: BuildingState | undefined): number {
  if (n.kind === 'room') return b ? b.rooms.length : HOUSING[name]?.[0] ?? 0;
  if (n.kind === 'slot') {
    if (!b) return baseSlots(name, n.job!);
    // D-0799: the Patient beds upgrade opens the first bed, so before it is bought the next bed is counted after that one
    // D-1016: so does a Morale building's place upgrade its first worker place
    const kind = JOBS[name]?.[n.job!]?.kind;
    const beds = (kind === 'patient' && !b.nodes[BEDS_NODE]) || (kind === 'worker' && hasPlaceNode(name) && !b.nodes[PLACE_NODE]) ? baseSlots(name, n.job!) : 0;
    return (b.jobs[n.job!]?.slots ?? baseSlots(name, n.job!)) + beds;
  }
  return 0;
}

/** The effect of a tree node as data, and its effect line (research-screen.md "How an effect line is made"). */
function nodeEffect(s: GameState, name: string, n: NodeDef, b: BuildingState | undefined): { effect: REffect; line: string } {
  const tree = treeOf(name), nm = namesOf(name), need = NEED_OF[name];
  const rs = raisesOf(name, n);
  const e = (lever: REffect['lever'], scope: string, amount: number, unit: string, cond: REffect['cond'] = null, opens: string[] = []): REffect => ({ lever: rs[0]?.part ?? lever, scope, amount, unit, cond, opens, raises: rs });
  switch (n.kind) {
    case 'tier': {
      const opens = tree.filter(x => x.parent === n.id && x.kind !== 'tier'), lift = opens.filter(x => /^special:(portions|supplies)\d$/.test(x.id) || x.id === PLACE_NODE); // D-0931: the servings node is named apart; D-1016: so is the place upgrade
      const items = need ? needItems(need).filter(i => i.tier === n.tier && i.node && !opens.some(o => o.id === i.node)) : [];
      const names = [...opens.filter(o => !lift.includes(o)).map(o => nodeName(name, o)), ...items.map(i => namesOf(name).items?.[i.label] ?? i.label)];
      const opened = [names.length === 0 ? '' : names.length <= 2 ? `opens ${names.join(', ')}` : `opens ${names.length} ${nm.noun ?? 'upgrades'}`, ...lift.map(o => nodeName(name, o))].filter(Boolean).join(', ');
      if (isHousing(name)) {
        const caps = HOUSING[name]!, word = name === 'Dormitory' ? 'rooms' : 'cells';
        return { effect: e('place', 'housing', caps[n.tier]! - caps[n.tier - 1]!, 'places', null, opens.map(o => o.id)), line: [`${word} up to ${caps[n.tier]}`, raisesText(rs), opened].filter(Boolean).join(' · ') }; // D-1136: the Dormitory's step adds Effectiveness too
      }
      // a step gives a tier step's Effectiveness; it says what else it gives (the War Room's quest pay, D-1019; what it opens). D-0666: no ◆ by itself
      const parts = [raisesText(rs)];
      if (name === OFFICE) parts.push(officeText(n.tier, n.tier - 1)); // D-0644: the office's board grows with its tier steps
      if (name === 'War Room') parts.push('quests pay more'); // D-1019: its Effectiveness raises the reward budget
      if (opened) parts.push(opened);
      return { effect: e('eff', 'building', rs[0]?.amount ?? 0, '%', null, opens.map(o => o.id)), line: parts.filter(Boolean).join(' · ') };
    }
    case 'slot': {
      const now = placesNow(name, n, b), many = JOBS[name]!.length > 1, job = JOBS[name]![n.job!]!;
      return { effect: e('place', 'building', 1, 'places'), line: `+1 ${many ? `${job.name} ` : ''}place (${now} → ${now + 1})` };
    }
    case 'room': {
      const now = placesNow(name, n, b), word = name === 'Dormitory' ? 'room' : 'cell';
      return { effect: e('place', 'housing', 1, 'places'), line: `+1 ${word} (${now} → ${now + 1})` };
    }
    case 'relic': return { effect: e('special', 'housing', 0, ''), line: `each ${name === 'Dormitory' ? 'room' : 'cell'} holds a relic` };
    case 'yield': { // D-0552: a gated good says so ("Needs Cooking 3")
      const gate = tileGate(name, n.good!), sk = JOBS[name]?.find(j => j.kind === 'worker')?.skill;
      return { effect: e('opens', `good:${n.good}`, 0, ''), line: `also ${nm.verb ?? 'makes'} ${n.good}${gate > 1 && sk ? ` · Needs ${sk} ${gate}` : ''}` };
    }
    case 'toggle': case 'special': {
      if (n.item) {
        const item = needItems(n.item).find(i => i.node === n.id), pts = rs[0]!.amount;
        const goods = n.consumes ?? item?.goods ?? [];
        const durable = goods.length > 0 && goods.every(g => !isConsumed(g));
        const unit = isDread(n.item) ? 'a thrall' : 'a merc';
        const cond = !goods.length ? '' : durable ? ` · ${goods.length > 1 ? 'tools last' : `${goods[0]} lasts`}` : ` while ${list(goods)} ${goods.length > 1 ? 'are' : 'is'} in stock`;
        const extra = nm.specials?.[n.label] ? ` · ${nm.specials[n.label]}` : '';
        return { effect: e('base', `need:${n.item}`, pts, 'points', goods.length ? (durable ? 'lasts' : 'stock') : null), line: `${raisesText(rs)} ${unit}${cond}${extra}` };
      }
      // D-0939: the Inn's (D-1068: and the Captive Market's) notices: the Wanted notice a free skill lean; the Kin notices race and gender
      // leans at 80%, then 95% and 99% to pick from
      if (KIN_BUILDINGS[name] && (n.id === INN_SEEK_NODE || KIN_STRENGTHS.some(([id]) => id === n.id))) {
        const noun = KIN_BUILDINGS[name]!.noun, at = KIN_STRENGTHS.findIndex(([id]) => id === n.id);
        const line = n.id === INN_SEEK_NODE ? `name a skill: a ${noun} has it ${timesText(P.quest.innSeekStrength)}, free`
          : at === 0 ? `tick genders, and a race once its faction sends its search blueprint: a ${noun} leans to one ${timesText('likely')}, on its own ${noun}s or every ${noun} Unknown; free, no Prestige`
          : `the Kin leans can be ${KIN_STRENGTHS.slice(0, at + 1).map(([, k]) => `${Math.round(P.tickets.strength[k] * 100)}%`).join(' or ')}; no Prestige`;
        return { effect: e('special', 'building', 0, ''), line };
      }
      // D-0803: a Forge upgrade raises its work for good, no goods drawn
      if (isForgeUpgrade(name, n)) return { effect: e('eff', 'building', Math.round(P.forge.upgradeMod * 100), '%'), line: `${raisesText(rs)}, for good (no goods drawn)` };
      // D-0929, D-0931: the portions node raises how far each good's spending bar goes on the Needs screen
      if (NEED_OF[name] && /^special:portions\d$/.test(n.id)) return { effect: e('special', 'building', 0, ''), line: `each ${needName(NEED_OF[name])} good's bar on the Needs screen goes up to tier ${n.tier}: a raised good draws tier ${n.tier}'s portion and gives tier ${n.tier}'s points` };
      // D-1016: the place upgrade opens the worker place; the building already serves with nobody in it
      if (n.id === PLACE_NODE) return { effect: e('place', 'building', 1, 'places'), line: `opens the first worker place (it serves with nobody in it; a worker adds on top)` };
      // D-1023, D-1024: the supplies node raises how far each switched-on good's bar goes on the building's card
      if (n.id === TOGGLE_LIFT(n.tier)) return { effect: e('eff', 'building', rs[0]!.amount, '%', 'stock'), line: `each switched-on good's bar on the ${name}'s card goes up to step ${n.tier}: ${raisesText(rs)} each, its goods then worth ${toggleCostText(n.tier)}` };
      // D-1122 (D-1103 point 368): the T5 upgrade, behind its blueprint
      if (n.id === T5_NODE) return { effect: e('eff', 'building', Math.round(P.factions.t5Mod * 100), '%'), line: `${raisesText(rs)}, for good · needs its blueprint (a faction's gift at favour 1000)` };
      // D-1138: a stall upgrade opens a family's goods of its tier on the stall, in any amount
      const fam = name === MARKET ? STALL_FAMILIES.find(f => n.id === STALL_NODE(f.name, n.tier)) : undefined;
      if (fam) return { effect: e('special', 'building', 0, ''), line: `the stall sells ${familyGoods(fam.name, n.tier).join(', ')}, in any amount (${fam.name}, tier ${n.tier})` };
      if (n.kind === 'special') return { effect: e('special', 'building', 0, ''), line: nm.specials?.[n.label] ?? cap(n.label) };
      // D-1024: a toggle shows twice its net and says what its goods are worth (its own tier's step; the supplies upgrades raise it)
      return { effect: e('eff', 'building', rs[0]!.amount, '%', 'stock'), line: `uses ${list(n.consumes ?? [])} worth ${toggleCostText(n.tier)}: ${raisesText(rs)}` };
    }
  }
}

/** A tier-1 need item (comes with Build), as a node of the Build row: owned once built. */
function itemNode(s: GameState, name: string, label: string, goods: string[], tier: number, built: boolean): RNode {
  const need = NEED_OF[name]!, pts = itemPoints(need, tier);
  const durable = goods.length > 0 && goods.every(g => !isConsumed(g)), unit = isDread(need) ? 'a thrall' : 'a merc';
  const cond = !goods.length ? '' : durable ? ` · ${goods[0]} lasts` : ` while ${list(goods)} ${goods.length > 1 ? 'are' : 'is'} in stock`;
  const gn = built ? goodsNote(s, goods) : { note: null, sources: [] };
  return {
    key: `item:${label}`, building: name, branch: 'extra', row: 0, name: namesOf(name).items?.[label] ?? label, icon: goods[0] ? goodGlyph(goods[0]) : NEED_GLYPH[need] ?? '✨', ...(goods[0] ? { good: goods[0] } : {}), tier: null, flavour: null,
    effect: { lever: 'base', scope: `need:${need}`, amount: pts, unit: 'points', cond: goods.length ? (durable ? 'lasts' : 'stock') : null, opens: [], raises: [itemRaise(need, tier)] },
    line: `${raisesText([itemRaise(need, tier)])} ${unit}${cond}`, state: built ? 'owned' : 'locked', repeat: false, copies: built ? 1 : 0, max: 1, cost: null, chips: [], choice: null, cmd: null,
    gate: built ? null : 'comes with Build', why: built ? [] : ['Comes with Build'], ...gn, idle: !!gn.note, goals: goalsOf(name), recipes: [], recipeLine: '',
  };
}

/** The gate of a blocked node in words: "after Long Tables", "build the Library first". */
function gateText(name: string, blocked: string): string {
  const needs = blocked.match(/^needs (.+)$/), at = blocked.match(/^opens at T(\d)$/);
  if (needs) { const p = treeOf(name).find(x => x.label === needs[1]); return `after ${p ? nodeName(name, p) : needs[1]}`; }
  if (at) return `after ${stepName(name, Number(at[1]))}`;
  return blocked;
}

const buildingState = (s: GameState, name: string): RTree['state'] =>
  s.base.buildings[name] ? 'built' : s.base.research.includes(name) ? 'researched' : parentsMet(RESEARCH_NODES[name], s.base.research) ? 'open' : 'locked';

/** One building's tree (research-screen.md "Desktop, building view"): rows Build, then each named step, then the gold row. It
 * runs for a building not yet built too: its whole tree greyed, with Research and Build first in the Build row. Made once per
 * state object (a state is read as immutable). */
const TREES = new WeakMap<GameState, Map<string, RTree>>();
export function buildingTree(s: GameState, name: string): RTree {
  const memo = TREES.get(s) ?? new Map<string, RTree>();
  TREES.set(s, memo);
  let t = memo.get(name);
  if (!t) { t = makeTree(s, name); memo.set(name, t); }
  return t;
}
function makeTree(s: GameState, name: string): RTree {
  const b = s.base.buildings[name], st = buildingState(s, name), nm = namesOf(name), lib = libraryOpen(s), free = prestigeFree(s);
  const goals = goalsOf(name), act = b ? activeNodes(s, b) : {};
  const rows: RRow[] = [1, 2, 3, 4].map(t => ({ tier: t, name: stepName(name, t), step: null, nodes: [] }));
  const parentRes = RESEARCH_NODES[name]?.parents ?? [];
  const lockedGate = parentsMet(RESEARCH_NODES[name], s.base.research) ? undefined : RESEARCH_NODES[name]?.anyParent ? parentRes.join(' or the ') : parentRes.find(p => !s.base.research.includes(p));
  const base = (key: string, branch: Branch, row: number, nmText: string, icon: string, fx: { effect: REffect; line: string }): RNode => ({
    key, building: name, branch, row, name: nmText, icon, tier: null, flavour: null, ...fx, state: 'locked', repeat: false, copies: 0, max: 1, cost: null, chips: [],
    choice: null, cmd: null, gate: null, why: [], note: null, sources: [], idle: false, goals, recipes: [], recipeLine: '',
  });

  // the Build row: Research (until researched) and Build (until built)
  if (st !== 'built' && st !== 'researched') {
    const r = researchOpen(s).find(x => x.id === name), cost = r?.cost ?? 0;
    const fx = { effect: { lever: 'opens' as const, scope: 'building', amount: 0, unit: '', cond: null, opens: ['build'], raises: [] }, line: cardLine(name) };
    const n = base('research', 'research', 0, `Research ${name}`, nm.icon, fx);
    Object.assign(n, recipesOf(name, 'build'));
    n.cost = { prestige: cost, gold: 0, wp: 0, materials: [], seed: null, tier: 1 };
    n.chips = costView(s, n.cost); n.then = costView(s, buildCost(name));
    n.cmd = { t: 'research', building: name };
    if (st === 'locked') { n.gate = `after ${lockedGate ?? 'its parent'}`; n.why = [`Research ${lockedGate ?? 'its parent'} first`]; }
    else if (!lib) { n.gate = 'build the Library first'; n.why = ['Build the Library first']; }
    else if (!prestigeCovers(cost, free)) { n.state = 'short'; n.why = [`Need ${cost - free} more ◆ free`]; }
    else { n.state = 'ready'; n.choice = researchId(name); }
    rows[0]!.nodes.push(n);
  }
  if (st !== 'built') {
    const cost = buildCost(name), entry = s.base.prestige.entries.find(e => e.kind === 'research' && e.building === name);
    const n = base('build', 'build', 0, `Build ${name}`, nm.icon, { effect: { lever: 'opens', scope: 'building', amount: 0, unit: '', cond: null, opens: [], raises: [] }, line: buildLine(name) });
    n.tier = 1; n.flavour = nm.build; n.cost = cost; n.chips = costView(s, cost); n.cmd = { t: 'build', building: name };
    Object.assign(n, recipesOf(name, 'build'));
    if (st !== 'researched') { n.gate = 'after its research'; n.why = [`Research ${name} first`]; }
    else if (entry?.disabled) { n.gate = 'its research is switched off'; n.why = ['Switch its research back on (Prestige upkeep)']; }
    else if (shortOf(s, cost).length) { n.state = 'short'; n.why = shortWhy(s, cost); }
    // not bought here (the designer, 2026-11-14): the Build node shows the building and its cost; the Base screen builds it
    else { n.gate = 'build it on the Base screen'; n.why = ['Build it on the Base screen']; }
    rows[0]!.nodes.push(n);
  }
  // the need's tier-1 items come with Build
  const need = NEED_OF[name];
  if (need) for (const i of needItems(need).filter(x => !x.node)) rows[0]!.nodes.push(itemNode(s, name, i.label, i.goods, i.tier, !!b));

  // the tree's nodes, each in the row of the step that opens it
  treeOf(name).forEach((n, idx) => {
    const fx = nodeEffect(s, name, n, b);
    const v = base(n.id, n.kind === 'tier' ? 'step' : n.kind === 'slot' || n.kind === 'room' ? 'place' : 'extra', n.kind === 'tier' ? n.tier - 1 : n.parent === 'b' ? 0 : Number(n.parent.slice(1)) - 1, nodeName(name, n), nodeIcon(name, n), fx);
    v.repeat = n.max == null || n.max > 1;
    v.max = n.max;
    v.cmd = { t: 'buy', building: name, node: n.id };
    Object.assign(v, recipesOf(name, n));
    if (n.kind === 'tier') { v.tier = n.tier; v.flavour = nm.steps[n.tier - 2]?.flavour ?? null; }
    if (n.consumes?.length && b) { Object.assign(v, goodsNote(s, n.consumes)); v.idle = !!v.note; }
    if (!b) {
      v.cost = nodeCost(name, n, 0); v.chips = costView(s, v.cost); v.gate = 'after Build'; v.why = [`Build ${name} first`];
    } else {
      const ns = nodeState(s, b, n, act);
      v.copies = ns.copies;
      if (ns.blocked === 'maxed') {
        const on = act[n.id] ?? 0;
        v.state = on < ns.copies ? 'off' : 'owned';
        if (v.state === 'off') v.why = ['Switched off: short of ◆, or switched off in Prestige upkeep'];
      } else {
        v.cost = ns.cost; v.chips = costView(s, ns.cost);
        if (!ns.blocked) { v.state = 'ready'; v.choice = buyId(name, idx); }
        else if (/^short of /.test(ns.blocked)) {
          v.state = 'short'; v.why = shortWhy(s, ns.cost);
          const tu = ns.gate ? null : topUpFor(s, name, n.id); // D-1157
          if (tu) v.topUp = { choice: `${buyId(name, idx)}buy`, label: `Buy ${topUpGoodsText(tu.topUp)} (${tu.topUp.gold} g) and ${tu.label}`, text: topUpGoodsText(tu.topUp), gold: tu.topUp.gold, goods: tu.topUp.goods };
        }
        else { v.gate = gateText(name, ns.blocked); v.why = [cap(v.gate.startsWith('after ') ? `${cap(v.gate.slice(6))} first` : v.gate)]; }
      }
    }
    if (n.kind === 'tier') rows[n.tier - 1]!.step = v;
    else rows[v.row]!.nodes.push(v);
  });

  // the gold row: a production building's gold level per good it can make (D-0453, D-1018: gold only); any other's one gold level (D-0491, D-1018: gold and ◆)
  const bv = new Map(boostView(s).filter(x => x.building === name).map(x => [x.good, x]));
  const gold = boostGoods(name).map((good, k): RNode => {
    const v = bv.get(good), pct = Math.round(P.base.goldBranch.pct * 100);
    // in goodsWeek's units, so a good at its target still shows the level's gain
    // D-0549: a level adds pct to that good's Effectiveness: the units grow by (E + next) / (E + now), E the building's this week
    const pw = b ? projectedState(s).base.wp[name] : undefined, E = b && b.eff > EPS ? (pw?.eff ?? 1) / b.eff : 1;
    const now = b ? goodsWeek(s, name, good).units : 0, next = v ? (now * (E + v.next)) / (E + v.factor) : now;
    const gr = effRaise(good, pct), line = `${raisesText([gr])} a level${v ? `: ${n1(now)} → ${n1(next)} a week` : ''}`;
    const n = base(`gold:${good}`, 'gold', 4, nm.gold ? `${nm.gold}: ${good}` : cap(good), goodGlyph(good), { effect: { lever: 'eff', scope: `good:${good}`, amount: pct, unit: '%', cond: null, opens: [], raises: [gr] }, line });
    n.repeat = true; n.max = null; n.goals = ['Goods']; n.cmd = { t: 'boost', building: name, good };
    if (!v) {
      const y = treeOf(name).find(x => x.kind === 'yield' && x.good === good);
      n.cost = boostCost(good, b?.boosts?.[good] ?? 0); n.chips = costView(s, n.cost); // shut, its first level's price still shows
      n.gate = !b ? 'after Build' : y ? `after ${nodeName(name, y)}` : 'after Build';
      n.why = [cap(n.gate.startsWith('after ') ? `${n.gate.slice(6)} first` : n.gate)];
      return n;
    }
    n.copies = v.copies; n.cost = v.cost; n.chips = costView(s, v.cost); n.idle = now <= EPS;
    if (!v.blocked) { n.state = 'ready'; n.choice = boostId(name, k); }
    else if (/^short of/.test(v.blocked)) { n.state = 'short'; n.why = shortWhy(s, v.cost); }
    else { n.gate = gateText(name, v.blocked); n.why = [cap(n.gate.startsWith('after ') ? `${n.gate.slice(6)} first` : n.gate)]; } // the top step first (gold levels open at tier 4)
    return n;
  });

  // D-0491, D-1018: every other building but housing has one gold-level node: +pct to its output a level, gold and Prestige held;
  // a Prestige building's levels are capped a named step (goldLevelCap)
  if (hasGoldBranch(name)) {
    const v = goldLevelView(s).find(x => x.building === name), pct = Math.round(P.base.goldBranch.pct * 100);
    const capNow = b ? goldLevelCap(name, b.tier) : goldLevelCap(name, 1);
    const lr = effRaise(multWord(name), pct), line = `${raisesText([lr])} a level${capNow != null ? ` · up to Lv ${capNow} at ${stepName(name, Math.max(1, b?.tier ?? 1))}` : ''}`;
    const n = base('goldlv', 'gold', 4, nm.gold ?? 'Gold levels', '🪙', { effect: { lever: 'eff', scope: 'building', amount: pct, unit: '%', cond: null, opens: [], raises: [lr] }, line });
    n.repeat = true; n.max = capNow; n.cmd = { t: 'goldLevel', building: name };
    if (!v) { n.cost = goldLevelCost(0); n.chips = costView(s, n.cost); n.gate = 'after Build'; n.why = [`Build ${name} first`]; }
    else {
      n.copies = v.levels; n.cost = v.cost; n.chips = costView(s, v.cost);
      n.idle = (projectedState(s).base.output[name] ?? 0) <= EPS; // nobody works it this week: a level adds nothing yet
      if (!v.blocked) { n.state = 'ready'; n.choice = goldLevelId(name); }
      else if (v.blocked === 'capped') {
        const next = (b?.tier ?? 1) + 1;
        if (next > 4) { n.state = 'owned'; n.cost = null; n.chips = []; }
        else { n.gate = `after ${stepName(name, next)}`; n.why = [`${stepName(name, next)} first`]; }
      } else if (/^short of/.test(v.blocked)) { n.state = 'short'; n.why = shortWhy(s, v.cost); }
      else { n.gate = gateText(name, v.blocked); n.why = [cap(n.gate.startsWith('after ') ? `${n.gate.slice(6)} first` : n.gate)]; } // the top step first (gold levels open at tier 4)
    }
    gold.push(n);
  }

  const all = [...rows.flatMap(r => [...(r.step ? [r.step] : []), ...r.nodes]), ...gold];
  const tier = b?.tier ?? 0, k = keyInfo(name);
  return {
    building: name, lane: laneOf(name), icon: nm.icon, role: nm.role, state: st, tier, stepName: stepName(name, Math.max(1, tier)),
    key: { ...k, ...(k.kind === 'goods' && mainGood(s, name) ? { icon: goodGlyph(mainGood(s, name)!), good: mainGood(s, name)! } : {}), value: keyValue(s, name), atTarget: atTarget(s, name) }, rows: rows.filter(r => r.step || r.nodes.length || r.tier === 1), gold,
    ready: all.filter(n => n.state === 'ready').length, parent: parentRes[0] ?? null,
    children: RESEARCH.sections.flatMap(sec => sec.nodes.filter(x => x.parents.includes(name)).map(x => x.id)),
    gate: st === 'locked' ? `after ${lockedGate ?? 'its parent'}` : null,
  };
}

/** Every node of a tree, in order (Build row, steps with their extras, the gold row). */
export const treeNodes = (t: RTree): RNode[] => [...t.rows.flatMap(r => [...(r.step ? [r.step] : []), ...r.nodes]), ...t.gold];
/** The designer, 2026-11-20 ("buy a room directly from dormitory ... same with job slots"): the place buys a built building's own
 *  screen shows (base/tree.ts isPlaceNode: its rooms or cells, its Jobs' places), as Research draws them: cost chips, its line and
 *  why not now; a maxed one is left out. No rule of its own: the button sends the open screen's listed `buy` choice for the node. */
export const placeBuys = (s: GameState, name: string): RNode[] =>
  s.base.buildings[name] ? treeNodes(buildingTree(s, name)).filter(n => isPlaceNode(name, n.key) && n.state !== 'owned' && n.state !== 'off') : [];

/** The Job a building's tree names: its skilled worker Job (none for housing, the War Room). */
export const treeJob = (name: string): JobDef | undefined => JOBS[name]?.find(x => x.kind === 'worker' && x.skill);
/** The designer, 2026-11-15 ("should tell ... what the skill is, eg. garden tests what"): the Job a building is worked with and its
 *  skill, "Gardener: Nature"; '' for a building with no skilled Job. Who can take it is jobWho (D-0842: the tree's head shows it). */
export function jobLine(name: string): string {
  const j = treeJob(name);
  return j ? `${j.name}: ${j.skill}` : '';
}
/** A research card's line (research-screen.md "Research card wording"): what it opens, makes or serves, then who works it (jobLine,
 *  with "(mercs only)" or "(thralls only)" where the Job is closed to one kind, D-0842). */
export function cardLine(name: string): string {
  const nm = namesOf(name), need = NEED_OF[name], j = treeJob(name), job = j ? `${jobLine(name)}${j.who !== 'any' ? ` (${jobWho(j).text})` : ''}` : '';
  const withJob = (x: string): string => (job ? `${x} · ${job}` : x);
  if (nm.card) return withJob(nm.card);
  if (need) return withJob(`Opens ${need}`);
  const goods = BUILDINGS[name]?.base.goods ?? [];
  if (isProduction(name)) return withJob(goods.length ? `Makes ${goods.join(' and ')}` : `Makes ${boostGoods(name).slice(0, 2).join(' and ')}`);
  if (isPrestigeBuilding(name)) return withJob('Earns ◆ when staffed');
  return withJob(nm.role);
}
/** The Build node's line: what the building starts with. */
function buildLine(name: string): string {
  const need = NEED_OF[name];
  if (need) return cardLine(name);
  if (isHousing(name)) return `${HOUSING[name]![0]} ${name === 'Dormitory' ? 'rooms' : 'cells'}`;
  return cardLine(name);
}

// ------------------------------------------------------------ the relic-slot research (one node, in the Prestige lane)

export function relicNode(s: GameState): RNode {
  const c = relicNodeCost(), owned = s.base.relicSlots, ready = relicNodeReady(s), sh = shortOf(s, c);
  const n: RNode = {
    key: 'relic', building: '', branch: 'research', row: 0, name: RELIC_NAME.name, icon: '🏺', tier: null, flavour: RELIC_NAME.flavour,
    effect: { lever: 'special', scope: 'building', amount: 0, unit: '', cond: null, opens: [], raises: [] }, line: 'every building holds a relic',
    state: owned ? 'owned' : 'locked', repeat: false, copies: owned ? 1 : 0, max: 1, cost: owned ? null : c, chips: owned ? [] : costView(s, c),
    choice: null, cmd: { t: 'research', building: RELIC_NODE }, gate: null, why: [], note: null, sources: [], idle: false, goals: ['Prestige'], recipes: [], recipeLine: '',
  };
  if (owned) return n;
  if (!ready) { n.gate = 'once any building reaches tier 2'; n.why = ['Raise any building to tier 2 first']; } // relicNodeReady: a building at tier 2 (was worded as its first named step)
  else if (sh.length) { n.state = 'short'; n.why = shortWhy(s, c); }
  else { n.state = 'ready'; n.choice = 'rsrelic'; }
  return n;
}

/** D-0549: the paid Auto tiles research (gold only, one node, in the Production lane). */
export function autoNode(s: GameState): RNode {
  const c = autoNodeCost(), owned = !!s.base.autoTiles, ready = autoNodeReady(s), sh = shortOf(s, c);
  const n: RNode = {
    key: 'auto', building: '', branch: 'research', row: 0, name: AUTO_NODE, icon: '🤖', tier: null, flavour: null,
    effect: { lever: 'special', scope: 'building', amount: 0, unit: '', cond: null, opens: [], raises: [] }, line: 'a Manual/Auto switch on every production building: Auto makes the lowest stock first until its target',
    state: owned ? 'owned' : 'locked', repeat: false, copies: owned ? 1 : 0, max: 1, cost: owned ? null : c, chips: owned ? [] : costView(s, c),
    choice: null, cmd: { t: 'research', building: AUTO_NODE }, gate: null, why: [], note: null, sources: [], idle: false, goals: ['Goods'], recipes: [], recipeLine: '',
  };
  if (owned) return n;
  if (!ready) { n.gate = 'after a production building\'s first named step'; n.why = ['Raise a gatherer or workshop to its second step first']; }
  else if (sh.length) { n.state = 'short'; n.why = shortWhy(s, c); }
  else { n.state = 'ready'; n.choice = 'rsauto'; }
  return n;
}
/** The research nodes that belong to no building: the relic slots (Prestige lane) and Auto tiles (Production lane). */
export const globalNodes = (s: GameState): RNode[] => [relicNode(s), autoNode(s)];
export const GLOBAL_LANE: Record<string, string> = { relic: 'Prestige', auto: 'Production' };

// ------------------------------------------------------------ the research map, the rail and what is ready

export interface MapCard {
  building: string; lane: string; depth: number; parent: string | null; icon: string;
  state: RTree['state']; tier: number; stepName: string;
  line: string;              // what it opens, makes or serves (built: its key number in words)
  research: number;          // its research price in ◆ (0 once researched)
  ready: number;             // buys ready now in its tree
  badge: string;             // the rail's mark: "▲3", "◆7", "ready to build", "after Farm"
  build?: CostItem[];        // not built yet: its build cost (gold and goods), paid after the research
  goals: Goal[];
  recipes?: RecipeView[];    // not built yet: the goods it opens making of and their materials (D-1103 point 318; RNode's)
  recipeLine?: string;       // ... in words ("woodenware from wood")
}
export interface MapLane extends Lane { next: number | null; ramp: number; cards: MapCard[] }

/** The research map (research-screen.md "map view"): the five lanes, each building's card; the lane header states its price ramp. */
export function researchMap(s: GameState): MapLane[] {
  const open = researchOpen(s);
  return LANES.map(l => {
    const sec = RESEARCH.sections.find(x => x.name === l.name)!;
    const ramp = 0; // one Prestige price a tier (P.prestige.purchase): no ramp by nodes bought
    const prices = open.filter(r => r.section === l.name && r.ready).map(r => r.cost);
    const cards = sec.nodes.map((nd): MapCard => {
      const t = buildingTree(s, nd.id), r = open.find(x => x.id === nd.id);
      const keyLine = t.state === 'built' ? `${t.key.kind === 'goods' ? `${t.key.icon} ` : `${t.key.label} `}${n1(t.key.value)}${!t.key.unit ? '' : t.key.unit.startsWith('%') ? t.key.unit : ` ${t.key.unit}`}`.trim() : cardLine(nd.id);
      const badge = t.state === 'built' ? (t.ready ? `▲${t.ready}` : '')
        : t.state === 'researched' ? (t.ready ? 'ready to build' : 'to build')
          : t.state === 'open' ? `◆${r?.cost ?? 0}` : '🔒';
      return {
        building: nd.id, lane: l.name, depth: researchDepth(nd.id), parent: nd.parents[0] ?? null, icon: t.icon, state: t.state, tier: t.tier, stepName: t.stepName,
        line: keyLine, research: r?.cost ?? 0, ready: t.ready, badge, goals: goalsOf(nd.id), ...(t.state === 'built' ? {} : { build: costView(s, buildCost(nd.id)), ...recipesOf(nd.id, 'build') }),
      };
    });
    return { ...l, next: prices.length ? Math.min(...prices) : null, ramp, cards };
  });
}

/** A rough price to rank buys "cheapest first": Prestige first (it is the limited one), then gold and goods at the gold peg. */
const priceKey = (c: Cost | null): number => (c ? c.prestige * 1e6 + c.gold + c.wp * P.base.wpToGold : 0);
/** What can be bought now (research-screen.md "Ready now"): nodes matching `goal` first, then the cheapest; at most one per building. */
export function readyList(s: GameState, goal?: Goal | null): RNode[] {
  const all: RNode[] = [];
  for (const sec of RESEARCH.sections) for (const nd of sec.nodes) all.push(...treeNodes(buildingTree(s, nd.id)).filter(n => n.state === 'ready'));
  all.push(...globalNodes(s).filter(n => n.state === 'ready'));
  const fit = (n: RNode): number => (goal && n.goals.includes(goal) ? 0 : 1);
  // Claude's reading (KISS): a new building or a named step first, then extras and gold levels, then places; a buy that adds nothing
  // this week last; inside each, the cheapest
  const kind = (n: RNode): number => (n.idle ? 4 : n.branch === 'research' || n.branch === 'build' || n.branch === 'step' ? 0 : n.branch === 'place' ? 3 : 1);
  const sorted = all.sort((a, z) => fit(a) - fit(z) || kind(a) - kind(z) || priceKey(a.cost) - priceKey(z.cost));
  const seen = new Set<string>(), out: RNode[] = [];
  for (const n of sorted) { const k = n.building || n.key; if (seen.has(k)) continue; seen.add(k); out.push(n); }
  return out;
}
/** Every node that can be bought now (the Ready strip's "all N"). */
export const readyCount = (s: GameState): number =>
  RESEARCH.sections.reduce((a, sec) => a + sec.nodes.reduce((b2, nd) => b2 + buildingTree(s, nd.id).ready, 0), 0) + globalNodes(s).filter(n => n.state === 'ready').length;

/** The building the screen opens on (research-screen.md, the designer's open question settled by Claude's lean): the Library while
 *  it is not built, else (with a goal on) the building with the most ready buys for it, else the building of the first Ready buy. */
export function defaultBuilding(s: GameState, goal?: Goal | null): string {
  if (!s.base.buildings.Library) return 'Library';
  if (goal) {
    let best = '', most = 0;
    for (const sec of RESEARCH.sections) for (const nd of sec.nodes) {
      if (!goalsOf(nd.id).includes(goal)) continue;
      const t = buildingTree(s, nd.id);
      if (t.ready > most) { most = t.ready; best = nd.id; }
    }
    if (best) return best;
  }
  return readyList(s, goal).find(n => n.building)?.building ?? 'Library';
}

// ------------------------------------------------------------ "I want more: Morale": the six needs

export interface NeedChip { need: string; icon: string; building: string; state: RTree['state'] | 'serving'; value: number; research: number; lowest: boolean; line: string }
export interface NeedsBar { needs: NeedChip[]; morale: { now: number; projected: number }; below: number; mercs: number }
/** The needs bar under the Morale chip: each need's state ("Food +1.4 a merc", "Hygiene: research ◆7"), the mean Morale now and after
 *  this week, and how many mercs sit below their next level's mark after this week. */
export function needsBar(s: GameState): NeedsBar {
  const open = researchOpen(s);
  const chips = (NEEDS as readonly string[]).map((need): NeedChip => {
    const building = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!, st = buildingState(s, building), b = s.base.buildings[building];
    const value = b ? needScore(s, need).projected : 0, research = open.find(r => r.id === building)?.cost ?? 0;
    const line = b ? `${need} ${value >= 0 ? '+' : ''}${n1(value)} a merc` : st === 'researched' ? `${need}: build it` : st === 'open' ? `${need}: research ◆${research}` : `${need}: after ${RESEARCH_NODES[building]?.parents[0] ?? ''}`;
    return { need, icon: NEED_GLYPH[need] ?? '•', building, state: b ? 'serving' : st, value, research, lowest: false, line };
  });
  const low = chips.reduce((m, c) => Math.min(m, c.value), Infinity);
  for (const c of chips) if (c.value === low) { c.lowest = true; break; }
  const ms = s.roster.mercs, pm = previewMorale(s);
  const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : 0);
  const below = ms.filter(m => { const g = levelGate(s, m); return g.need != null && g.projected + EPS < g.need; }).length;
  return { needs: chips, morale: { now: mean(ms.map(m => m.morale)), projected: mean(ms.map(m => pm[m.id] ?? m.morale)) }, below, mercs: ms.length };
}

// ------------------------------------------------------------ the preview: a buy's before and after (the engine's own numbers)

export interface WorkFig { base: number; eff: number; wp: number }
export interface BuyPreview {
  ok: boolean;                                     // false: the buy can't be stepped now (short of ◆, or locked): no numbers
  topped: boolean;                                 // the gold or goods it is short of were lent for the preview only
  key: { label: string; icon: string; unit: string; good: string | null; before: number; after: number };
  goods: { good: string; icon: string; before: number; after: number }[]; // a goods building's goods this week
  work: { before: WorkFig | null; after: WorkFig | null }; // the building's work (WP = Base WP x Effectiveness) this week as planned; null: no building or housing
  morale: { before: number; after: number };       // the mercs' mean Morale after this week as planned
  levelling: number;                               // mercs that reach their next level's mark after the buy (and not before)
  held: { before: number; after: number };         // Prestige held after this week ("counts at End week")
  free: { before: number; after: number };         // Prestige free now
}
const PREVIEWS = new WeakMap<GameState, Map<string, BuyPreview>>();

/** The state with what a cost is short of in gold or goods lent (never Prestige), so a short buy still previews honestly. */
function lend(s: GameState, c: Cost | null): GameState {
  if (!c) return s;
  let t = s;
  const goldGap = c.gold - s.gold;
  if (goldGap > 0) t = { ...t, gold: s.gold + goldGap };
  // D-1136: each material its own units; D-1103 point 617: the seed is a good like them (lent, never bought)
  const need = [...(c.wp > EPS ? materialUnits(c.materials, c.wp) : []), ...(c.seed ? [c.seed] : [])];
  for (const { good: g, units } of need) {
    const gap = units - (t.stock[g] ?? 0);
    if (gap > EPS) t = { ...t, stock: { ...t.stock, [g]: (t.stock[g] ?? 0) + gap + EPS } };
  }
  return t;
}

/** A buy's preview (research-screen.md "Honesty"): the state stepped by the buy's command, the End-week projection read before and
 *  after. A short buy is previewed with the missing gold and goods lent (`topped`); a buy short of ◆ or locked has none. Cached per
 *  state and node. */
export function previewBuy(s: GameState, n: RNode): BuyPreview {
  const memo = PREVIEWS.get(s) ?? new Map<string, BuyPreview>();
  PREVIEWS.set(s, memo);
  const id = `${n.building}/${n.key}`, hit = memo.get(id);
  if (hit) return hit;
  const name = n.building, k = name ? keyInfo(name) : { label: '', icon: '', unit: '', kind: 'service' as const };
  const good = n.key.startsWith('gold:') ? n.key.slice(5) : (n.cmd?.t === 'buy' ? treeOf(name).find(x => x.id === (n.cmd as { node: string }).node)?.good : undefined)
    ?? (name && k.kind === 'goods' ? mainGood(s, name) : undefined);
  const t = n.state === 'ready' ? s : n.state === 'short' ? lend(s, n.cost) : s;
  let after: GameState | null = null;
  if (n.cmd && (n.state === 'ready' || n.state === 'short') && choices(t).some(c => JSON.stringify(c.cmd) === JSON.stringify(n.cmd))) {
    const r = step(t, n.cmd);
    if (!r.events.some(e => e.t === 'error')) after = r.state;
  }
  const read = (x: GameState) => {
    const ms = x.roster.mercs, pm = previewMorale(x);
    const lv = new Set(ms.filter(m => { const g = levelGate(x, m); return g.need != null && g.projected + EPS >= g.need; }).map(m => m.id));
    const bk = name && x.base.buildings[name] && k.kind === 'goods' ? buildingKey(x, name).goods : [];
    const kk = name && x.base.buildings[name] && hasEff(name) ? buildingKey(x, name) : null;
    return {
      key: name ? keyValue(x, name, good) : 0, goods: bk, lv, work: kk ? { base: kk.base, eff: kk.effMult, wp: kk.wp } : null,
      morale: ms.length ? ms.reduce((a, m) => a + (pm[m.id] ?? m.morale), 0) / ms.length : 0,
      held: prestigeBar(x).projected, free: prestigeFree(x),
    };
  };
  const a = read(t), z = after ? read(after) : a;
  const goods = [...new Set([...a.goods.map(g => g.good), ...z.goods.map(g => g.good)])].map(g => ({
    good: g, icon: goodGlyph(g), before: a.goods.find(x => x.good === g)?.units ?? 0, after: z.goods.find(x => x.good === g)?.units ?? 0,
  }));
  const p: BuyPreview = {
    ok: !!after, topped: !!after && t !== s,
    key: { label: k.kind === 'goods' && good ? good : k.label, icon: k.kind === 'goods' && good ? goodGlyph(good) : k.icon, unit: k.unit, good: k.kind === 'goods' ? good ?? null : null, before: a.key, after: z.key },
    goods, work: { before: a.work, after: z.work }, morale: { before: a.morale, after: z.morale }, levelling: [...z.lv].filter(id => !a.lv.has(id)).length,
    held: { before: a.held, after: z.held }, free: { before: a.free, after: z.free },
  };
  memo.set(id, p);
  return p;
}

/** The building's work before and after as words ("work 2.4 → 3.1 (effectiveness ×1.15 → ×1.30)"), the side that moved named; '' when it did not move. */
export function workChange(p: BuyPreview): string {
  const a = p.work.before, z = p.work.after;
  if (!a || !z || Math.abs(a.wp - z.wp) < 0.005) return '';
  const side = [
    Math.abs(a.base - z.base) > 0.005 ? `base ${figText(a.base)} → ${figText(z.base)}` : '',
    Math.abs(a.eff - z.eff) > 0.005 ? `effectiveness ×${a.eff.toFixed(2)} → ×${z.eff.toFixed(2)}` : '',
  ].filter(Boolean).join(', ');
  return `work ${figText(a.wp)} → ${figText(z.wp)}${side ? ` (${side})` : ''}`;
}

/** A preview as one line, the same words in both UIs: "Food +1.4 → +3.4 a merc · Morale 4.1 → 6.1 · 2 reach their next level · ◆ 184 → 201 at End week". */
export function buyPreviewText(p: BuyPreview): string {
  if (!p.ok) return '';
  const parts: string[] = [];
  const ch = (a: number, z: number): boolean => Math.abs(a - z) > 0.05;
  const keyText = `${p.key.label} ${n1(p.key.before)} → ${n1(p.key.after)}${!p.key.unit ? '' : p.key.unit.startsWith('%') ? p.key.unit : ` ${p.key.unit}`}`;
  if (p.key.label && ch(p.key.before, p.key.after)) parts.push(keyText);
  const wk = workChange(p);
  if (wk) parts.push(wk);
  if (ch(p.morale.before, p.morale.after)) parts.push(`Morale ${n1(p.morale.before)} → ${n1(p.morale.after)}`);
  if (p.levelling) parts.push(`${p.levelling} reach${p.levelling === 1 ? 'es' : ''} their next level`);
  if (p.held.before !== p.held.after) parts.push(`◆ held ${p.held.before} → ${p.held.after} at End week`);
  if (p.free.before !== p.free.after) parts.push(`◆ free ${p.free.before} → ${p.free.after}`);
  if (!parts.length && p.key.label) parts.push(keyText);
  return parts.join(' · ');
}

// ------------------------------------------------------------ Prestige upkeep (the in-use list, newest first)

export interface UpkeepRow { id: string; index: number; name: string; building: string; icon: string; cost: number; eff: number; disabled: boolean; choice: string | null; switchOn: 'off' | 'on' }
/** The Prestige upkeep drawer (research-screen.md "Navigation"): each holding by building, newest first, with Switch off / on. The
 *  choice ids are the engine's dis<k> / en<k> (k: its place oldest first); Switch on is listed only while ◆ free covers it. */
export function upkeep(s: GameState): UpkeepRow[] {
  const free = prestigeFree(s);
  return s.base.prestige.entries.map((e, i): UpkeepRow => {
    const node = e.node?.split('#')[0], copy = e.node?.split('#')[1];
    const def = node && e.building ? treeOf(e.building).find(n => n.id === node) : undefined;
    const name = e.kind === 'research' ? `Research ${e.building}` : e.node === RELIC_NODE ? RELIC_NAME.name : def ? `${nodeName(e.building, def)}${copy ? ` ${Number(copy) + 1}` : ''}` : e.label;
    const on = e.disabled && prestigeCovers(e.cost, free);
    return {
      id: e.id, index: i + 1, name, building: e.building, icon: e.building ? namesOf(e.building).icon : '🏺', cost: e.cost, eff: e.eff, disabled: e.disabled,
      choice: e.disabled ? (on ? `en${i + 1}` : null) : `dis${i + 1}`, switchOn: e.disabled ? 'on' : 'off',
    };
  }).reverse();
}
/** "working at 70% (short of ◆)", "switched off": an upkeep row's state in words; '' at full. */
export const upkeepState = (r: UpkeepRow): string => (r.disabled ? 'switched off' : r.eff < 1 - EPS ? `working at ${pctText(r.eff)} (short of ◆)` : '');

/** Every node of every building's tree (and the relic-slot research): the wording lint's input. */
export function everyNode(s: GameState): RNode[] {
  return [...RESEARCH.sections.flatMap(sec => sec.nodes.flatMap(nd => treeNodes(buildingTree(s, nd.id)))), ...globalNodes(s)];
}
/** The lanes' order of every building (rail and text UI). */
export const LANE_BUILDINGS: string[] = RESEARCH.sections.flatMap(sec => sec.nodes.map(n => n.id));
