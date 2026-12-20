// engine/base/outline.ts: the Research outline both UIs draw (D-0462, E-0122; rules D-0453, D-0455; payback D-0461). Read only: no
// state, no command, no rule of its own. It sorts what the base's read helpers already say (researchOpen, buildCost, nodeState,
// boostView) into the outline's groups, buildings and tier columns, and counts what can be bought now, so the GUI and the text
// UI print the same rows and the same numbers.

import { BUILDINGS, JOBS, RESEARCH, RESEARCH_NODES } from '../data';
import type { BuildingState, GameState, PrestigeEntry } from '../types';
import { activeNodes, activeTier, prestigeCovers, prestigeFree, shortOf } from './rules';
import { boostView, libraryOpen, nodeState, researchOpen, type BoostView } from './actions';
import { buildCost, nodeCost, treeOf, type Cost, type NodeDef } from './tree';

/** D-0462 item 2: the ledger's six categories in the outline's order (the research tree's: Morale, Captives, Production, Prestige, Quest). */
export const RESEARCH_GROUPS = ['Morale', 'Captives', 'Gatherers', 'Workshops', 'Prestige', 'Quest and other'] as const;
/** The group's name as both UIs print it: "Prestige buildings", so the group is never read as the currency (D-0462 item 2). */
export const groupLabel = (g: string): string => (g === 'Prestige' ? 'Prestige buildings' : g);
/** Every building in research order (the rs<n> numbering). */
export const RESEARCH_ORDER: string[] = RESEARCH.sections.flatMap(sec => sec.nodes.map(n => n.id));

export interface OutlineRow {
  name: string;
  group: string;
  depth: number;                 // its indent inside the group: under its research parent when that parent is in the same group
  parent: string | null;         // that same-group parent
  children: string[];            // the same-group buildings it unlocks (its "Unlocks")
  state: 'built' | 'researched' | 'open' | 'locked';
  entry: PrestigeEntry | null;   // its research entry (null: a starting building)
  b: BuildingState | null;
  tier: number;                  // built: its tier; else 0
  runTier: number;               // built: the tier it runs at (a dark tier step runs lower)
  canBuy: number;                // built: its tree nodes buyable now; researched: 1 if Build is offered; open: 1 if Research is
  boosts: BoostView[];           // its output boosts open now (built gatherers and workshops)
  affordable: number;            // ... that can be bought now
  best: number | null;           // the best payback in weeks among them (null: none made last week)
  cost: number;                  // research ◆ (not yet researched)
  build: Cost;                   // its Build cost
  why: string | null;            // why its Research or Build can't be bought now (null: it can, or it is built)
  lockedBy: string | null;       // locked: the parent building to research first
}
export interface OutlineGroup {
  name: string; label: string;
  built: number; total: number;
  canBuy: number;                // tree nodes and research or build buys offered now; boosts apart, so it reaches 0 while gold remains
  boosts: number; affordable: number;
  rows: OutlineRow[];            // the research tree inside the group: each building after its parent, children deeper
}

/** D-0462 items 2 and 5: the payback order (null, nothing made last week, last). */
export const byPayback = (a: BoostView, z: BoostView): number => (a.payback ?? Infinity) - (z.payback ?? Infinity);

/** The outline: the six groups, each building's state, what it can buy now and its boosts (D-0462 item 2). */
export function researchOutline(s: GameState): OutlineGroup[] {
  const open = new Map(researchOpen(s).map(r => [r.id, r])), lib = libraryOpen(s), free = prestigeFree(s), bv = boostView(s);
  return RESEARCH_GROUPS.map(group => {
    const names = RESEARCH_ORDER.filter(n => BUILDINGS[n]?.category === group);
    const parentOf = (n: string): string | null => RESEARCH_NODES[n]?.parents.find(p => names.includes(p)) ?? null;
    const rows: OutlineRow[] = [];
    const walk = (name: string, depth: number): void => {
      const b = s.base.buildings[name] ?? null, r = open.get(name), entry = s.base.prestige.entries.find(e => e.kind === 'research' && e.building === name) ?? null;
      const boosts = bv.filter(v => v.building === name).sort(byPayback), build = buildCost(name), children = names.filter(n => parentOf(n) === name);
      const row: OutlineRow = {
        name, group, depth, parent: parentOf(name), children, state: b ? 'built' : s.base.research.includes(name) ? 'researched' : r?.ready ? 'open' : 'locked',
        entry, b, tier: b?.tier ?? 0, runTier: b ? activeTier(activeNodes(s, b)) : 0, canBuy: 0, boosts, affordable: boosts.filter(v => !v.blocked).length,
        best: boosts.find(v => v.payback != null)?.payback ?? null, cost: r?.cost ?? entry?.cost ?? 0, build, why: null,
        lockedBy: r && !r.ready ? RESEARCH_NODES[name]!.parents.find(p => !s.base.research.includes(p)) ?? null : null,
      };
      if (b) { const act = activeNodes(s, b); row.canBuy = treeOf(name).filter(n => !nodeState(s, b, n, act).blocked).length; }
      else if (row.state === 'researched') {
        // the same test as the engine's Build choice (actions.ts buildChoices)
        const sh = shortOf(s, build);
        row.why = entry?.disabled ? 'its research is disabled (Enable it under Prestige in use)' : sh.length ? `short of ${sh.join(', ')}` : null;
        row.canBuy = row.why ? 0 : 1;
      } else if (row.state === 'open') {
        // the same test as the engine's Research choice (actions.ts researchChoices)
        row.why = !lib ? 'build the Library first' : !prestigeCovers(row.cost, free) ? `needs ◆${row.cost} free (${free} free)` : null;
        row.canBuy = row.why ? 0 : 1;
      }
      rows.push(row);
      for (const c of children) walk(c, depth + 1);
    };
    for (const n of names) if (!parentOf(n)) walk(n, 0);
    const boosts = rows.flatMap(x => x.boosts);
    return {
      name: group, label: groupLabel(group), built: rows.filter(x => x.b).length, total: rows.length,
      canBuy: rows.reduce((a, x) => a + x.canBuy, 0), boosts: boosts.length, affordable: boosts.filter(v => !v.blocked).length, rows,
    };
  });
}

