// engine/base/ladder: the Prestige ladder (D-0363, D-0364, D-0366, D-0367; D-0426 item 4, the carrot ladder): the visible goal. Each
// rung is a Prestige HELD level; reaching it pays a one-time reward. Rung 0 pays a 3★ recruit Unknown (the opening's bait, D-0366);
// after it small frequent rungs (D-1103 point 333: a fixed table of consumables and gold, P.prestige.ladder.rewards; was drawn by rarity, D-0976) and, every few rungs, a big prize at a known milestone: a relic, a captive, a recruit,
// at 3★ and rising (D-0426: "the big prizes (a 3-star+ ticket, a relic) land at known milestones; quests give the small frequent
// rewards"). D-1027, D-1178: the first relic prize is a finished relic, the later ones a relic Unknown; D-1028: the first two unit tickets are recruits.
// Held is never accumulated and a rung is paid once (the claimed count only grows), so a fall in held takes no prize back; the manpower
// a rung adds lasts only while held still reaches it (D-1076: no rushing high to bank the limit). The rungs
// (the Prestige each needs, the manpower it adds) are a table the balancer fills: P.prestige.ladder.rungs; D-1103 point 1358: the prizes on the main rungs (each +1 manpower), consumables on the sub rungs between.

import { P } from '../params';
import type { GameEvent, GameState, RungPaid } from '../types';
import { newTicket, pensOpen, prepareUnit, prizeRelic, promiseLean, pushFind, starNum, ticketShown } from '../roster';
import { hash, tally, earnGold } from '../util';
import { giveItem, inventoryOpen, isOrb, itemLabel, withSkill } from '../inventory';
import { parseItem } from '../loot/table';
import { seedRng } from '../rng';
import type { Item } from '../types';
import { grantDrops, openBox } from '../loot';
import { RELIQUARY } from './tree';
import { DECOR, decorName } from '../data/decor';

/** D-1178: `relic` a finished relic (the first relic prize), `relicUnknown` a relic Unknown (every later one; was a Material). */
export type RungKind = 'recruit' | 'captive' | 'relic' | 'relicUnknown' | 'item' | 'gold' | 'box';
export interface Rung {
  index: number; at: number; kind: RungKind;
  amount: number;          // 1; a gold rung's gold
  star: number;            // a ticket's quality (a unit's promised lean star), a relic's or a relic Unknown's star; 0 for a consumable
  worth?: number;          // D-1099 point 25: a box prize's worth in gold
  item?: Item;             // D-1103 point 333: the consumable rung's consumable (P.prestige.ladder.rewards; rungFor draws a specific Skill XP item's skill)
  prize: boolean;          // D-0426 item 4: a big prize: a main rung (D-1103 point 1358: each one adding manpower; rung 0 the first)
  text: string;            // what it pays, for the screens and the report
  note?: string;           // why it pays this now (a gated prize's fallback), shown with the next rung only
  decor?: number;          // D-1200: a prize also pays the next decoration (data/decor DECOR's number), while the catalogue lasts
  extra?: Item[];          // D-1103 point 1358: a main rung's big extra (a raise or a rare copy, P.prestige.ladder.rewards), given beside its prize
}

/** Rung k's Prestige level, from the table (P.prestige.ladder.rungs); past its last row the last step repeats. */
export const rungAt = (k: number): number => {
  const t = P.prestige.ladder.rungs, n = t.length, last = t[n - 1]![0];
  return k < n ? t[k]![0] : last + (k - n + 1) * Math.max(1, last - (t[n - 2]?.[0] ?? 0));
};
/** D-0815: the table's manpower at row k (the last row's past it). */
const rowManpower = (k: number): number => { const t = P.prestige.ladder.rungs; return t[Math.min(k, t.length - 1)]![1]; };
/** D-0815: the manpower rung k adds to the limit; where each +1 sits inside its tier is the plan's (D-1103 point 1607). */
export const rungManpower = (k: number): number => plan().manpower[k] ?? rowManpower(k);
/** D-0815: the overall manpower limit with `rungs` rungs paid: P.prestige.manpower.base + each paid rung's manpower. */
/** The manpower limit with `rungs` paid; given the game, its difficulty's extra (D-1103 point 1212: Easy +2, Normal +1, Hard none). */
export function manpowerAt(rungs: number, s?: Pick<GameState, 'difficulty'>): number {
  let x = P.prestige.manpower.base + (s ? P.difficulty.manpower[s.difficulty ?? 'hard'] ?? 0 : 0);
  for (let k = 0; k < rungs; k++) x += rungManpower(k);
  return Math.round(x * 100) / 100;
}

