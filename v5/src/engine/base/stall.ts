// engine/base/stall: the Market's stall (D-1138, FT-049; the designer, D-1103 point 585: "no longer has purchasing limit, can buy as many
// as you want and no goods restriction"). The stall sells goods only, in any amount, at a good's stall price: its value x its tier's
// P.quest.goodsMarkup (D-1025), food x P.calendar.winterFoodMult in a halt week (D-0426). D-1103 point 1294 (the designer: "market has no
// upgrades except for direct tier upgrades", "each tier unlocks new tier of goods, but they are not buyable at first (except for the
// intiital basic needs, e..g, water/wood/vegetables)", "each material / goods is unlocked the week after the first time you produce those
// mats", only what the company's own buildings make): a goods tier opens with the Market's own tier (built: T1; its tier steps: T2-T4), and
// a good of an open tier sells from the week after the company first made it, the opening's basics (STALL_BASICS) from the start. Goods
// stay grouped by family (base/tree.ts STALL_FAMILIES) for the screens. Nothing here draws from s.rng: the stall is read from the state.
// Choice ids (the market screen): w<n> buys one unit of the n-th open good; any amount is the `buyGoods` command (outside the choices,
// as a make-until target: the web's amount box, the text UI's `buy <good> <n>`).

import type { GameEvent, GameState, WorkLine } from '../types';
import { P } from '../params';
import { GOODS } from '../data';
import { marketMult } from '../calendar';
import { marketClosed } from '../events/read';
import { tally } from '../util';
import { materialUnits, prestigeCovers, prestigeFree } from './rules';
import { MARKET, STALL_FAMILIES, familyGoods, goodFamily, goodValue, stallGold, type Cost } from './tree';

/** Point 1294: the goods on the stall from the start (P.quest.stallBasics: water and vegetables, whose lack makes mercs leave, and wood; hides and stone, point 1357, for the early upgrades;
 *  "linen and herbs should not appear from start"; a scenario may set its own). */
export const STALL_BASICS: readonly string[] = P.quest.stallBasics;
/** A goods tier is open: the Market stands at that tier or higher. */
export const tierOpen = (s: GameState, tier: number): boolean => (s.base.buildings[MARKET]?.tier ?? 0) >= tier;
/** A good is ready for the stall: a basic, or first made by the company's buildings in a week before this one. */
export const stallReady = (s: GameState, good: string): boolean => STALL_BASICS.includes(good) || (s.base.firstMade?.[good] ?? Infinity) < s.week;

/** One family's goods of one tier on the stall: `open` its tier (the Market's), `goods` those on sale now, `later` those not made yet. */
export interface StallFamilyView { family: string; icon: string; tier: number; goods: string[]; later: string[]; open: boolean; label: string | null } // label: what opens a shut tier

