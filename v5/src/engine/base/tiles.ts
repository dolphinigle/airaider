// engine/base/tiles.ts: production tiles (D-0549). A gatherer or workshop has tiles in grid order, each painted with one good
// (a workshop's tile is a station running one recipe) or empty. The workers' Base WP fills the tiles in grid order, one WP a
// tile, the last one part-worked; a tile that cannot work this week (its good at its make-until target, its inputs short, a
// food tile in a halt week) is skipped and its WP moves on. Inputs are shared in grid order. planTiles is the ONE plan: the
// week (runHomeWork), buildingWp, both UIs and the auto-player read it. Pure: no state changes.

import { P } from '../params';
import { BUILDINGS, GOODS } from '../data';
import type { BuildingState, GameState, TilePlan, TileRow } from '../types';
import { haltsGood } from '../calendar';
import { activeNodes } from './rules';
import { goodValue, isProduction, recipesAt, treeOf, unitWork, inputUnits } from './tree';
import { EMBASSY, FAVOUR_KEYS } from '../factions/keys';

const EPS = 1e-9;

/** The goods a production building may make now: its starting goods plus its active yield upgrades (D-0303). */
export function unlockedGoods(s: GameState, b: BuildingState, act = activeNodes(s, b)): string[] {
  if (b.name === EMBASSY) return [...FAVOUR_KEYS]; // D-1122: every faction's favour, from Build (each tile set to the faction it lobbies)
  const def = BUILDINGS[b.name]!;
  return [...def.base.goods, ...treeOf(b.name).filter(n => n.kind === 'yield' && act[n.id]).map(n => n.good!)];
}

/** A good's recipes at a building (alternatives; [] for a good gathered from nothing): tree.ts's. */
export { recipesAt };

// ------------------------------------------------------------ D-0871: one tile, one recipe
// A tile's paint is a tile key: the good's name where the building has one way to make it (or gathers it from nothing), else the
// good and that recipe's inputs, "oil/fish", "meal/vegetables+meat+fish". The tile draws only its own recipe's inputs.

/** The tile key of a good's recipe at a building (`recipe` the inputs; the good alone when it has one way here). */
export const tileKey = (building: string, good: string, recipe: string[]): string => (recipesAt(building, good).length > 1 ? `${good}/${recipe.join('+')}` : good);
/** Every tile key a good has at a building, one a recipe, in the ledger's order. */
export const tileKeys = (building: string, good: string): string[] => {
  const rs = recipesAt(building, good);
  return rs.length > 1 ? rs.map(r => tileKey(building, good, r)) : [good];
};
/** The good a tile key makes. */
export const tileGood = (key: string): string => key.split('/')[0]!;
/** A tile key's recipe at a building: its inputs ([] gathered from nothing), or null when the key names no recipe there. */
export function tileRecipe(building: string, key: string): string[] | null {
  const g = tileGood(key), rs = recipesAt(building, g);
  if (!key.includes('/')) return rs.length <= 1 ? (rs[0] ?? []) : null;
  return rs.find(r => tileKey(building, g, r) === key) ?? null;
}
/** A tile key as both UIs name it: "oil ← fish" (a good with several recipes here), else the good. */
export const tileLabel = (key: string): string => (key.includes('/') ? `${tileGood(key)} ← ${key.slice(key.indexOf('/') + 1).split('+').join(' + ')}` : key);
/** D-0871 (Claude's reading of "the cheaper first"): a recipe's cost here, its inputs' value plus its own work (D-0894). */
export const recipeCost = (good: string, recipe: string[]): number => recipe.reduce((a, x) => a + goodValue(x) * inputUnits(good, recipe, x), 0) + unitWork(good, recipe);
/** A good's tile keys at a building, the cheapest recipe first (ledger order on a tie). The paper prices every recipe at its good's value,
 *  so costs within a hundredth are a tie: the goods table's rounding picked between them (iron from coal over wood, D-1103 point 1823). */
export const keysCheapFirst = (building: string, good: string): string[] =>
  tileKeys(building, good).map((k, i) => ({ k, i, c: recipeCost(good, tileRecipe(building, k) ?? []) })).sort((a, z) => (Math.abs(a.c - z.c) > 0.01 ? a.c - z.c : a.i - z.i)).map(x => x.k);

