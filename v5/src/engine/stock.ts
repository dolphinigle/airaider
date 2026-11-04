// D-0348: display-only sums of stock units, shared by both top bars.
import { GOODS, LEDGER } from './data';
import type { GameState } from './types';

const FOOD = new Set(['vegetables', 'grain', 'fruit', 'milk', 'honey', 'meat', 'fish', 'meal', 'feast', 'bread', 'cheese', 'sweets', 'gruel']);
const groupOf = (good: string): string => FOOD.has(good) ? 'Food'
  : good.endsWith(' essence') ? 'Essences' : GOODS[good]?.sources[0]?.building ?? 'Other';
const ORDER = ['Food', ...LEDGER.buildings.filter(b => ['Gatherers', 'Workshops'].includes(b.category)).map(b => b.name), 'Essences', 'Other'];

export interface StockGroup { name: string; total: number; goods: { name: string; amount: number }[] }
export function stockSummary(s: Pick<GameState, 'stock' | 'base'>): StockGroup[] {
  const groups = new Map<string, StockGroup>();
  for (const name of new Set([...Object.keys(GOODS), ...Object.keys(s.stock)])) {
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