/** D-1103 point 1358 (the designer: "there should be a RUNG for every manpower limit increase ... the big rewards should all coincide
 *  with manpower changes"): a main rung adds manpower (rung 0, the opening's bait, is one); the rest are sub rungs paying a consumable. */
export const isMainRung = (k: number): boolean => k < P.prestige.ladder.rungs.length && rowManpower(k) > 0;
/** D-1103 point 1362 (the designer: "the one that gives you a 4* recruit at start should be its own prestige tier too, something you get at
 *  week 3-4"): the first recruit's own rung, a sub rung by its manpower; it and the main rungs pay prizes. */
export const isRecruitRung = (k: number): boolean => k === P.prestige.ladder.recruitRung;
/** How many main rungs come before rung k, the first recruit's aside (D-1103 point 1365: it carries the first +1 but deals none of the
 *  cycle): the next prize's place in P.prestige.ladder.prizes. */
function prizesBefore(k: number): number {
  let n = 0;
  for (let j = 0; j < k; j++) if (isMainRung(j) && !isRecruitRung(j)) n++;
  return n;
}

const ticketText = (kind: string, star: number): string => `a ${starNum(star)} ${kind} Unknown`;
/** D-1200: the decoration a prize rung pays too, in words ('' none). */
const decorText = (r: Rung): string => (r.decor ? ` + a decoration: ${decorName(r.decor)}` : '');
/** What a rung pays in words, as every screen shows it: its prize, its note (`note`: the next rung only) and its decoration (D-1200). */
export const rungReward = (r: Rung, note = false): string => `${r.text}${note && r.note ? ` (${r.note})` : ''}${decorText(r)}`;
/** D-1200 (Claude's): the n-th cycle prize (0-based) also pays decoration n + 1, in catalogue order, while the catalogue lasts: no balance number moves. */
const withDecor = (r: Rung, n: number): Rung => (n < DECOR.length ? { ...r, decor: n + 1 } : r);

/**
 * D-1103 points 1604, 1606, 1607: how the table's rungs are laid out inside the tiers. The designer: "in general we want the event gift to be
 * the good stuff", "move manpower limit to 32 instead of 36 to make the graph smoother".
 * - The rung a tier starts on (its event's gift) pays the tier's best prize: a person or a relic before a lootbox, then the higher star, then
 *   the first. A tier with only lootboxes takes the person or relic the tier before left over, and gives it its lootbox (tier 5).
 * - The gift also carries every rare item of its tier (the raises, trades, rerolls); the tier's other prizes keep their decoration.
 * - A tier's first +1 manpower is on the rung it starts on, its second on the rung nearest the middle of the tier; any more stay.
 * `src[k]`: whose reward rung k pays. Derived from the table (P.prestige.ladder, standings) once.
 */
