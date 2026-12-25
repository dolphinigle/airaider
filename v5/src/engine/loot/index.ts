// engine/loot: a budget becomes things (docs/design/loot.md; D-1097, D-1098, D-1099). One pull for every source: a quest's loot half, a
// request's, a lootbox's contents, the Prestige ladder's box rungs. The source decides its gold split and passes a budget, its difficulty's
// rarity cap and increased rarity, maybe a lean; loot fills all of it. The table and the odds are data (loot/table.ts, P.loot); this file
// draws (s.rng only) and makes the things (tickets, goods, consumables, boxes), and grants a pull's things to the base.
//
// The pull (loot.md "The pull"): each draw multiplies the budget left by 1 ± P.loot.variance, rolls a rarity tier (tierOdds), then a row
// among the unlocked rows that give something that fits at that tier (by weight, a lean multiplying its row's, D-1099 point 17), then an option of the
// row's cell (equally likely). A thing fits when its value x its row's price is at most the budget left; a tier with nothing that fits
// rolls down one tier. Gold, goods, a relic ticket and a lootbox take all the budget left and end the pull; a unit ticket or an item
// takes its value and the pull goes on; the third draw that is not gold ends it, the rest in gold (D-1098 points 29 to 32).

import { P } from '../params';
import { float, pick, weighted, type RngState } from '../rng';
import { GOODS } from '../data';
import type { Drop, GameEvent, GameState, Item, Lean, Lootbox, Ticket } from '../types';
import { RELIQUARY, goodValue } from '../base/tree';
import { pensOpen } from '../roster/captives';
import { promiseLean } from '../roster/tickets';
import { valueStar } from '../roster/value';
import { bestOfOdds, drawTicketStar, newTicket, prepareUnit } from '../roster';
import { ticketLine } from '../text';
import { giveItem, itemName, withSkill } from '../inventory';
import { RARITY, boxIr, itemStars, itemValue, levelTier, lootTable, revealStars, tierOdds, type LootOption, type LootRow } from './table';
import { tally } from '../util';

export * from './table';

/** What a source passes besides its budget. */
export interface LootOpts {
  odds: readonly number[]; // the rarity odds of each tier (D-1100: a difficulty's P.loot.odds, difficultyOdds; a lootbox's the base odds at its IR)
  gold?: number;           // D-1100 point 28: the chance a draw is Gold (the source difficulty's goldChance; none on the ladder's boxes)
  level: number;           // the level its Unknowns are made at (a captive's, a relic's; a recruit is always Lv 1)
  from: Ticket['from'];    // where its Unknowns say they came from
  difficulty?: string;     // D-1103 point 1504: the source's difficulty, which rolls its unit tickets' stars (a box with none: boxDifficulty)
  lean?: readonly string[]; // rows leaned (the War Room, D-1099 points 6, 17): each row's weight x leanMult
  off?: readonly string[];  // D-1103 point 1138: rows damped in every draw (the War Room's Do not drop): weight x P.loot.offMult (point 1116 had them out)
  leanMult?: number;       // the lean's multiplier (P.loot.leanMult; the War Room's super lean P.loot.superLeanMult)
  inBox?: boolean;         // a lootbox's contents: no box row (D-1099 points 2, 20: gold is drawn inside)
  // D-1122 (D-1103 points 398, 426-430): a faction's own table (factions/loot.ts factionLootRows), its favoured goods (each weighing
  // P.factions.leanWeight in a goods draw) and its race (every recruit and captive ticket of it)
  rows?: readonly LootRow[];
  goods?: readonly string[];
  race?: string;
  faction?: string;        // D-1137: the faction whose table this is: its unit tickets carry it (their units lean its traits and backgrounds)
  favour?: string;         // D-1124 (D-1103 point 399): a faction quest's or request's favour key: its Favour row converts the budget left at favour's value
}
/** A pull: the things and the gold the rest was paid in. */
export interface LootPull { drops: Drop[]; gold: number }

/** One rarity tier drawn from the odds under a cap and an increased rarity (D-1098 points 3, 4). Exported for the Inn and the Captive Market (D-1099 point 5: Effectiveness as IR). */
export function drawTier(r: RngState, cap: number, ir: number): number {
  const odds = tierOdds(cap, ir);
  return weighted(r, RARITY.map((_, i) => i), i => odds[i] ?? 0);
}