/** D-0549: a new production building's tiles: P.base.tile.start, painted with its starting goods in turn (each its cheapest recipe). */
export function startTiles(name: string): (string | null)[] {
  if (!isProduction(name)) return [];
  if (name === EMBASSY) return Array<string | null>(P.base.tile.start).fill(null); // D-1122: the player picks whom to lobby
  const goods = BUILDINGS[name]!.base.goods;
  return Array.from({ length: P.base.tile.start }, (_, i) => { const g = goods[i % goods.length]; return g ? keysCheapFirst(name, g)[0]! : null; });
}

/** D-0549, D-1066: the gold of a building's bought tile `k` (0-based): P.base.tile.goldBase + goldStep x k, gold only. */
const tileCost = (_name: string, k: number): number => P.base.tile.goldBase + P.base.tile.goldStep * k; // D-1066: a base plus a linear step, a formality price
/** D-0549, D-0554: the next tile's gold (tileCost of the tiles bought so far). */
export const tilePrice = (b: BuildingState): number => tileCost(b.name, Math.max(0, b.tiles.length - P.base.tile.start));
/** The paint a bought tile copies: the last painted tile's (else the building's first starting good, its cheapest recipe). */
export const lastGood = (b: BuildingState): string | null => {
  const g = BUILDINGS[b.name]?.base.goods[0]; // the Embassy has none: a bought tile copies the last faction painted, else stays empty
  return [...b.tiles].reverse().find((k): k is string => !!k) ?? (g ? keysCheapFirst(b.name, g)[0]! : null);
};
/** D-0549: the gold every tile bought so far cost (each at its price then), over the base: the bench's tile sink. */
export function tileTotals(s: GameState): { tiles: number; gold: number } {
  let tiles = 0, gold = 0;
  for (const b of Object.values(s.base.buildings)) for (let n = P.base.tile.start; n < b.tiles.length; n++) {
    tiles++; gold += tileCost(b.name, n - P.base.tile.start);
  }
  return { tiles, gold };
}

/** Units of a good one full tile (1 base WP) makes: the WP's units at the good's own work (D-0302) for the tile's recipe (D-0894;
 *  absent: the good's first recipe); `eff` the building's (with the week's scale), `boost` the good's own boost Effectiveness on the same scale (D-0549). */
export const tileYield = (good: string, eff: number, boost = 0, recipe?: string[]): number => (eff + boost) / unitWork(good, recipe);
/** D-0549, D-1018: each good's gold-level Effectiveness at a building: pct × its levels (gold only, so never dimmed). Added to the
 *  building's Effectiveness for that good's tiles only. */
export function boostMods(_s: GameState, b: BuildingState): Record<string, number> {
  return Object.fromEntries(Object.entries(b.boosts ?? {}).map(([g, n]) => [g, P.base.goldBranch.pct * n]));
}

/** D-1103 point 1224: the building's own Auto tiles upgrades bought (0 none, 1 Auto tiles, 2 Auto tiles II). */
export const autoLevel = (b: BuildingState | undefined): number => (b && isProduction(b.name) ? b.autoLv ?? 0 : 0);
/** ... is its next one (`level`) open: the one before it bought and the building at that upgrade's tier (2, then 4)? */
export const autoNodeReady = (b: BuildingState, level: number): boolean => autoLevel(b) === level - 1 && level <= P.base.tile.autoTier.length && b.tier >= P.base.tile.autoTier[level - 1]!;
/** Does the Auto planner paint this building's tiles this week (its switch on, its own Auto tiles bought)? */
export const autoOn = (_s: GameState, b: BuildingState): boolean => autoLevel(b) >= 1 && !!b.auto;
/** D-1103 point 1224: is a recipe tile (a tile key) checked for this building's Auto planner (absent from autoOff: checked)? Manual paint ignores it. */
export const autoKeyOn = (b: BuildingState, key: string): boolean => !(b.autoOff ?? []).includes(key);
/** ... a good's lower limit (0: none) and priority (1 to autoPrioMax) for Auto, read only with Auto tiles II. */
export const autoFloor = (b: BuildingState, g: string): number => (autoLevel(b) >= 2 ? b.floors?.[g] ?? 0 : 0);
export const autoPrio = (b: BuildingState, g: string): number => (autoLevel(b) >= 2 ? b.prio?.[g] ?? 1 : 1);
/** D-1143: what a bought tile starts as on Auto, in words (the stored copy of the last tile is repainted by the planner this week). */
export const AUTO_NEXT = 'the Auto planner\'s pick (lowest stock first)';