interface Plan { src: number[]; extras: Map<number, number[]>; manpower: number[] }
let planned: Plan | null = null, plannedFor: unknown = null;
function plan(): Plan {
  if (planned && plannedFor === P.prestige.standings) return planned;
  const T = P.prestige.standings, N = P.prestige.ladder.rungs.length, src = Array.from({ length: N }, (_, k) => k), manpower = src.map(rowManpower), extras = new Map<number, number[]>();
  const big = (k: number): boolean => isMainRung(src[k]!) || isRecruitRung(src[k]!), swap = (a: number, b: number): void => { [src[a], src[b]] = [src[b]!, src[a]!]; };
  const rank = (k: number): number => { const r = rungBase(src[k]!); return (r.kind === 'box' ? 0 : 10) + r.star; };
  const best = (from: number, to: number): number => { let m = -1; for (let k = from; k < to; k++) if (big(k) && (m < 0 || rank(k) > rank(m))) m = k; return m; };
  for (let i = 1; i < T.length; i++) {
    const a = T[i]![0] - 1, end = T[i + 1] ? T[i + 1]![0] - 1 : N, own = best(a, end);
    if (own < 0) continue; // tier 2 has no prize
    swap(a, own);
    const left = best(T[i - 1]![0], a); // after the rung the tier before starts on
    if (left >= 0 && rank(a) < 10 && rank(left) >= 10) swap(a, left);
    extras.set(a, src.slice(a, end).filter(isMainRung));
    const ups = src.map((_, k) => k).filter(k => k >= a && k < end && rowManpower(k) > 0), mid = (rungAt(a) + rungAt(end)) / 2;
    if (!ups.length) continue;
    manpower[ups.shift()!] = 0;
    if (ups.length === 1) manpower[ups[0]!] = 0;
    manpower[a] = 1;
    if (ups.length === 1) { let m = a + 1; for (let k = a + 2; k < end; k++) if (Math.abs(rungAt(k) - mid) < Math.abs(rungAt(m) - mid)) m = k; manpower[m] = 1; }
  }
  plannedFor = P.prestige.standings;
  return (planned = { src, extras, manpower });
}
/** Whose reward rung k pays: its own, or another's (the plan). */
export const srcRung = (k: number): number => plan().src[k] ?? k;
/** Where the table's rung j's reward is paid. */
export const paidAt = (j: number): number => { const k = plan().src.indexOf(j); return k < 0 ? j : k; };

/** The tiers whose events count as done on a save from before them, at `paid` rungs: every tier it has (the designer: "just ignore all the
 *  previous events triggered by prestige tiers, only queue new ones"). */
export const tiersDoneAt = (paid: number): number => standingAt(paid).index + 1;

/** Rung k (0 is the first): its Prestige level and its reward, before the base's state decides a gated prize or the consumable. */
export function rung(k: number): Rung {
  const r: Rung = { ...rungBase(srcRung(k)), index: k, at: rungAt(k) }, from = plan().extras.get(k);
  if (!from) return r;
  // D-1103 point 1358: the tier's big extras (a skill raise at a star cap's cusp, a rare copy), on its gift (point 1607)
  const extra = P.prestige.ladder.rewards.filter(e => from.includes(e[0])).map(e => parseItem(e[1])).filter((x): x is Item => !!x);
  return extra.length ? { ...r, extra, text: [r.text, ...extra.map(itemLabel)].join(' + ') } : r;
}
function rungBase(k: number): Rung {
  const L = P.prestige.ladder, at = rungAt(k), index = k;
  if (isRecruitRung(k)) return { index, at, kind: 'recruit', amount: 1, star: L.firstStar, prize: true, text: ticketText('recruit', L.firstStar) };
  if (!isMainRung(k)) {
    // D-1103 point 333: the rung's fixed reward (P.prestige.ladder.rewards); past the table the last gold rung's (D-1237: reroll orb's)
    const t = L.rewards, x = t.find(r => r[0] === k)?.[1] ?? (k > (t.at(-1)?.[0] ?? 0) ? t.filter(r => r[1].startsWith('gold:') || r[1].startsWith('item:reroll:')) /* the orb, not Reroll an attack */.at(-1)?.[1] : undefined) ?? 'gold:0';
    // D-1103 point 1149 (the designer: "prestige ladder should give more lootboes instead of gneric rewards"): 'box:<star>:<worth gold>', a
    // lootbox opened at once (the Skill XP rungs' worth, its star by the rung's landing level; E-0406 xpboxes.mts)
    if (x.startsWith('box:')) { const [, st, w] = x.split(':').map(Number); return { index, at, kind: 'box', amount: 1, star: st!, worth: w!, prize: false, text: `a ${starNum(st!)} lootbox (worth ${w} gold)` }; }
    const item = parseItem(x);
    if (!item) { const g = Number(x.split(':')[1]) || 0; return { index, at, kind: 'gold', amount: g, star: 0, prize: false, text: `${g} gold` }; }
    return { index, at, kind: 'item', amount: 1, star: 0, prize: false, item, text: item.kind === 'skillXp' && item.form === 'specific' ? 'a named skill\'s XP' : itemLabel(item) };
  }
  const n = prizesBefore(k), dealt = L.prizes[n % L.prizes.length]!;
  const star = Math.min(L.prizeStarMax, L.prizeStar + L.prizeStarStep * Math.floor(n / L.prizes.length));
  // D-1028: the first P.prestige.ladder.recruitTickets unit tickets are recruits (the recruit rung's is the first, D-1103 point 1362), whatever the prizes deal
  const tickets = 1 + Array.from({ length: n }, (_, i) => L.prizes[i % L.prizes.length]!).filter(x => x !== 'relic').length;
  // D-1027, D-1178: the first relic prize is a finished relic, every later one a relic Unknown at the prize's star
  // D-1103 point 1168 (the designer: "all prestige reward that give relic should give relic tickets instaed"): every relic prize a relic Unknown (D-1178's first finished relic goes)
  const kind0: RungKind = dealt === 'relic' ? 'relicUnknown' : tickets < L.recruitTickets ? 'recruit' : dealt;
  // D-1099 point 25: past the first recruitTickets unit tickets (D-1028) a recruit prize is a lootbox, worth a week of progress where it lands (P.prestige.ladder.prizeBoxes, written by the paper: [rung, star, worth]; past the table its last)
  if (kind0 === 'recruit' && dealt === 'recruit' && tickets >= L.recruitTickets) {
    const bx = L.prizeBoxes.find(x => x[0] === k) ?? L.prizeBoxes.filter(x => x[0] < k).at(-1) ?? [k, 1, 0];
    return withDecor({ index, at, kind: 'box', amount: 1, star: bx[1], worth: bx[2], prize: true, text: `a ${starNum(bx[1])} lootbox (worth ${bx[2]} gold)` }, n);
  }
  const kind = kind0;
  return withDecor({ index, at, kind, amount: 1, star, prize: true, text: ticketText(kind === 'relicUnknown' ? 'relic' : kind, star) }, n);
}

