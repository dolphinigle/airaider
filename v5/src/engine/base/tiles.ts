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
import { buildTier, isProduction, treeOf, unitWork } from './tree';

const EPS = 1e-9;

/** The goods a production building may make now: its starting goods plus its active yield upgrades (D-0303). */
export function unlockedGoods(s: GameState, b: BuildingState, act = activeNodes(s, b)): string[] {
  const def = BUILDINGS[b.name]!;
  return [...def.base.goods, ...treeOf(b.name).filter(n => n.kind === 'yield' && act[n.id]).map(n => n.good!)];
}

/** A good's recipes at a building (alternatives; [] for a good gathered from nothing). */
export const recipesAt = (building: string, good: string): string[][] => GOODS[good]?.sources.find(x => x.building === building)?.recipes ?? [];

/** D-0549: a new production building's tiles: P.base.tile.start, painted with its starting goods in turn. */
export function startTiles(name: string): (string | null)[] {
  if (!isProduction(name)) return [];
  const goods = BUILDINGS[name]!.base.goods;
  return Array.from({ length: P.base.tile.start }, (_, i) => goods[i % goods.length] ?? null);
}

/** D-0549, D-0554: the gold of a building's bought tile `k` (0-based): P.base.tile.gold by the building's Build tier × growth^k, gold only. */
const tileCost = (name: string, k: number): number => Math.round(P.base.tile.gold[buildTier(name) - 1]! * Math.pow(P.base.tile.growth, k));
/** D-0549, D-0554: the next tile's gold (tileCost of the tiles bought so far). */
export const tilePrice = (b: BuildingState): number => tileCost(b.name, Math.max(0, b.tiles.length - P.base.tile.start));
/** The good a bought tile copies: the last painted tile's (else the building's first starting good). */
export const lastGood = (b: BuildingState): string | null =>
  [...b.tiles].reverse().find((g): g is string => !!g) ?? BUILDINGS[b.name]?.base.goods[0] ?? null;
/** D-0549: the gold every tile bought so far cost (each at its price then), over the base: the bench's tile sink. */
export function tileTotals(s: GameState): { tiles: number; gold: number } {
  let tiles = 0, gold = 0;
  for (const b of Object.values(s.base.buildings)) for (let n = P.base.tile.start; n < b.tiles.length; n++) {
    tiles++; gold += tileCost(b.name, n - P.base.tile.start);
  }
  return { tiles, gold };
}

/** Units of a good one full tile (1 base WP) makes: the WP's units at the good's own work (D-0302); `eff` the building's (with the
 *  week's scale), `boost` the good's own boost Effectiveness on the same scale (D-0549). */
export const tileYield = (good: string, eff: number, boost = 0): number => (eff + boost) / unitWork(good);
/**
 * D-0549: each good's boost Effectiveness at a building: pct × its copies, each copy at its Prestige entry's efficiency (held like every
 * Prestige cost, D-0292: a shortfall dims the newest boost first; a disabled copy adds nothing). Added to the building's Effectiveness
 * for that good's tiles only.
 */
export function boostMods(s: GameState, b: BuildingState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of s.base.prestige.entries) {
    if (e.kind !== 'boost' || e.building !== b.name || e.disabled || !e.node) continue;
    const g = e.node.slice('boost:'.length).split('#')[0]!;
    out[g] = (out[g] ?? 0) + P.base.boost.pct * e.eff;
  }
  return out;
}

/** D-0549: the Auto tiles research is offered once any production building stands at tier 2 (and is not bought yet). */
export const autoNodeReady = (s: GameState): boolean => !s.base.autoTiles && Object.values(s.base.buildings).some(b => isProduction(b.name) && b.tier >= 2);
/** Does the Auto planner paint this building's tiles this week (its switch on, the research bought)? */
export const autoOn = (s: GameState, b: BuildingState): boolean => !!s.base.autoTiles && !!b.auto;

/** One worker's work and their Job skill's level (D-0552: skillLevel, trained after caps plus relic; absent: meets every gate). */
export interface PlanWorker { id: string; power: number; skill?: number }

/** D-0552 (accepted, the designer: "balance is less important than flavor"): the Job skill level a good's tiles need, by good (P.base.tile.minSkill; a `building:good` key where a good is made in two buildings with different gates; unlisted: no gate). */
export const tileGate = (building: string, good: string): number => P.base.tile.minSkill[`${building}:${good}`] ?? P.base.tile.minSkill[good] ?? 1;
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

/**
 * D-0549, D-0552: the week's tile plan, against the stock as it stands (`s.stock`; the week calls it at the building's turn, after
 * the buildings before it in WORK_ORDER made and drew). Grid order is priority: a tile that cannot start (empty, its good not made
 * now, winter, at its target, inputs short) is skipped and costs nothing; one whose gate no present worker meets is skipped ('skill');
 * otherwise the qualified workers with work left fill it, the lowest skill level first, up to 1 WP, less where its good reaches its
 * target ('target', the rest moves on) or an input runs out ('part' with `needs`); with their work spent it idles. Work below every
 * gate is left unused. Inputs are drawn one unit each a unit made, from the first recipe whose inputs are all in stock.
 */