/** One worker's work and their Job skill's level (D-0552: skillLevel, trained after caps plus relic; absent: meets every gate). */
export interface PlanWorker { id: string; power: number; skill?: number }

/** D-0552, D-1164: the Job skill level a good's tiles need, by the good's tier (P.base.tile.gateByTier; T1 none). Same in every building that makes it. */
export const tileGate = (_building: string, good: string): number => P.base.tile.gateByTier[(GOODS[good]?.tier ?? 1) - 1] ?? 1;
/** Does a worker meet a gate? A gate of 1 is none (a common skill's worker without the entry still qualifies). */
export const meetsGate = (w: PlanWorker, gate: number): boolean => gate <= 1 || (w.skill ?? Infinity) + EPS >= gate;

export interface PlanInput {
  goods: (string | null)[]; // the painting this week
  workers: PlanWorker[];    // the workers present, in slot order
  eff: number;              // units a WP: the building's Effectiveness × Prestige efficiency × the week's Output event (goods only, D-0406)
  boost?: Record<string, number>; // D-0549: each good's boost Effectiveness, on the same scale (× efficiency × the Output event)
  auto?: boolean;
}

/** The workers in the greedy's order (D-0552): the lowest skill level first, then slot; each with its WP left. */
const pool = (ws: PlanWorker[]): { w: PlanWorker; left: number }[] =>
  ws.map((w, i) => ({ w, i, left: w.power })).sort((a, z) => (a.w.skill ?? Infinity) - (z.w.skill ?? Infinity) || a.i - z.i).map(({ w, left }) => ({ w, left }));

/** D-1143, D-1154: why a plan's skipped tiles let work pass them, in words, each once (show only). */
const SKIP_WORD: Record<NonNullable<TileRow['why']>, string> = { input: 'inputs short', skill: 'a skill gate', target: 'at target', locked: 'not made now', winter: 'winter' };
export const skipWords = (plan: TilePlan): string[] => [...new Set(plan.tiles.filter(r => r.state === 'skip' && r.why).map(r => SKIP_WORD[r.why!]))];

/**
 * D-0549, D-0552: the week's tile plan, against the stock as it stands (`s.stock`; the week calls it at the building's turn, after
 * the buildings before it in WORK_ORDER made and drew). Grid order is priority: a tile that cannot start (empty, its good not made
 * now, winter, at its target, inputs short) is skipped and costs nothing; one whose gate no present worker meets is skipped ('skill');
 * otherwise the qualified workers with work left fill it, the lowest skill level first, up to 1 WP, less where its good reaches its
 * target ('target', the rest moves on) or an input runs out ('part' with `needs`); with their work spent it idles. Work below every
 * gate is left unused. D-0871: a tile runs its own recipe (its key), drawing one unit of each of its inputs a unit made; short of
 * one it is skipped.
 */