/** D-0799: the first ladder rung that pays a relic (the first prize rung whose prize is a relic); -1 if the ladder pays none. */
export function firstRelicRung(): number {
  const L = P.prestige.ladder;
  if (!L.prizes.includes('relic')) return -1;
  for (let k = 0; k < L.rungs.length; k++) if (isMainRung(k) && !isRecruitRung(k) && L.prizes[prizesBefore(k) % L.prizes.length] === 'relic') return paidAt(k);
  return -1;
}

/**
 * Rung k as it pays in this game now. D-0428 (Claude's reading, BT-011): a captive Unknown needs the pens, so while no Captives'
 * Yard stands a captive prize pays a recruit Unknown at its star. D-1103 point 333: a consumable rung names its consumable (the table's;
 * a specific Skill XP item's skill drawn from the rung's own stream, so the next rung shows what it pays).
 */
export function rungFor(s: GameState, k: number): Rung {
  const r = rung(k);
  if (r.kind === 'captive' && !pensOpen(s)) return { ...r, kind: 'recruit', text: ticketText('recruit', r.star), note: 'a captive one once the pens stand' };
  if (r.kind === 'item') {
    const item = withRungSkill(s, k, r.item!); // D-1103 point 333: a specific Skill XP item's skill from the rung's own stream
    return { ...r, item, text: itemLabel(item), ...((isOrb(item) ? s.base.buildings[RELIQUARY] : inventoryOpen(s)) ? {} : { note: isOrb(item) ? `kept until you build the ${RELIQUARY}` : 'kept until you build a Warehouse' }) };
  }
  return r;
}

/** A specific Skill XP item's skill, drawn from rung k's own stream (the game's seed and k: the next rung shows what it pays, s.rng draws nothing). */
const withRungSkill = (s: GameState, k: number, it: Item): Item => (it.kind === 'skillXp' && it.form === 'specific' && !it.skill ? withSkill(seedRng(hash(`${s.seed}:rung:${k}`)), it) : it);

/** A loop guard past the whole table (was 200, under the table's 280 rungs: the last manpower rungs never paid; D-1101's audit). */
const RUNG_GUARD = (): number => P.prestige.ladder.rungs.length + 1000;
/** Rungs already paid (a save from before the ladder counts those at or under its held level as paid, silently). */
export function rungsPaid(s: GameState): number {
  const p = s.base.prestige;
  if (p.rungs == null) { let k = 0; while (rungAt(k) <= p.held && k < RUNG_GUARD()) k++; return k; }
  return p.rungs;
}