export function planTiles(s: GameState, b: BuildingState, x: PlanInput): TilePlan {
  const unlocked = new Set(unlockedGoods(s, b)), targets = b.targets ?? {}, stock: Record<string, number> = { ...s.stock };
  const raw = x.workers.reduce((a, w) => a + w.power, 0), ws = pool(x.workers);
  let idle = 0, rest = raw; // the work left, kept as one running sum as D-0549 did (the same floats with no gate)
  const made: Record<string, number> = {}, drawn: Record<string, number> = {};
  const rows = x.goods.map((g): TileRow => {
    const r: TileRow = { good: g, state: 'empty', share: 0, units: 0, recipe: [], workers: [] };
    if (!g) return r;
    const gate = tileGate(b.name, g);
    if (gate > 1) r.gate = gate;
    const skip = (why: NonNullable<TileRow['why']>, needs?: string[]): TileRow => ({ ...r, state: 'skip', why, ...(needs ? { needs } : {}) });
    if (!unlocked.has(g)) return skip('locked');
    if (haltsGood(s, b.name, g)) return skip('winter');
    const tgt = targets[g], have = stock[g] ?? 0;
    if (tgt != null && have >= tgt - EPS) return skip('target');
    const recipes = recipesAt(b.name, g), recipe = recipes.length ? recipes.find(rc => rc.every(i => (stock[i] ?? 0) > EPS)) : [];
    if (!recipe) return skip('input', recipes.map(rc => rc.filter(i => (stock[i] ?? 0) <= EPS)).sort((p, q) => p.length - q.length)[0] ?? []);
    const able = ws.filter(o => meetsGate(o.w, gate));
    if (!able.length) return skip('skill');
    const rem = able.length === ws.length ? rest : able.reduce((a, o) => a + o.left, 0); // every worker qualifies: the running sum (D-0549's floats)
    if (rem <= EPS) { idle++; return { ...r, state: 'idle' }; }
    const pf = tileYield(g, x.eff, x.boost?.[g]), cap = Math.min(1, rem);
    const room = tgt == null ? Infinity : (tgt - have) / pf;
    const roomIn = Math.min(Infinity, ...recipe.map(i => (stock[i] ?? 0) / pf));
    const fill = Math.max(0, Math.min(cap, room, roomIn)), units = fill * pf;
    const state: TileRow['state'] = fill >= 1 - EPS ? 'worked' : room <= fill + EPS && room < cap - EPS ? 'target' : 'part';
    const needs = state === 'part' && roomIn <= fill + EPS && roomIn < cap - EPS ? recipe.filter(i => (stock[i] ?? 0) / pf <= fill + EPS) : undefined;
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
    for (const i of recipe) { stock[i] = (stock[i] ?? 0) - units; drawn[i] = (drawn[i] ?? 0) + units; }
    return { ...r, state, share: fill, units, recipe, workers, ...(needs?.length ? { needs } : {}) };
  });
  return { tiles: rows, raw, used: raw - rest, unused: Math.max(0, rest), idle, made, drawn, spare: Object.fromEntries(ws.filter(o => o.left > 1e-6).map(o => [o.w.id, o.left])), auto: !!x.auto };
}

/**
 * D-0549's Auto planner, today's rule kept (D-0300, D-0324): lowest stock first among the goods below their make-until target
 * (no target: always below), as a tile at a time. Grid order: each tile the workers' work reaches is painted with the good lowest
 * in stock (counting what the tiles before it make) that can work now (not halted, inputs in stock, D-0552: a qualified worker with
 * work left), and its work is spent as planTiles would; a tile past the work, or with no good that can work, keeps its paint.
 * `goods`: the goods it may pick (the building's unlocked goods by default; the auto-player passes the ones it wants). `reach`: the
 * tiles the work reaches.
 */
export function autoPaint(s: GameState, b: BuildingState, x: Omit<PlanInput, 'goods'> & { goods?: string[] }): { tiles: (string | null)[]; reach: number } {
  const unlocked = unlockedGoods(s, b), goods = (x.goods ?? unlocked).filter(g => unlocked.includes(g) && !haltsGood(s, b.name, g));
  const targets = b.targets ?? {}, stock: Record<string, number> = { ...s.stock }, ws = pool(x.workers);
  let reach = 0, rest = x.workers.reduce((a, w) => a + w.power, 0); // the running sum as D-0549 kept it (the same floats with no gate)
  const leftFor = (g: string): number => { const able = ws.filter(o => meetsGate(o.w, tileGate(b.name, g))); return able.length === ws.length ? rest : able.reduce((a, o) => a + o.left, 0); };
  const tiles = b.tiles.map(cur => {
    if (rest <= EPS) return cur;
    const ok = goods.filter(g => (targets[g] == null || (stock[g] ?? 0) < targets[g]! - EPS) && (!recipesAt(b.name, g).length || recipesAt(b.name, g).some(rc => rc.every(i => (stock[i] ?? 0) > EPS))) && leftFor(g) > EPS);
    const g = ok.sort((p, q) => (stock[p] ?? 0) - (stock[q] ?? 0))[0];
    if (!g) return cur;
    reach++;
    const pf = tileYield(g, x.eff, x.boost?.[g]), tgt = targets[g], recipe = recipesAt(b.name, g).find(rc => rc.every(i => (stock[i] ?? 0) > EPS)) ?? [];
    const fill = Math.max(0, Math.min(1, leftFor(g), tgt == null ? Infinity : (tgt - (stock[g] ?? 0)) / pf, ...recipe.map(i => (stock[i] ?? 0) / pf)));
    let need = fill;
    for (const o of ws) if (need > 1e-9 && meetsGate(o.w, tileGate(b.name, g))) { const take = Math.min(o.left, need); o.left -= take; need -= take; }
    rest -= fill;
    stock[g] = (stock[g] ?? 0) + fill * pf;
    for (const i of recipe) stock[i] = (stock[i] ?? 0) - fill * pf;
    return g;
  });
  return { tiles, reach };
}