export function planTiles(s: GameState, b: BuildingState, x: PlanInput): TilePlan {
  const unlocked = new Set(unlockedGoods(s, b)), targets = b.targets ?? {}, stock: Record<string, number> = { ...s.stock };
  const raw = x.workers.reduce((a, w) => a + w.power, 0), ws = pool(x.workers);
  let idle = 0, rest = raw; // the work left, kept as one running sum as D-0549 did (the same floats with no gate)
  const made: Record<string, number> = {}, drawn: Record<string, number> = {};
  const rows = x.goods.map((key): TileRow => {
    const g = key ? tileGood(key) : null;
    const r: TileRow = { good: g, key, state: 'empty', share: 0, units: 0, recipe: [], workers: [] };
    if (!g || !key) return r;
    const gate = tileGate(b.name, g);
    if (gate > 1) r.gate = gate;
    const skip = (why: NonNullable<TileRow['why']>, needs?: string[]): TileRow => ({ ...r, state: 'skip', why, ...(needs ? { needs } : {}) });
    const recipe = tileRecipe(b.name, key);
    if (!unlocked.has(g) || !recipe) return skip('locked');
    if (haltsGood(s, b.name, g)) return skip('winter');
    const tgt = targets[g], have = stock[g] ?? 0;
    if (tgt != null && have >= tgt - EPS) return skip('target');
    const short = recipe.filter(i => (stock[i] ?? 0) <= EPS);
    if (short.length) return skip('input', short);
    if (!ws.length) { idle++; return { ...r, state: 'idle' }; } // E-0362: nobody works here: no hands, not a skill gate nobody meets
    const able = ws.filter(o => meetsGate(o.w, gate));
    if (!able.length) return skip('skill');
    const rem = able.length === ws.length ? rest : able.reduce((a, o) => a + o.left, 0); // every worker qualifies: the running sum (D-0549's floats)
    if (rem <= EPS) { idle++; return { ...r, state: 'idle' }; }
    const pf = tileYield(g, x.eff, x.boost?.[g], recipe), cap = Math.min(1, rem);
    const room = tgt == null ? Infinity : (tgt - have) / pf;
    const sh = (i: string): number => inputUnits(g, recipe, i); // the units of each input a unit draws (data/balance.json)
    const roomIn = Math.min(Infinity, ...recipe.map(i => (stock[i] ?? 0) / (pf * sh(i))));
    const fill = Math.max(0, Math.min(cap, room, roomIn)), units = fill * pf;
    const state: TileRow['state'] = fill >= 1 - EPS ? 'worked' : room <= fill + EPS && room < cap - EPS ? 'target' : 'part';
    const needs = state === 'part' && roomIn <= fill + EPS && roomIn < cap - EPS ? recipe.filter(i => (stock[i] ?? 0) / (pf * sh(i)) <= fill + EPS) : undefined;
    const workers: string[] = [];
    let need = fill;
    for (const o of able) { // the lowest-qualified first (gates nest, so this keeps the most work for the gated tiles after)
      if (need <= 1e-6) break;
      const take = Math.min(o.left, need);
      if (take <= 1e-6) continue;
      o.left -= take; need -= take; workers.push(o.w.id);
    }
    rest -= fill;
    stock[g] = have + units;
    made[g] = (made[g] ?? 0) + units;
    for (const i of recipe) { stock[i] = (stock[i] ?? 0) - units * sh(i); drawn[i] = (drawn[i] ?? 0) + units * sh(i); }
    return { ...r, state, share: fill, units, recipe, workers, ...(needs?.length ? { needs } : {}) };
  });
  return { tiles: rows, raw, used: raw - rest, unused: Math.max(0, rest), idle, made, drawn, spare: Object.fromEntries(ws.filter(o => o.left > 1e-6).map(o => [o.w.id, o.left])), auto: !!x.auto };
}

/**
 * D-0549's Auto planner, today's rule kept (D-0300, D-0324): lowest stock first among the goods below their make-until target
 * (no target: always below), as a tile at a time. Grid order: each tile the workers' work reaches is painted with the good lowest
 * in stock (counting what the tiles before it make) that can work now (not halted, a recipe's inputs in stock, D-0552: a qualified
 * worker with work left), and its work is spent as planTiles would; a tile past the work, or with no good that can work, keeps its
 * paint. D-0871: the good's recipe tile whose inputs are in stock, the cheaper first (keysCheapFirst). `goods`: the goods it may pick
 * (the building's unlocked goods by default; the auto-player passes the ones it wants). `reach`: the tiles the work reaches.
 * D-1103 point 1224: never a recipe tile unchecked here (b.autoOff; a tile it leaves holding one is emptied, so no tile makes it); with
 * Auto tiles II, the goods below their lower limit go first, the highest priority first (then the lowest stock).
 */