/** D-1099 point 7, D-1100 point 21: a row's option is unlocked: always; goods of tier T once the source's level is in tier T - 1 (T2 goods
 *  from Lv 1, T3 from Lv 7, T4 from Lv 12; "tier-3 goods wait for T2"); captives with the pens; relics always (D-1178). */
function unlocked(s: GameState, row: LootRow, o: LootOption, level: number): boolean {
  if (row.unlock === 'goods') return o.thing !== 'goods' || o.goodsTier <= levelTier(level) + 1;
  if (row.unlock === 'prison') return pensOpen(s);
  if (row.unlock === 'reliquary') return !!s.base.buildings[RELIQUARY]; // D-1237: the orbs drop once the Reliquary stands
  return true;
}
/** A good's home value in gold (D-0302). */
const unitGold = (good: string): number => goodValue(good) * P.base.wpToGold;
/** D-1124: a favour point's worth in gold (P.factions.favourWp at the peg, 5 gold). */
const favourGold = (): number => P.factions.favourWp * P.base.wpToGold;
const goodsOf = (tier: number): string[] => Object.values(GOODS).filter(g => g.tier === tier).map(g => g.name);
/** D-1103 point 1000 (the designer: "quests should award goods relevant to theri tiers"): a pull's goods are its source level's tier
 *  (levelTier: Lv 1-6 T1, 7-11 T2, 12-16 T3, 17+ T4), or the highest tier under it with a good the budget left buys; the drawn rarity no
 *  longer picks the goods tier (the goods row's cells and its gate stay, so how often goods drop and what they are worth are unchanged). */
function goodsAt(level: number, price: number, left: number): string[] {
  for (let t = levelTier(level); t >= 1; t--) { const g = goodsOf(t).filter(x => unitGold(x) * price <= left); if (g.length) return g; }
  return [];
}

/** The cost of an option against the budget left, or null when it does not fit: a fixed value x the row's price; a row that takes all, 0. */
function fit(o: LootOption, price: number, left: number, level: number): number | null {
  switch (o.thing) {
    case 'gold': case 'relic': case 'box': return left >= 1 ? 0 : null;
    case 'favour': return left >= favourGold() * price ? 0 : null;
    case 'goods': return goodsAt(level, price, left).length ? 0 : null;
    case 'recruit': case 'captive': { const c = P.loot.unitTicket.token * price; return c <= left ? c : null; } // D-1103 point 1504: a token
    case 'item': {
      if (!o.budgetStar) { const c = itemValue(o.item) * price; return c <= left ? c : null; }
      const lo = itemValue({ ...o.item, star: itemStars(o.item.kind, o.item.form)[0]! }) * price;
      return lo <= left ? lo : null;
    }
  }
}

/**
 * A lootbox's contents: a pull on its worth, never a box inside; gold is drawn like any pull's (D-1099 points 2, 20). A box a reward's pull
 * deals draws at its source's odds (`o.odds`: a quest's or a request's difficulty table, D-1100 point 14: "an easy box stays Common or
 * Uncommon"); a box with no source difficulty (the Prestige ladder's) at the base odds at its star's increased rarity, capped at Mythic.
 */
export function openBox(s: GameState, star: number, worth: number, o: Pick<LootOpts, 'level' | 'from' | 'difficulty'> & { odds?: readonly number[]; gold?: number }): Lootbox {
  const inner = loot(s, worth, { odds: o.odds ?? tierOdds(P.loot.boxCap, boxIr(star)), gold: o.odds ? o.gold : 0, level: o.level, from: o.from, difficulty: o.difficulty ?? boxDifficulty(star), inBox: true }); // a source's box: its Gold chance too (D-1100 point 28)
  const best = Math.max(0, ...inner.drops.map(d => d.tier));
  return { star, worth: Math.round(worth), contents: inner.drops, gold: inner.gold, best };
}

