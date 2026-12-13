// engine/loot/table: the loot table as data (P.loot.rows, design/loot.md "The loot table"), parsed once, and the pure reads the rest of
// the engine and the paper tools share: the thirteen rarity tiers, the rarity odds (the cap, then increased rarity on the six words with
// pool-adjacent averaging, D-1098 points 3 to 15), a thing's value (D-1097: an item by its level; a unit ticket by its star). No state,
// no rng: engine/loot/index.ts draws from these.

import { P } from '../params';
import type { Item, ItemForm, ItemKind } from '../types';
import { INJURY_STARS, injuryFee } from '../roster/injury';

/** D-0974, D-0975: the thirteen rarity tiers, Common (0) to Mythic++ (12); a whole word sits at an even place, its "+" tier after it. */
export const RARITY = ['Common', 'Common+', 'Uncommon', 'Uncommon+', 'Rare', 'Rare+', 'Epic', 'Epic+', 'Legendary', 'Legendary+', 'Mythic', 'Mythic+', 'Mythic++'] as const;
/** D-0974 (the artifact's colours, approved): one colour a tier; Mythic++ is the inverse of Common (D-0975: a solid ink chip). The GUI's tokens are these names. */
export const RARITY_COLOR = ['grey', 'sage', 'green', 'teal', 'blue', 'indigo', 'purple', 'orchid', 'orange', 'red-orange', 'crimson', 'ruby', 'inverse'] as const;
/** The six words (D-1098 point 4): each word's tiers, Common [0, 1] .. Mythic [10, 11, 12]. */
export const WORDS: number[][] = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11, 12]];
export const wordOf = (tier: number): number => Math.min(5, Math.floor(tier / 2));
/** D-1099 point 3 (Claude's mapping): the reveal's star count by the best thing's rarity word: Common 1 .. Legendary 5, Mythic 6 (the top). */
export const revealStars = (tier: number): number => wordOf(tier) + 1;
/** D-1100: the share of a reward's budget paid in gold by its difficulty (a request reads easy's); the rest goes to the loot engine. */
export const goldShare = (d: string): number => P.loot.questGold[d] ?? P.loot.questGold.easy ?? 0.5;
/** The tier of a level (P.quest.tierStart: T1 at Lv 1, T2 at 7, T3 at 12, T4 at 17): a quest's build materials, a pull's goods tiers (D-1100 point 21). */
export const levelTier = (level: number): number => P.quest.tierStart.filter(l => level >= l).length || 1;

// ------------------------------------------------------------ the rarity odds (D-1098 points 3, 4, 13 to 15)

/**
 * The odds of each tier (summing to 1) under a cap and an increased rarity: the base odds (P.loot.base) above `cap` removed and the rest
 * renormalized (cap first); then on the six words every word above Common x (1 + ir), Common takes what is left, and any word that falls
 * below the next is averaged with it, on up (pool-adjacent averaging: the odds never rise with rarity; at infinite IR every word to the
 * cap is even). A word's "+" tiers keep their base split inside it (Claude's).
 */
export function tierOdds(cap: number, ir: number): number[] {
  const base = P.loot.base, top = Math.max(0, Math.min(RARITY.length - 1, cap));
  const words = WORDS.map(ts => ts.filter(t => t <= top)).filter(ts => ts.length);
  const raw = words.map(ts => ts.reduce((a, t) => a + (base[t] ?? 0), 0)), total = raw.reduce((a, x) => a + x, 0) || 1;
  const w = raw.map((x, i) => (i === 0 ? 0 : (x / total) * (1 + ir)));
  w[0] = 1 - w.slice(1).reduce((a, x) => a + x, 0);
  // pool-adjacent averaging toward a non-increasing sequence (each pool's members share its mean)
  const pools: { sum: number; n: number }[] = [];
  for (const x of w) {
    pools.push({ sum: x, n: 1 });
    while (pools.length > 1 && pools.at(-2)!.sum / pools.at(-2)!.n < pools.at(-1)!.sum / pools.at(-1)!.n) { const b = pools.pop()!; pools.at(-1)!.sum += b.sum; pools.at(-1)!.n += b.n; }
  }
  const wordP = pools.flatMap(p => Array<number>(p.n).fill(p.sum / p.n));
  const out = RARITY.map(() => 0);
  words.forEach((ts, i) => { const s = ts.reduce((a, t) => a + (base[t] ?? 0), 0) || 1; for (const t of ts) out[t] = (wordP[i]! * (base[t] ?? 0)) / s; });
  return out;
}
/** The odds by word (the loot page's lines and the tests): Common .. Mythic. */
export const wordOdds = (cap: number, ir: number): number[] => { const t = tierOdds(cap, ir); return WORDS.map(ts => ts.reduce((a, x) => a + t[x]!, 0)); };
/** D-1100: a word table (in %, Common .. Mythic) as tier odds: each word's odds split over its tiers as the base odds split it (Claude's). */
export function oddsOfWords(words: readonly number[]): number[] {
  const base = P.loot.base, total = words.reduce((a, x) => a + x, 0) || 1, out = RARITY.map(() => 0);
  WORDS.forEach((ts, i) => { const s = ts.reduce((a, t) => a + (base[t] ?? 0), 0) || 1; for (const t of ts) out[t] = ((words[i] ?? 0) / total) * ((base[t] ?? 0) / s); });
  return out;
}
/** D-1100: a source's rarity odds by its difficulty (P.loot.odds; requests the same, a Supply easy's). */
export const difficultyOdds = (d: string): number[] => oddsOfWords(P.loot.odds[d] ?? P.loot.odds.easy!);
/** D-1100 point 28: a draw's chance of the Gold tier by its source's difficulty (P.loot.goldChance; a Supply easy's). */
export const goldChance = (d: string): number => P.loot.goldChance[d] ?? P.loot.goldChance.easy ?? 0;
/** D-1098 point 21, D-1099 point 2: a lootbox's contents' increased rarity by its star: (1 + IR) = (1 + boxTopIr)^((star - 1) / 4), x1 at 1★ to x51 at 5★. */
export const boxIr = (star: number): number => Math.pow(1 + P.loot.boxTopIr, (Math.max(1, star) - 1) / 4) - 1;