/** A family tier is open: the Market stands at that tier (point 1294: every family alike). */
export const familyOpen = (s: GameState, _family: string, tier: number): boolean => tierOpen(s, tier);
/** Every family tier that has goods, in family then tier order, for both UIs' stall lists. */
export function stallFamilies(s: GameState): StallFamilyView[] {
  const out: StallFamilyView[] = [];
  for (const f of STALL_FAMILIES) for (let t = 1; t <= 4; t++) {
    const all = familyGoods(f.name, t);
    if (!all.length) continue;
    out.push({ family: f.name, icon: f.icon, tier: t, goods: all.filter(g => stallReady(s, g)), later: all.filter(g => !stallReady(s, g)), open: tierOpen(s, t), label: tierOpen(s, t) ? null : t === 1 ? 'build the Market' : `the Market's tier ${t}` });
  }
  return out;
}
/** The stall sells now: the Market stands and no Market Closed condition holds. */
export const stallSelling = (s: GameState): boolean => !!s.base.buildings[MARKET] && !marketClosed(s);
/** The goods the stall sells now, in family then tier order (none while it is not selling). */
export const stallGoods = (s: GameState): string[] => (stallSelling(s) ? stallFamilies(s).filter(f => f.open).flatMap(f => f.goods) : []);
/** A good is on the stall now. */
export const onStall = (s: GameState, good: string): boolean => {
  const t = GOODS[good]?.tier;
  return !!goodFamily(good) && !!t && stallSelling(s) && tierOpen(s, t) && stallReady(s, good);
};
/** One unit's stall price now, in gold (fractional): the tier's markup, the winter's x2 on food in a halt week. */
export const stallUnit = (s: GameState, good: string): number => stallGold(good) * marketMult(s, good);
/** What `qty` units cost now, rounded to whole gold. */
export const stallCost = (s: GameState, good: string, qty: number): number => Math.round(qty * stallUnit(s, good));
/** Why `qty` units of a good cannot be bought now (null: they can). Loop.md checklist 16: gold >= 0 and >= the price. */
export function buyWhy(s: GameState, good: string, qty: number): string | null {
  if (!s.base.buildings[MARKET]) return 'no Market built';
  if (marketClosed(s)) return 'the Market is closed this week';
  if (!onStall(s, good)) return !goodFamily(good) ? `the stall never sells ${good}` : !tierOpen(s, GOODS[good]?.tier ?? 1) ? `${good} is a tier ${GOODS[good]?.tier} good: the Market's tier ${GOODS[good]?.tier} opens it` : `${good} sells from the week after the company first makes it`;
  if (!Number.isInteger(qty) || qty < 1) return 'buy a whole number of units, 1 or more';
  if (s.gold < 0) return 'in debt';
  if (s.gold < stallCost(s, good, qty)) return 'not enough gold';
  return null;
}
/** Buy `qty` units of a good at the stall. False (and nothing changes) when it cannot. */
export function buyGoods(s: GameState, good: string, qty: number, ev: GameEvent[]): boolean {
  if (buyWhy(s, good, qty)) return false;
  const price = stallCost(s, good, qty);
  s.gold -= price;
  s.stock[good] = (s.stock[good] ?? 0) + qty;
  tally(s, 'buy');
  ev.push({ t: 'market', text: `Bought ${qty} ${good} for ${price} gold (gold ${s.gold}).` });
  return true;
}

/** D-1157: one good a stall top-up buys: the units the purchase lacks and their price. */
export interface TopUpGood { good: string; units: number; gold: number }
/** D-1157: what a stall top-up buys (every missing good) and its gold in all. */
export interface StallTopUp { goods: TopUpGood[]; gold: number }
/**
 * D-1157 (D-1103 point 643: "ONCE the market is build, add a qol where i you missing rss AND the rss is sold in market, for the
 * resarch button add a button of "purchase and ugprade""): the goods a cost lacks, bought at the stall, or null when it does not
 * apply: the stall is not selling, the cost lacks nothing in goods, it is short of Prestige, a missing good is off the stall's open
 * shelves, or the gold does not cover the cost's gold and the stall's price on top. Each good's units are exactly what shortOf finds
 * missing (a material's even share of the WP, D-1136; the seed's units, D-1103 point 617), at the stall's price now (stallUnit),
 * rounded up to whole gold so no shortfall comes free. The player's choice, never an auto-buy (point 617).
 */