/** Make the thing an option gives with the budget left; `took` what it takes from the budget, `ends` when it takes all of it. */
function make(s: GameState, row: LootRow, o: LootOption, tier: number, left: number, opts: LootOpts): { drop: Drop | null; took: number; ends: boolean } {
  const r = s.rng, price = row.price;
  switch (o.thing) {
    case 'gold': return { drop: null, took: 0, ends: true };
    case 'goods': {
      const fits = goodsAt(opts.level, price, left);
      const good = opts.goods?.length ? weighted(r, fits, g => (opts.goods!.includes(g) ? P.factions.leanWeight : 1)) : pick(r, fits); // D-1122: a faction's goods weigh 5
      const per = unitGold(good) * price, qty = Math.floor(left / per);
      return { drop: { kind: 'goods', good, qty, value: Math.round(qty * per), tier }, took: qty * per, ends: true };
    }
    case 'recruit': case 'captive': {
      // a unit ticket's star is its leans' (roster unitTicketStar): one Guaranteed lean at the drawn star makes it that star (Claude's; a 1★ is plain)
      const race: Lean[] = opts.race ? [{ group: 'Trait', kind: 'race', name: opts.race, strength: 'guaranteed' }] : []; // D-1122: a faction's tickets are of its race
      // D-1103 point 1504: the star is rolled by the source's difficulty and level (lootTicketStar), not read off the drawn tier; the drop
      // shows the star's own rarity (its cell's tier: rarity, not value); it costs the flat token
      const star = lootTicketStar(s, opts.difficulty ?? 'easy', opts.level), at = ticketTier(star);
      const t = newTicket(s, o.thing, star, opts.level, opts.from, [...(star >= 1.5 ? [promiseLean(r, star)] : []), ...race], false), v = P.loot.unitTicket.token;
      if (race.length) { t.star = star; t.text = ticketLine(s, t); } // the race lean is the faction's promise, not a star of its own
      if (opts.faction) t.faction = opts.faction; // D-1137
      return { drop: { kind: 'ticket', ticket: t, value: Math.round(v * price), tier: at }, took: v * price, ends: false };
    }
    case 'favour': {
      // D-1124 (D-1103 point 399): converted from the budget, on top of the free bonus: whole favour points at favour's value (5 gold a
      // point), the rest in gold; given as the faction's favour good (it lands in the stock under its favour key)
      const per = favourGold() * price, qty = Math.floor(left / per);
      return { drop: { kind: 'goods', good: opts.favour ?? '', qty, value: Math.round(qty * per), tier }, took: qty * per, ends: true };
    }
    case 'relic': {
      // D-1098 point 24, loot.md: a relic ticket takes all the budget left; its value is that budget (relics.md: its Value quality)
      const t = newTicket(s, 'relic', o.star, opts.level, opts.from);
      t.value = Math.round(left / price);
      return { drop: { kind: 'ticket', ticket: t, value: Math.round(left), tier }, took: left, ends: true };
    }
    case 'box': {
      const box = openBox(s, o.star, left / price, opts); // the source's odds and Gold chance (opts.odds, opts.gold; D-1100 points 14, 28)
      return { drop: { kind: 'box', box, value: Math.round(left), tier }, took: left, ends: true };
    }
    case 'item': {
      let it: Item = o.item;
      if (o.budgetStar) { const fits = itemStars(it.kind, it.form).filter(x => itemValue({ ...it, star: x }) * price <= left); it = { ...it, star: fits.at(-1)! }; }
      it = row.skills?.length ? { ...it, skill: pick(r, row.skills) as Item['skill'] } : withSkill(r, it); // D-1122: a faction's own row names one of its skills
      const v = itemValue(it);
      return { drop: { kind: 'item', item: it, value: Math.round(v * price), tier }, took: v * price, ends: false };
    }
  }
}

/** D-1103 point 1504: a unit ticket's star from a pull: the Inn's best of n rolls (n = the difficulty's workers x a Lv-`level` merc's WP / a
 *  Lv 1 merc's), plus its half-star step, within the floor and the difficulty's cap. */
export function lootTicketStar(s: GameState, difficulty: string, level: number): number {
  const { d, n } = ticketRolls(difficulty, level);
  return Math.min(d.cap, Math.max(P.loot.unitTicket.floor, drawTicketStar(s, 'recruit', n) + d.up));
}
/** lootTicketStar's odds, [star, chance] from the lowest star, any star above `cap` counted at it. */
export function lootTicketOdds(difficulty: string, level: number, cap = 5): [number, number][] {
  const { d, n } = ticketRolls(difficulty, level);
  return bestStarOdds(n, d.up, Math.min(cap, d.cap));
}
/** The best of n one-roll draws plus `up`, floored at P.loot.unitTicket.floor and capped: [star, chance] from the lowest star
 *  (D-1103 point 1574: a faction's free unit rolls this way with its own n). */