// ------------------------------------------------------------ the table's rows, parsed

/** One option of a row's cell: what it gives (design/loot.md "The loot table"). */
export type LootOption =
  | { thing: 'gold' }
  | { thing: 'goods'; goodsTier: number }
  | { thing: 'recruit' | 'captive' | 'relic' | 'box'; star: number }
  | { thing: 'favour' } // D-1124 (D-1103 point 399): a faction deal's Favour row: the budget left converted to the faction's favour (LootOpts.favour)
  | { thing: 'item'; item: Item; budgetStar: boolean }; // budgetStar: a Skill XP item or a healing potion, its star the highest that fits (D-1097 point 28, D-1103 point 413)
export interface LootRow { row: string; price: number; weight: number; unlock: 'always' | 'goods' | 'prison' | 'reliquary'; cells: Record<number, LootOption[]>; skills?: readonly string[] } // skills: D-1122, a faction's own raise and Skill XP rows name one of its skills

function parseOption(x: string): LootOption {
  const [a, b, c, d] = x.split(':');
  if (a === 'gold') return { thing: 'gold' };
  if (a === 'goods') return { thing: 'goods', goodsTier: Number(b) };
  if (a === 'recruit' || a === 'captive' || a === 'relic' || a === 'box') return { thing: a, star: Number(b) };
  // 'item:kind[:form][:star]': a part that is a number is the star
  const kind = b as ItemKind, rest = [c, d].filter((v): v is string => v != null), star = rest.find(v => /^\d/.test(v)), form = rest.find(v => !/^\d/.test(v)) as ItemForm | undefined;
  const item: Item = { kind, ...(form ? { form } : {}), ...(star ? { star: Number(star) } : {}) };
  return { thing: 'item', item, budgetStar: (kind === 'skillXp' || kind === 'heal') && !star }; // D-1103 point 413: a healing potion too
}
/** An 'item:kind[:form][:star]' entry as its item (the loot table's spelling; P.prestige.ladder.rewards), or null for any other. */
export const parseItem = (x: string): Item | null => { const o = parseOption(x); return o.thing === 'item' ? o.item : null; };
type RawRow = { row: string; cells: Record<number, string[]> };
const parsedRows = new Map<readonly RawRow[], Record<number, LootOption[]>[]>();
const cellsOf = (rows: readonly RawRow[]): Record<number, LootOption[]>[] => {
  let c = parsedRows.get(rows);
  if (!c) { c = rows.map(r => Object.fromEntries(Object.entries(r.cells).map(([t, xs]) => [Number(t), xs.map(parseOption)]))); parsedRows.set(rows, c); }
  return c;
};
/** D-1237: the orb rows, weighted as the relic row. */
const ORB_ROWS = ['reroll', 'exalt'];
/** The loot table (P.loot.rows) with its cells parsed; price, weight and unlock read live from the params. */
export function lootTable(): LootRow[] {
  const rows = P.loot.rows, cells = cellsOf(rows);
  return rows.map((r, i) => ({ row: r.row, price: r.price, weight: P.loot.ticketWeights[ORB_ROWS.includes(r.row) ? 'relic' : r.row] ?? r.weight, unlock: r.unlock, cells: cells[i]! })); // the ticket rows' fitted weights (D-1098 point 37); D-1237: the orb rows weigh the relic row's
}
/** D-1122 (D-1103 points 397, 399): the rows only a faction deals (P.factions.lootRows: its specific raise and Skill XP), parsed; no skills named yet. */
export function factionOnlyRows(): LootRow[] {
  const rows = P.factions.lootRows, cells = cellsOf(rows);
  return rows.map((r, i) => ({ row: r.row, price: r.price, weight: r.weight, unlock: r.unlock, cells: cells[i]! }));
}

// ------------------------------------------------------------ values (D-1097, D-1094 point 32)