/** D-1076 (designer: "if prestige fell under the threshold for manpower, then manpower should decrease accordingly. otherwise player
 *  can just "rush high" then return down. the prizes can stay though."): the rungs whose manpower counts now: paid and still reached
 *  by the Prestige held. */
export function rungsHeld(s: GameState): number {
  return s.base.prestige.grace?.on ? rungsPaid(s) : rungsReached(s); // D-1103 point 612: a week on grace, no manpower falls
}
/** D-1076: the paid rungs the Prestige held reaches, grace aside (rungsHeld; base/week.ts graceShort reads it). */
export function rungsReached(s: GameState): number {
  // D-1103 point 609 (option 1, Claude's pick: "should be yes"): the held read is the company's capacity with everyone home (the recount's
  // `homeHeld`), so a Librarian away on a quest does not cut the limit for the week; a Prestige building unstaffed or dimmed does
  const held = Math.max(s.base.prestige.held, s.base.prestige.homeHeld ?? 0), paid = rungsPaid(s);
  let k = 0;
  while (k < paid && rungAt(k) <= held) k++;
  return k;
}

/** D-0629, D-1103 point 1603: the company's Prestige tier at `rungs` rungs: its name, its place (0 the lowest: tier 1) and how high it is in
 *  words (no digits: the report prompt says it). The names and bands are P.prestige.standings. */
export interface Standing { name: string; index: number; height: string }
export function standingAt(rungs: number): Standing {
  const t = P.prestige.standings;
  let i = 0;
  while (i + 1 < t.length && rungs >= t[i + 1]![0]) i++;
  const q = i / Math.max(1, t.length - 1);
  return { name: t[i]![1], index: i, height: q < 0.25 ? 'one of the lowest' : q < 0.55 ? 'a middling one' : q < 0.8 ? 'a high one' : 'among the highest' };
}
/** D-1103 point 1603: the tier the Prestige held reaches now (rungsReached): it falls when Prestige does ("you can control the level if too high by reducing prestige"). */
export const standingOf = (s: GameState): Standing => standingAt(rungsReached(s));
/** D-1103 point 1603: the Prestige tier now, 1 the lowest: the level the quests are made at. */
export const prestigeTierOf = (s: GameState): number => standingOf(s).index + 1;
/** The Prestige held at which tier `n` starts (0 for tier 1; null past the last open one). */
export const tierAt = (n: number): number | null => { const x = P.prestige.standings[n - 1]; return !x ? null : x[0] ? rungAt(x[0] - 1) : 0; };

// ------------------------------------------------------------ the box rungs (D-1099 point 4)

/** A box rung: between ladder rung `after` and the next, at the Prestige midway (Claude's), paying a lootbox of its star and worth. */
export interface BoxRung { index: number; at: number; star: number; worth: number; text: string }
export function boxRung(i: number): BoxRung | null {
  const b = P.prestige.ladder.boxes[i];
  if (!b) return null;
  return { index: i, at: b.at ?? Math.round((rungAt(b.after) + rungAt(b.after + 1)) / 2), star: b.star, worth: b.worth, text: `a ${starNum(b.star)} lootbox (worth ${b.worth} gold)` }; // D-1101: `at` the paper's held at its level's reach
}
export const boxesPaid = (s: GameState): number => s.base.prestige.boxes ?? 0;
/** Every box rung, paid or not (the Ladder view). */
export const boxRungs = (): BoxRung[] => P.prestige.ladder.boxes.map((_, i) => boxRung(i)!);
/** Pay every box rung held now reaches: its box opened on the spot (D-1099 point 8), its contents to the base, its rest in gold. */
function claimBoxes(s: GameState, ev: GameEvent[], lines: string[], old: boolean): void {
  const p = s.base.prestige;
  if (old && p.boxes == null) p.boxes = boxRungs().filter(b => b.at <= p.held).length; // an older save: the box rungs its held passed, silently (as rungsPaid)
  for (let b = boxRung(boxesPaid(s)); b && b.at <= p.held; b = boxRung(boxesPaid(s))) {
    p.boxes = b.index + 1;
    const box = openBox(s, b.star, b.worth, { level: prizeLevel(rungsPaid(s)), from: 'prestige' });
    box.prestige = { at: b.at, standing: standingOf(s).name }; // D-1102 point 9: its reveal opens with the milestone, as a rung's popup
    const text = `Prestige ${b.at} reached: ${b.text}, opened.`;
    lines.push(text);
    ev.push({ t: 'prestige', held: p.held, inUse: 0, milestone: true, text });
    earnGold(s, grantDrops(s, [{ kind: 'box', box, value: b.worth, tier: Math.max(0, Math.round((b.star - 1) * 2) + 1) }], ev));
  }
}
export interface RungView { at: number; reward: string; left: number; prize: boolean; manpower: number; limit: number } // D-0815: what it adds to the manpower limit, and the limit after it
/** D-0815: the overall manpower limit once rung k (0-based) is paid. */
export const limitAfter = (k: number, s?: Pick<GameState, 'difficulty'>): number => manpowerAt(k + 1, s);
/** D-0815: the words a rung's line carries beside its prize: "+0.4 manpower limit" (`manpower`: what the rung adds, RungView.manpower). */
export const manpowerWords = (manpower: number): string => `+${Math.round(manpower * 100) / 100} manpower limit`;
/**
 * The next rung and how far held is from it, and (D-0426 item 4) the next big prize when the next rung is a small one: the top
 * bar and the header (both UIs) show what each pays.
 */