export function bestStarOdds(n: number, up: number, cap: number): [number, number][] {
  const out = new Map<number, number>();
  for (const [st, p] of bestOfOdds(n)) { const x = Math.min(cap, Math.max(P.loot.unitTicket.floor, st + up)); out.set(x, (out.get(x) ?? 0) + p); }
  return [...out].sort((a, b) => a[0] - b[0]);
}
/** One draw of bestStarOdds (one rng draw). */
export const rollBestStar = (s: GameState, n: number, up: number, cap: number): number => Math.min(cap, Math.max(P.loot.unitTicket.floor, drawTicketStar(s, 'recruit', n) + up));
function ticketRolls(difficulty: string, level: number): { d: { workers: number; cap: number; up: number }; n: number } {
  const u = P.loot.unitTicket, d = u.rolls[difficulty] ?? u.rolls.easy!, W = P.roster.mercWp;
  return { d, n: (d.workers * (W[Math.max(1, Math.min(W.length - 1, Math.round(level)))] ?? 1)) / (W[1] ?? 1) };
}
/** D-1103 point 1504 (Claude's): a box with no source difficulty (the Prestige ladder's) rolls its unit tickets as the difficulty its star reads as. */
export const boxDifficulty = (star: number): string => (star >= 5 ? 'nightmare' : star >= 4 ? 'hard' : star >= 3 ? 'medium' : 'easy');
/** A unit ticket's rarity tier: its star's cell on the recruit row (1★ Common+ .. 5★ Legendary+). */
const ticketTier = (star: number): number => Math.round((star - 1) * 2 + 1);

/** The pull (design/loot.md "The pull"): fills all of `budget`; the drops in the order drawn and the rest in gold. */
export function loot(s: GameState, budget: number, opts: LootOpts): LootPull {
  const r = s.rng, L = P.loot, rows = (opts.rows ?? lootTable()).map(x => (x.early != null && !s.base.buildings[RELIQUARY] ? { ...x, weight: x.early } : x)), drops: Drop[] = [];
  let left = Math.max(0, budget), gold = 0, nonGold = 0, drawn = 0;
  // D-1103 point 1151 (the designer: "make it so lootbox can only roll relic for its first reward" / "and same for any "variable value"
  // (eg skill xp items)"): inside a lootbox a thing whose value stretches to the budget left (a relic Unknown takes all of it; a Skill XP
  // item or a healing potion takes the highest star that fits) is drawn only by the first draw, while the box still holds its whole worth
  const stretches = (o: LootOption): boolean => o.thing === 'relic' || (o.thing === 'item' && o.budgetStar);
  while (left >= 1 && nonGold < L.draws) {
    left *= 1 + (float(r) * 2 - 1) * L.variance; // D-1098 point 32: each draw the budget left x the ±10% variance
    // D-1100 point 28: the Gold tier, below Common: with the source's chance the draw is Gold, the budget left in gold, and the pull ends
    if ((opts.gold ?? 0) > 0 && float(r) < opts.gold!) break;
    let tier = weighted(r, RARITY.map((_, i) => i), i => opts.odds[i] ?? 0), cands: { row: LootRow; opts: LootOption[] }[] = [];
    for (; tier >= 0; tier--) {
      cands = rows.flatMap(row => {
        if (opts.inBox && row.row === 'box') return []; // D-1099 point 20: a box's contents can be gold; never a box inside a box
        const xs = (row.cells[tier] ?? []).filter(o => !(opts.inBox && drawn > 0 && stretches(o)) && unlocked(s, row, o, opts.level) && fit(o, row.price, left, opts.level) != null);
        return xs.length ? [{ row, opts: xs }] : [];
      });
      // D-1100 point 28 (Claude's): a rarity whose only fitting thing is a lootbox rolls down too, so a box is never forced
      if (cands.length && !(cands.length === 1 && cands[0]!.row.row === 'box')) break;
      cands = [];
    }
    if (!cands.length) break; // below Common: Gold (nothing fits but a box, or nothing at all): the rest is gold
    // D-1099 point 22: a leaned row weighs leanMult (super lean 5) plain rows of weight 1, its own (fitted) weight aside; D-1103 point 1073:
    // a row fitted heavier than one plain row (the relic row, 4.13) weighs leanMult x its own weight, so a lean never lowers a row
    const lm = opts.leanMult ?? L.leanMult;
    // D-1103 point 1138: a Do not drop row draws at offMult (x 0.2) of its CHANCE, not of its weight (a dominant row, the relic row,
    // would fall far less than 80% by weight; D-1103 point 1356): the damped rows' weights scale by k so their share is offMult of what it was
    const w0 = (x: (typeof cands)[number]): number => (opts.lean?.includes(x.row.row) ? lm * Math.max(1, x.row.weight) : x.row.weight);
    const isOff = (x: (typeof cands)[number]): boolean => !!opts.off?.includes(x.row.row);
    const offW = cands.reduce((a, x) => a + (isOff(x) ? Math.max(0, w0(x)) : 0), 0), restW = cands.reduce((a, x) => a + (isOff(x) ? 0 : Math.max(0, w0(x))), 0);
    const k = offW > 0 && restW > 0 ? (L.offMult * restW) / (restW + (1 - L.offMult) * offW) : L.offMult;
    const c = weighted(r, cands, x => w0(x) * (isOff(x) ? k : 1)), o = pick(r, c.opts);
    const got = make(s, c.row, o, tier, left, opts);
    drawn++;
    if (got.drop) { drops.push(got.drop); nonGold++; }
    left -= got.took;
    if (got.ends) break; // gold, goods, a relic ticket or a box takes all; goods' part unit is the rest, in gold
  }
  gold += left;
  return { drops, gold: Math.max(0, Math.round(gold)) };
}