export function stallTopUp(s: GameState, c: Cost): StallTopUp | null {
  if (!stallSelling(s) || s.gold < 0 || !prestigeCovers(c.prestige, prestigeFree(s))) return null;
  const lack = new Map<string, number>();
  const want = (good: string, units: number): void => { const m = units - (s.stock[good] ?? 0); if (m * goodValue(good) > 1e-9) lack.set(good, Math.max(lack.get(good) ?? 0, m)); };
  for (const { good, units } of materialUnits(c.materials, c.wp)) want(good, units);
  if (!lack.size) return null;
  const goods: TopUpGood[] = [];
  for (const [good, units] of lack) {
    if (!onStall(s, good)) return null;
    goods.push({ good, units, gold: Math.ceil(units * stallUnit(s, good) - 1e-9) });
  }
  const gold = goods.reduce((a, x) => a + x.gold, 0);
  return c.gold + gold <= s.gold ? { goods, gold } : null;
}
/** D-1157: a top-up's goods in words: "1.4 stone", "1.4 stone and 0.6 wood" (a sliver under 0.1 to two places). */
export const topUpGoodsText = (t: StallTopUp): string => {
  const u = (x: number): number => (x < 0.1 ? Math.ceil(x * 100) / 100 : Math.round(x * 10) / 10);
  const xs = t.goods.map(x => `${u(x.units)} ${x.good}`);
  return xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] ?? '';
};
/** D-1157: buy a top-up's goods at the stall (the caller checked it with stallTopUp), its one market event naming what it is for. */
export function buyTopUp(s: GameState, t: StallTopUp, forWhat: string, ev: GameEvent[]): void {
  for (const x of t.goods) { s.gold -= x.gold; s.stock[x.good] = (s.stock[x.good] ?? 0) + x.units; tally(s, 'buy'); }
  ev.push({ t: 'market', text: `Bought ${topUpGoodsText(t)} at the stall (${t.gold} g) for ${forWhat}.` });
}

/**
 * Point 1294: after the week's home work, each good made for the first time is recorded (its week), so it sells from the next week; the
 * ones that will then be on sale (an open tier, a family, not a basic) are this week's news (`newOnStall`, a worker who made each: the
 * report's line and its comment, week/topics.ts and notes.ts). Point 1299: the first week announces too.
 */
export function recordFirstMade(s: GameState, work: WorkLine[]): void {
  const fm = (s.base.firstMade ??= {}); // point 1299: a game's first week announces too (no old-save guard: no save compatibility yet)
  s.base.newOnStall = [];
  for (const [g, f] of Object.entries(s.base.flows)) {
    if (!(f.made > 1e-9) || fm[g] != null) continue;
    fm[g] = s.week;
    if (STALL_BASICS.includes(g) || !goodFamily(g) || !tierOpen(s, GOODS[g]?.tier ?? 9)) continue;
    s.base.newOnStall.push({ good: g, unit: work.find(w => (w.made[g] ?? 0) > 1e-9)?.unit ?? '' });
  }
}

/** D-1103 point 1299: the week's Market news, both UIs: `made`, the goods first produced this week (on sale from next week; the designer: "should
 *  be labeled as first time produced (now available in market)"); `opened`, the goods of a tier the Market opened this week (built or a tier
 *  up) that were already made. */
export function stallNews(s: GameState): { made: string[]; opened: string[] } {
  const made = (s.base.newOnStall ?? []).map(x => x.good), mk = (s.raised ?? []).some(b => b.building === MARKET), mt = s.base.buildings[MARKET]?.tier ?? 0;
  const opened = mk ? stallFamilies(s).filter(f => f.open && f.tier === mt).flatMap(f => f.goods).filter(g => !STALL_BASICS.includes(g) && !made.includes(g)) : [];
  return { made, opened };
}

/** D-1103 point 1299 (the designer: "the tiles menu in production should indicate if doing that tile will unlock a new market item"): a good
 *  never made that the Market will sell once it is (a family good, not a basic); null otherwise. `now`: its tier is open, so it sells
 *  from the week after it is first made; else it waits for the Market's tier too. */
export function stallUnlock(s: GameState, good: string): { now: boolean; text: string } | null {
  if (STALL_BASICS.includes(good) || !goodFamily(good) || s.base.firstMade?.[good] != null) return null;
  const t = GOODS[good]?.tier ?? 9, now = tierOpen(s, t);
  return { now, text: now ? 'First time produced: the Market sells it from next week' : `First time produced: the Market sells it once it reaches tier ${t}` };
}