export function nextRung(s: GameState): RungView & { held: number; next: RungView | null } {
  const held = s.base.prestige.held, k = rungsPaid(s), view = (r: Rung): RungView => ({ at: r.at, reward: rungReward(r, true), left: Math.max(0, r.at - held), prize: r.prize, manpower: rungManpower(r.index), limit: limitAfter(r.index, s) });
  const r = rungFor(s, k);
  let j = k + 1;
  while (!r.prize && !rung(j).prize && j < k + 50) j++;
  // D-1099 point 4: a box rung before the next ladder rung is the goal shown (it adds no manpower)
  const b = boxRung(boxesPaid(s));
  // D-1103 point 1380: its `next` is the next prize (the shown "prize at"), the ladder rung itself only when it is one (rung 0 is a sub rung since point 1365)
  if (b && b.at < r.at) return { at: b.at, reward: b.text, left: Math.max(0, b.at - held), prize: false, manpower: 0, limit: manpowerAt(k, s), held, next: view(r.prize ? r : rungFor(s, j)) };
  return { ...view(r), held, next: r.prize ? null : view(rungFor(s, j)) };
}

/** A prize's level at `rungs` rungs paid: the Prestige tier it brings (D-1103 point 1605; was the roster's median level). */
const prizeLevel = (rungs: number): number => standingAt(rungs).index + 1;

/**
 * Pay rung k's reward (its box, gold, consumable, relic or Unknown, its extras and decoration): what it paid for the popup, where it went in
 * words. claimRungs pays a rung as Prestige reaches it; D-1103 point 1604: the rung a new tier starts on pays with the tier's event.
 */