/** D-1097 point 8: the easy quest's whole reward at a level (P.loot.easyReward, Lv 1 to 21; clamped to the table). */
export const easyReward = (level: number): number => { const t = P.loot.easyReward; return t[Math.max(1, Math.min(t.length, Math.round(level))) - 1] ?? 0; };
const familyKey = (it: Pick<Item, 'kind' | 'form'>): string => (it.form ? `${it.kind}:${it.form}` : it.kind);
/**
 * An item's level (D-1097, currency.md "Values"): its row of P.loot.itemLevel at its star; a half star the rounded mean of its
 * neighbours' (D-1098 point 25, Claude's); an item with one fixed star (no star on it) that star's level; a star past the row its nearest.
 */
export function itemLevel(it: Item): number {
  const row = P.loot.itemLevel[familyKey(it)];
  if (!row) return 1;
  const ks = Object.keys(row).map(Number).sort((a, b) => a - b), st = it.star ?? ks[0]!;
  if (row[st] != null) return row[st]!;
  const at = (x: number): number => row[Math.max(ks[0]!, Math.min(ks.at(-1)!, x))] ?? row[ks.reduce((b, k) => (Math.abs(k - x) < Math.abs(b - x) ? k : b), ks[0]!)]!;
  return Math.round((at(Math.floor(st)) + at(Math.ceil(st))) / 2);
}
/** The stars an item family comes in (whole and half, D-1098 point 25), lowest first. */
export function itemStars(kind: ItemKind, form?: ItemForm): number[] {
  if (kind === 'heal') return [...INJURY_STARS]; // D-1112: a potion of each injury star
  const row = P.loot.itemLevel[familyKey({ kind, form })];
  if (!row) return [1];
  const ks = Object.keys(row).map(Number), lo = Math.min(...ks), hi = Math.max(...ks), out: number[] = [];
  for (let x = lo; x <= hi + 1e-9; x += 0.5) out.push(x);
  return out;
}
/** D-1097 points 8, 15: an item's gold value: the easy quest's whole reward at its level (D-1112: a healing potion's, its star's injury fee); a Skill XP item's x its form's P.loot.skillXpScale
 *  (D-1100 point 29: a form's 4★ is a nightmare quest's mean loot part at Lv 19; derived on paper); D-1100 point 25: a 1★ Random or
 *  Specific Skill XP item's x P.loot.skillXpOneStar (half). D-1103 point 1522 (the designer: "pls drastically reduce the gold values of reroll
 *  orbs. like captive tickets, they are a RARITY item not a high value item"): an orb (reroll or exalt) is valued as a unit ticket of its star. */
export const itemValue = (it: Item): number => (it.kind === 'heal' ? injuryFee(it.star ?? 1) : it.kind === 'reroll' || it.kind === 'exalt' ? unitTicketValue(it.star ?? 1) : it.kind === 'skillXp' ? Math.round(easyReward(itemLevel(it)) * (P.loot.skillXpScale[it.form ?? ''] ?? 5) * (oneStarHalf(it) ? P.loot.skillXpOneStar : 1)) : easyReward(itemLevel(it))); // whole gold (and XP)
const oneStarHalf = (it: Item): boolean => (it.form === 'random' || it.form === 'specific') && (it.star ?? 1) === 1;
/** D-1094 point 32: a recruit or captive ticket's value by its star: base + perStar x (star - 1), rounded. */
export const unitTicketValue = (star: number): number => Math.round(P.loot.ticketValue.base + P.loot.ticketValue.perStar * (star - 1));

/** An item's rarity tier: the lowest tier whose cell lists it (a Skill XP item by its form, D-1097 point 33). Not in the table: 0. */
export function itemTierOf(it: Item): number {
  const all = [...lootTable(), ...factionOnlyRows()]; // D-1122: a faction's specific raise and Skill XP keep their rarity
  for (const r of all) for (const [t, xs] of Object.entries(r.cells)) {
    if (xs.some(o => o.thing === 'item' && o.item.kind === it.kind && (o.item.form ?? '') === (it.form ?? '') && (o.budgetStar || o.item.star == null || o.item.star === it.star))) return Number(t);
  }
  // D-1103 point 3: a star the table does not deal (the ladder's 2★ generic raise): its family's nearest dealt star's tier, a tier a half star
  if (it.star != null) {
    let best: [number, number] | null = null;
    for (const r of all) for (const [t, xs] of Object.entries(r.cells)) for (const o of xs) {
      if (o.thing !== 'item' || o.item.kind !== it.kind || (o.item.form ?? '') !== (it.form ?? '') || o.item.star == null) continue;
      if (!best || Math.abs(o.item.star - it.star) < Math.abs(best[0] - it.star)) best = [o.item.star, Number(t)];
    }
    if (best) return Math.max(0, Math.min(RARITY.length - 1, best[1] + Math.round((it.star - best[0]) * 2)));
  }
  return 0;
}
/** Every item option of the table by tier (the ladder's and the Warehouse gift's draws pick among them). */
export function itemEntries(): Item[][] {
  const out: Item[][] = RARITY.map(() => []);
  for (const r of lootTable()) for (const [t, xs] of Object.entries(r.cells)) for (const o of xs) if (o.thing === 'item') out[Number(t)]!.push(o.item);
  return out;
}