/** One node of a building's tree on Research (D-0462 item 4). */
export interface NodeView {
  node: NodeDef;
  index: number;                 // its 1-based place in treeOf (the ru<b>n<index> id)
  copies: number;
  on: number;                    // copies running now (a dark copy is off)
  cost: Cost;                    // the next copy's (a maxed node: its last copy's)
  state: 'bought' | 'buy' | 'short' | 'locked';
  why: string | null;            // short: what is short; locked: why
  noPrestige: boolean;           // D-0455: the slot of an unlimited Job costs no ◆
}
/** One tier column: the nodes a tier step opens ("Opened by Build", "Opened by Tier 2" …). */
export interface TierView {
  tier: number;                  // 1: opened by Build; 2–4: opened by that tier step
  label: string;
  opened: boolean;               // its tier step is bought (Build always)
  nodes: NodeView[];
  toBuy: boolean;                // a node in it is not bought and only goods, gold or ◆ stop it (buy or short)
}

/** A built building's tree by tier (D-0462 item 3): each node in the column of the step that opens it (a tier step in the column before its own). */
export function treeView(s: GameState, b: BuildingState): TierView[] {
  const act = activeNodes(s, b), tree = treeOf(b.name);
  const nodes: NodeView[] = tree.map((n, i) => {
    const st = nodeState(s, b, n, act), maxed = st.blocked === 'maxed';
    const state: NodeView['state'] = maxed ? 'bought' : !st.blocked ? 'buy' : /^short of /.test(st.blocked) ? 'short' : 'locked';
    return {
      node: n, index: i + 1, copies: st.copies, on: act[n.id] ?? 0, cost: maxed ? nodeCost(b.name, n, Math.max(0, st.copies - 1)) : st.cost,
      state, why: maxed ? null : st.blocked, noPrestige: n.kind === 'slot' && JOBS[b.name]?.[n.job ?? 0]?.max == null, // an unlimited Job's places hold none, capped at the worker cap or not (point 1834)
    };
  });
  return [1, 2, 3, 4].map(t => {
    const opener = t === 1 ? 'b' : `t${t}`, list = nodes.filter(v => v.node.parent === opener);
    return { tier: t, label: t === 1 ? 'Opened by Build' : `Opened by Tier ${t}`, opened: t === 1 || (b.nodes[opener] ?? 0) > 0, nodes: list, toBuy: list.some(v => v.state === 'buy' || v.state === 'short') };
  }).filter(t => t.nodes.length);
}

/** "1 more node" / "3 more nodes": a folded tier's stub (D-0462 item 3). */
export const foldText = (t: TierView): string => `${t.label}: ${t.nodes.length} more node${t.nodes.length === 1 ? '' : 's'}`;

/** D-0462 item 5: the Gold sinks list, sorted (Payback, the default, with none made last week last; Next cost; Building, in the outline's order) and filtered. */
export type SinkSort = 'payback' | 'cost' | 'building';
const OUTLINE_ORDER: string[] = RESEARCH_GROUPS.flatMap(g => RESEARCH_ORDER.filter(n => BUILDINGS[n]?.category === g));
export function sinkList(s: GameState, sort: SinkSort = 'payback', affordable = false): BoostView[] {
  const at = (v: BoostView): number => OUTLINE_ORDER.indexOf(v.building);
  return boostView(s).filter(v => !affordable || !v.blocked).sort(
    sort === 'cost' ? (a, z) => a.cost.gold - z.cost.gold || byPayback(a, z)
      : sort === 'building' ? (a, z) => at(a) - at(z) || byPayback(a, z)
        : (a, z) => byPayback(a, z) || a.cost.gold - z.cost.gold);
}
/** A boost's payback in words (D-0462 items 3 and 5): the weeks, "not made last week", or no gain where its target or inputs stopped it. */
export const sinkPayback = (v: BoostView): string =>
  v.payback != null ? `pays back in ${v.payback} wk${v.capped ? ' (capped by its target or inputs)' : ''}` : v.made > 0 ? 'no gain: its target or inputs stopped it last week' : 'not made last week';