export function payRung(s: GameState, k: number, ev: GameEvent[]): { reward: string; where: string; paid: RungPaid } {
  const r = rungFor(s, k);
  let where = '', find: (() => void) | null = null;
  const paid: RungPaid = { at: r.at, reward: rungReward(r), prize: r.prize, kind: r.kind, star: r.star, limit: limitAfter(k, s) }; // D-0593: the popup's display; D-0815: the new manpower limit
  if (r.kind === 'box') {
    // D-1099 points 8, 25: opened on the spot, its contents to the base, its gold paid
    const box = openBox(s, r.star, r.worth ?? 0, { level: prizeLevel(k + 1), from: 'prestige' });
    earnGold(s, grantDrops(s, [{ kind: 'box', box, value: r.worth ?? 0, tier: Math.max(0, Math.round((r.star - 1) * 2) + 1) }], ev));
    paid.detail = 'opened at once';
  } else if (r.kind === 'gold') {
    earnGold(s, r.amount); // D-1103 point 333
    paid.detail = 'added to your gold';
  } else if (r.kind === 'item') {
    giveItem(s, r.item!);
    const orb = isOrb(r.item!), open = orb ? !!s.base.buildings[RELIQUARY] : inventoryOpen(s); // D-1237: an orb is used on the Relic menu
    where = open ? (orb ? ' (see Relics)' : ' (see Inventory)') : orb ? ` (kept until you build the ${RELIQUARY})` : ' (kept until you build a Warehouse)';
    paid.detail = open ? (orb ? 'use it on the Relic menu' : 'use it from the Inventory') : orb ? `kept until you build the ${RELIQUARY}` : 'kept until you build a Warehouse';
  } else if (r.kind === 'relic') {
    // D-1027, D-1237: a relic prize is a finished relic at the prize star, its mods rolled
    const x = prizeRelic(s, r.star, prizeLevel(k + 1));
    const go = s.base.buildings[RELIQUARY] ? 'give it on the Relic menu' : `it waits in the stock until the ${RELIQUARY} opens the Relic menu`;
    where = ` (see Stock): ${x.name}, a ${x.type}`;
    Object.assign(paid, { type: x.type, detail: `${x.name}, a ${x.type}: ${go}` });
    find = () => pushFind(ev, 'prize', 'relic', r.star, x.id, `${x.name}, a ${x.type}: ${go}.`);
  } else {
    // roster's promiseLean (Claude's reading of D-0464 item 3 with D-0466): a "3★ recruit" prize carries a Guaranteed 3★ skill lean, so its
    // computed star is at least the rung's; the rest of its leans are dealt at that quality as any ticket's. D-1027: a relic Unknown carries no promised lean
    const relic = r.kind === 'relicUnknown', t = newTicket(s, relic ? 'relic' : r.kind as 'recruit' | 'captive', r.star, prizeLevel(k + 1), 'prestige', relic ? [] : [promiseLean(s.rng, r.star)]);
    s.roster.tickets.push(t);
    prepareUnit(s, t); // D-0721 part 3: the recruit rolled now, its AI calls asked
    tally(s, 'unknown');
    where = ' (see Unknowns)';
    paid.detail = `Lv ${t.level}: reveal it on Unknowns`;
    if (r.prize) find = () => pushFind(ev, 'prize', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}): reveal it on Unknowns.`);
  }
  for (const x of r.extra ?? []) giveItem(s, x); // D-1103 point 1358: the main rung's raise or rare copy, to the Inventory
  if (r.decor) { s.base.hold.chest.push(r.decor); paid.decor = r.decor; paid.detail = `${paid.detail}; ${decorName(r.decor)} waits in the chest: place it in the hold`; } // D-1200
  find?.();
  return { reward: rungReward(r), where, paid };
}

/** Step 3b, after the recount: pay every rung held now reaches (a big jump pays each rung it crosses, in order). */
export function claimRungs(s: GameState, ev: GameEvent[]): string[] {
  const p = s.base.prestige, lines: string[] = [], old = p.rungs == null;
  let k = rungsPaid(s);
  (s.events ??= { active: [], past: [] }).tiersDone ??= tiersDoneAt(k);
  while (rungAt(k) <= p.held && k < RUNG_GUARD()) {
    const r = rungFor(s, k);
    (p.paidLog ??= [])[k] = { week: s.week, reward: rungReward(r) }; // the Ladder view's past rungs: the week and what it paid
    // D-1103 point 1604: the rung a new tier starts on keeps its reward for the tier's event (events/tiers.ts), queued for the weeks ahead
    const later = standingAt(k + 1).index + 1 > s.events.tiersDone!;
    const { where, paid } = later ? { where: ' (it comes with the new tier\'s event)', paid: { at: r.at, reward: rungReward(r), prize: r.prize, kind: r.kind, star: r.star, limit: limitAfter(k, s), later: true as const, detail: 'it comes with the new tier\'s event' } } : payRung(s, k, ev);
    const text = `Prestige ${r.at} reached: ${r.text}${where}${decorText(r)}. The manpower limit rises to ${Math.round(limitAfter(k, s) * 100) / 100}.`; // D-0815
    lines.push(text);
    ev.push({ t: 'prestige', held: p.held, inUse: 0, milestone: true, text, rung: paid });
    k++;
  }
  p.rungs = k;
  claimBoxes(s, ev, lines, old);
  return lines;
}