// ------------------------------------------------------------ words (both UIs)

/** A drop in words: "12 wood", "a 2★ recruit Unknown", "Raise Cooking 3★", "a 3★ lootbox". */
export function dropWords(d: Drop): string {
  switch (d.kind) {
    case 'goods': return `${d.qty} ${d.good}`;
    case 'ticket': return d.ticket.kind === 'relic' ? `a ${starNum(d.ticket.star)} relic Unknown (Value ${starNum(valueStar(d.ticket.value ?? 0))})` : `a ${starNum(d.ticket.star)} ${d.ticket.kind} Unknown`;
    case 'item': return itemName(d.item);
    case 'box': return `a ${starNum(d.box.star)} lootbox`;
  }
}
const starNum = (n: number): string => `${Math.floor(n)}${n % 1 ? '½' : ''}★`;
/** A drop with its rarity word: "Raise Cooking 3★ (Epic)". */
export const dropLabel = (d: Drop): string => `${dropWords(d)} (${RARITY[d.tier] ?? 'Common'})`;
/** A box's reveal in words (the text UI's opening, the GUI's lines): its stars, then each thing inside with its rarity. */
export function boxText(b: Lootbox): string {
  const stars = '★'.repeat(revealStars(b.best));
  const inside = [...b.contents.map(dropLabel), ...(b.gold ? [`${b.gold} gold (Gold)`] : [])]; // D-1100 point 28: Gold is gold's rarity word
  return `*** A ${starNum(b.star)} ${b.contents.length ? '' : 'GOLD '}LOOTBOX OPENS ${stars} *** ${inside.length ? inside.join(' + ') : 'nothing'}`;
}

// ------------------------------------------------------------ granting a pull (requests, the ladder's box rungs)

/**
 * Give a pull's things to the base at once (a request's pay, a box rung): goods to the stock, Unknowns to the Unknowns (rolled, their AI
 * asked), consumables to the Inventory (kept before the Warehouse), a lootbox opened on the spot (D-1099 point 8: never held): its
 * contents given the same way, its gold paid, and the box put on this week's reveals (s.opened) with a `box` event. Returns the gold.
 */
export function grantDrops(s: GameState, drops: readonly Drop[], ev: GameEvent[]): number {
  let gold = 0;
  for (const d of drops) {
    if (d.kind === 'goods') s.stock[d.good] = (s.stock[d.good] ?? 0) + d.qty;
    else if (d.kind === 'ticket') { s.roster.tickets.push(d.ticket); prepareUnit(s, d.ticket); tally(s, 'unknown'); }
    else if (d.kind === 'item') giveItem(s, d.item);
    else { gold += grantDrops(s, d.box.contents, ev) + d.box.gold; noteBox(s, d.box, ev); }
  }
  return gold;
}
/** A box opened: on this week's reveals (both UIs show each once) and its `box` event (the text UI prints it). */
export function noteBox(s: GameState, b: Lootbox, ev: GameEvent[]): void {
  (s.opened ??= []).push(b);
  ev.push({ t: 'box', box: b, text: boxText(b) });
}