export function autoPaint(s: GameState, b: BuildingState, x: Omit<PlanInput, 'goods'> & { goods?: string[] }): { tiles: (string | null)[]; reach: number; wanted: Record<string, string[]> } {
  const unlocked = unlockedGoods(s, b), goods = (x.goods ?? unlocked).filter(g => unlocked.includes(g) && !haltsGood(s, b.name, g));
  const keep = (cur: string | null): string | null => (cur && !autoKeyOn(b, cur) ? null : cur);
  const targets = b.targets ?? {}, stock: Record<string, number> = { ...s.stock }, ws = pool(x.workers);
  let reach = 0, rest = x.workers.reduce((a, w) => a + w.power, 0); // the running sum as D-0549 kept it (the same floats with no gate)
  const leftFor = (g: string): number => { const able = ws.filter(o => meetsGate(o.w, tileGate(b.name, g))); return able.length === ws.length ? rest : able.reduce((a, o) => a + o.left, 0); };
  const keyFor = (g: string): string | undefined => keysCheapFirst(b.name, g).find(k => autoKeyOn(b, k) && (tileRecipe(b.name, k) ?? []).every(i => (stock[i] ?? 0) > EPS));
  // D-1103 point 1571 (the designer: "salt shortage often not included in the button to buy all shortage" / "its missing from
  // shorage altogether"): a good Auto would paint first but cannot, its every allowed recipe short of an input, is starved for those inputs
  // as a painted tile skipped for inputs is (base.starved: the stock rail's marks, the week's notEnough, the Market's Add all). Only inputs the
  // company knows (held now or used last week): an input it never had is no shortage, only a recipe it has not set up
  const known = (i: string): boolean => i in s.stock || ((s.base.lastFlows ?? s.base.flows)?.[i]?.used ?? 0) > EPS;
  const shortFor = (g: string): string[] | null => {
    const keys = keysCheapFirst(b.name, g).filter(k => autoKeyOn(b, k));
    if (!keys.length || keyFor(g)) return null;
    const short = (tileRecipe(b.name, keys[0]!) ?? []).filter(i => (stock[i] ?? 0) <= EPS);
    return short.length && short.every(known) ? short : null;
  };
  const wanted: Record<string, string[]> = {};
  // D-1103 point 1227 (the designer: "auto tile production doesnt take into account consumption?"): Auto reads a good by the stock left after
  // a week of its use (last week's, s.base.flows), not the stock alone: the lowest-first order, the lower limit and the make-until target
  // point 1232 (the designer: "in my game it still tries to make hats over linen thats sitting at 1 linen"): a short good's use stopped at
  // what was held, so its demand reads as what was wanted (the needs' and the battle items' asks), else what was used
  // the last whole week's flows: inside the week's run `flows` is being rebuilt (cleared before the tiles are planned), so read `lastFlows`
  const used = (g: string): number => { const f = (s.base.lastFlows ?? s.base.flows)?.[g]; return Math.max(f?.used ?? 0, (f?.wanted ?? 0) + (f?.drawn ?? 0)); }, left = (g: string): number => (stock[g] ?? 0) - used(g);
  const low = (g: string): boolean => left(g) < autoFloor(b, g) - EPS;
  const tiles = b.tiles.map(cur => {
    if (rest <= EPS) return keep(cur);
    const can = goods.filter(g => (targets[g] == null || left(g) < targets[g]! - EPS) && leftFor(g) > EPS), ok = can.filter(g => !!keyFor(g));
    const urgent = ok.filter(low), pick = urgent.length ? urgent : ok;
    const order = (p: string, q: string): number => (urgent.length ? autoPrio(b, q) - autoPrio(b, p) : 0) || left(p) - left(q);
    const g = pick.sort(order)[0];
    // the goods ranked before the pick (or any, with no pick) that only an out-of-stock input keeps off this tile
    for (const w of can.filter(c => !keyFor(c) && (!urgent.length || low(c))).sort(order)) {
      if (g && order(w, g) >= 0) break;
      const short = shortFor(w);
      if (short && !wanted[w]) wanted[w] = short;
    }
    if (!g) return keep(cur);
    reach++;
    const key = keyFor(g)!, recipe = tileRecipe(b.name, key) ?? [];
    const pf = tileYield(g, x.eff, x.boost?.[g], recipe), tgt = targets[g];
    const sh = (i: string): number => inputUnits(g, recipe, i);
    const fill = Math.max(0, Math.min(1, leftFor(g), tgt == null ? Infinity : (tgt - left(g)) / pf, ...recipe.map(i => (stock[i] ?? 0) / (pf * sh(i)))));
    let need = fill;
    for (const o of ws) if (need > 1e-9 && meetsGate(o.w, tileGate(b.name, g))) { const take = Math.min(o.left, need); o.left -= take; need -= take; }
    rest -= fill;
    stock[g] = (stock[g] ?? 0) + fill * pf;
    for (const i of recipe) stock[i] = (stock[i] ?? 0) - fill * pf * sh(i);
    return key;
  });
  return { tiles, reach, wanted };
}
