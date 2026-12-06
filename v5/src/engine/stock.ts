// D-0348: display-only sums of stock units, shared by both top bars.
import { isFavourKey } from './factions/keys';
import { BASIC_NEEDS, BUILDINGS, GOODS, LEDGER, NEED_BUILDING } from './data';
import type { GameState } from './types';

/** The Food group (D-0348): the top bar's Food sum, D-0426's winter halt (calendar.ts) and the hunger ladder's food goods. */
export const FOOD_GOODS: ReadonlySet<string> = new Set(['vegetables', 'grain', 'fruit', 'milk', 'honey', 'meat', 'fish', 'mushrooms', 'eggs', 'meal', 'soup', 'feast', 'roast', 'bread', 'cheese', 'jerky', 'preserved food', 'sweets', 'gruel']) // D-0871: mushrooms, not gathered in winter; D-1136: eggs, soup, jerky, preserved food;
/** D-0451 (Claude's reading): the Medicine need's goods, every good of the ledger's Medicine items: with all of them at zero stock when the squad comes home, the wounded do not heal (roster's homeComing). */
export const MEDICINE_GOODS: readonly string[] = [...new Set(LEDGER.needs.Medicine!.flatMap(r => r.goods))];
/** D-0451: is every Medicine good out of stock? (the shortage: no HP heals this week) */
export const medicineOut = (s: Pick<GameState, 'stock'>): boolean => MEDICINE_GOODS.every(g => !((s.stock[g] ?? 0) > 1e-9));
/** D-0451, D-0452: each basic need's tier-1 ration good (the ledger's tier-1 item: vegetables, water, wood, linen, herbs). */
export const RATION_GOOD: Readonly<Record<string, string>> = Object.fromEntries(
  BASIC_NEEDS.map(n => [n, LEDGER.needs[n]!.find(r => r.tier === 1)!.goods[0]!]),
);
/** Clothing, Medicine and thrall Wellbeing start drawing rations when their respective rooms are built. */
export function rationUnlocked(s: Pick<GameState, 'base'>, need: string): boolean {
  return !['Clothing', 'Medicine', 'Wellbeing'].includes(need) || !!s.base.buildings[NEED_BUILDING[need as keyof typeof NEED_BUILDING]];
}
const groupOf = (good: string): string => FOOD_GOODS.has(good) ? 'Food'
  : good.endsWith(' essence') ? 'Essences' : GOODS[good]?.sources[0]?.building ?? 'Other';
export const PRODUCERS = LEDGER.buildings.filter(b => ['Gatherers', 'Workshops'].includes(b.category)).map(b => b.name);
const ORDER = ['Food', ...LEDGER.buildings.filter(b => ['Gatherers', 'Workshops'].includes(b.category)).map(b => b.name), 'Essences', 'Other'];

/** Where a good is made, from the ledger: its production buildings and the buildings with its yield upgrade, else quest drops and the Market (both UIs' Stock lists). */
export const madeAt = (g: string): string =>
  LEDGER.buildings.filter(b => (['Gatherers', 'Workshops'].includes(b.category) && b.base.goods.includes(g)) || b.upgrades.some(u => u.kind === 'yield' && u.good === g)).map(b => b.name).join(', ') || 'drops, Market';
/** The built buildings that draw on a good, from the ledger (their recipes, toggles and need items), after the
 *  basic need whose ration it is; '' when nothing uses it (both UIs' Stock lists, beside madeAt). */
export function usedAt(s: Pick<GameState, 'base'>, g: string): string {
  const uses = (b: string): boolean =>
    Object.values(GOODS).some(x => x.sources.some(src => src.building === b && src.recipes.some(r => r.includes(g))))
    || !!BUILDINGS[b]?.upgrades.some(u => u.kind === 'toggle' && u.consumes.includes(g))
    || Object.entries(NEED_BUILDING).some(([n, nb]) => nb === b && (LEDGER.needs[n] ?? LEDGER.dreads[n] ?? []).some(i => i.goods.includes(g)));
  const rations = Object.entries(RATION_GOOD).filter(([need, x]) => x === g && rationUnlocked(s, need)).map(([n]) => `${n} ration`);
  return [...rations, ...Object.keys(s.base.buildings).filter(uses)].join(', ');
}
/** The display group a good sums into (the top bar's groups). */
export const stockGroupOf = (good: string): string => groupOf(good);
export interface StockGroup { name: string; total: number; goods: { name: string; amount: number }[] }
export function stockSummary(s: Pick<GameState, 'stock' | 'base'>): StockGroup[] {
  const groups = new Map<string, StockGroup>();
  for (const name of new Set([...Object.keys(GOODS), ...Object.keys(s.stock)])) {
    if (isFavourKey(name)) continue; // D-1122 (D-1103 point 356): favour is shown as each faction's favour, never as a goods line
    const group = groupOf(name);
    if (!groups.has(group)) groups.set(group, { name: group, total: 0, goods: [] });
    const row = groups.get(group)!, amount = s.stock[name] ?? 0;
    row.total += amount;
    row.goods.push({ name, amount });
  }
  return [...new Set([...ORDER, ...groups.keys()])].flatMap(name => {
    const row = groups.get(name);
    return row && (name === 'Food' || !!s.base.buildings[name] || row.total > 0) ? [row] : [];
  });
}
