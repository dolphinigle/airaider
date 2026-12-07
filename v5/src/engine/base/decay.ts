// D-0790 (the designer: "add song of syx style of resource "decay", including gold (inflation decay), with perishable decaying more.
// decay is percentage happens at each week"): each week, as the week resolves (loop.md step 7e, after the making, use, wages and the
// quest's pay), every good in stock loses its rate × the stock and the gold held loses floor(rate × gold). A debt does not decay.
// D-0968: the Warehouse's effectiveness E divides every rate (rate x 1 / E): E = 1 + P.inventory.tierStep a tier step + perLevel a
// level of its repeatable tier-4 research, Guild Vaults (DECAY_NODE, P.base.decaySlow; moved here from the Market). No Warehouse: E = 1.

import { P } from '../params';
import { GOODS } from '../data';
import type { FlowLine, GameState } from '../types';
import { activeNodes, activeTier } from './rules';
import { DECAY_NODE } from './tree';
import { isFavourKey } from '../factions/keys';

/** The decay research's active levels (its Prestige entries dimmed take theirs off). */
export function decayLevels(s: GameState): number {
  const b = s.base.buildings[P.base.decaySlow.building];
  return b ? Math.min(P.base.decaySlow.levels, activeNodes(s, b)[DECAY_NODE] ?? 0) : 0;
}
/** D-0968: the Warehouse's effectiveness E: 1 + tierStep a tier step (a dark step counts as not reached) + perLevel a Guild Vaults level; 1 without one. */
export function warehouseE(s: GameState): number {
  const b = s.base.buildings[P.inventory.building];
  return b ? 1 + P.inventory.tierStep * (activeTier(activeNodes(s, b)) - 1) + P.base.decaySlow.perLevel * decayLevels(s) : 1; // D-1179: no relic slot (was D-1069's)
}
/** D-0968 point 3: the factor on every rate: 1 / E. */
export const decayFactor = (s: GameState): number => 1 / warehouseE(s);
/** A good's weekly decay rate now (perishable goods decay faster). */
export const decayRate = (s: GameState, good: string): number => (GOODS[good]?.perishable ? P.base.decay.perishable : P.base.decay.goods) * decayFactor(s);
/** What a stock of `qty` loses this week: whole units, rounded down (D-1103 point 1171, the designer: "decay should be rounded down (so at low amount no decay)"). */
export const goodDecay = (s: GameState, good: string, qty: number): number => Math.floor(Math.max(0, qty) * decayRate(s, good) + 1e-9);
/** What the gold held loses this week: floor(rate × gold), 0 for a small purse or a debt. */
export const goldDecay = (s: GameState, gold = s.gold): number => (gold > 0 ? Math.floor(gold * P.base.decay.gold * decayFactor(s) + 1e-9) : 0);

const pctOf = (x: number): string => `${Math.round(x * 1000) / 10}%`;

/** D-0790: the report's one line of what decayed: "decayed: 2.1 vegetables, 0.4 wood · inflation −12 gold", or null. */
export function decayText(d: { goods: Record<string, number>; gold: number } | undefined): string | null {
  if (!d) return null;
  const gs = Object.entries(d.goods).filter(([, n]) => n >= 0.05).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${Math.round(n * 10) / 10} ${g}`);
  return gs.length || d.gold ? `decayed: ${gs.join(', ') || 'no goods'}${d.gold ? ` · inflation −${d.gold} gold` : ''}` : null;
}

/** The week's decay, applied to the state: each good's loss and the gold's, for the report. */
export function decayWeek(s: GameState): { goods: Record<string, number>; gold: number } {
  const goods: Record<string, number> = {};
  for (const [g, n] of Object.entries(s.stock)) {
    if (isFavourKey(g)) continue; // D-1122 (D-1103 point 377): favour decays by its ladder step's fixed amount (factions/factionWeek), never a share
    const loss = goodDecay(s, g, n);
    if (loss > 1e-9) {
      s.stock[g] = n - loss; goods[g] = loss;
      // the goods breakdown's line (D-0740): "−0.4 Decay (3% a week, perishable)"; base.flows stays the week's making and use
      (s.base.flowLines ??= []).push({ good: g, amount: -loss, who: 'Decay', how: `${pctOf(decayRate(s, g))} a week${GOODS[g]?.perishable ? ', perishable' : ''}` } satisfies FlowLine);
    }
  }
  const gold = goldDecay(s);
  s.gold -= gold;
  return { goods, gold };
}
