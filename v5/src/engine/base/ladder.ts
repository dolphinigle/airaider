// engine/base/ladder: the Prestige ladder (D-0363, D-0364, D-0366, D-0367; D-0426 item 4, the carrot ladder): the visible goal. Each
// rung is a Prestige HELD level; reaching it pays a one-time reward. Rung 0 pays a 3★ recruit Unknown (the opening's bait, D-0366);
// after it small frequent rungs (gold, goods) and, every few rungs, a big prize at a known milestone: a relic, a captive, a recruit,
// at 3★ and rising (D-0426: "the big prizes (a 3-star+ ticket, a relic) land at known milestones; quests give the small frequent
// rewards"; no Material, D-0366: materials stay a later chase, D-0443). Held is never accumulated and a rung is paid once (the
// claimed count only grows), so a fall in held takes nothing back. The numbers (spacing, quantities, stars, the cycle) are the balancer's: P.prestige.ladder; the cycle is prestige.md's.

import { P } from '../params';
import { goodValue } from './tree';
import type { GameEvent, GameState, RungPaid } from '../types';
import { newTicket, pensOpen, prepareUnit, prizeRelic, promiseLean, pushFind, starNum, ticketShown } from '../roster';
import { tally } from '../util';
import { starText } from '../text';

export type RungKind = 'recruit' | 'captive' | 'relic' | 'gold' | 'goods';
export interface Rung {
  index: number; at: number; kind: RungKind;
  amount: number;          // gold, or goods units (WP before rungFor names the good)
  star: number;            // a ticket's quality (a unit's promised lean star), a relic's Material star; 0 for gold and goods
  good?: string;           // the goods rung's good
  prize: boolean;          // D-0426 item 4: a big prize (rung 0 and every `prize` place in the cycle)
  text: string;            // what it pays, for the screens and the report
  note?: string;           // why it pays this now (a gated prize's fallback), shown with the next rung only
}

/** Rung k's Prestige level: first + linear k + quad k² (+ afterFirst from rung 1), rounded. */
export const rungAt = (k: number): number => {
  const L = P.prestige.ladder;
  return k === 0 ? L.first : Math.max(1, Math.round((L.first + L.linear * k + L.quad * k * k + L.afterFirst) / L.round) * L.round);
};

/** How many prize rungs come before rung k (k ≥ 1) in the cycle: the next prize's place in P.prestige.ladder.prizes. */
function prizesBefore(k: number): number {
  const c = P.prestige.ladder.cycle, per = c.filter(x => x === 'prize').length, i = k - 1;
  return Math.floor(i / c.length) * per + c.slice(0, i % c.length).filter(x => x === 'prize').length;
}

const ticketText = (kind: string, star: number): string => `a ${starNum(star)} ${kind} Unknown`;

/** Rung k (0 is the first): its Prestige level and its reward, before the base's state decides a gated prize or the goods. */
export function rung(k: number): Rung {
  const L = P.prestige.ladder, at = rungAt(k), index = k;
  if (k === 0) return { index, at, kind: 'recruit', amount: 1, star: L.firstStar, prize: true, text: ticketText('recruit', L.firstStar) };
  const slot = L.cycle[(k - 1) % L.cycle.length]!;
  if (slot === 'gold') { const n = L.gold[0] + L.gold[1] * k; return { index, at, kind: 'gold', amount: n, star: 0, prize: false, text: `${n} gold` }; }
  if (slot === 'goods') { const n = L.goods[0] + L.goods[1] * k; return { index, at, kind: 'goods', amount: n, star: 0, good: 'wood', prize: false, text: `${n} wood` }; }
  const n = prizesBefore(k), kind = L.prizes[n % L.prizes.length]!;
  const star = Math.min(L.prizeStarMax, L.prizeStar + L.prizeStarStep * Math.floor(n / L.prizes.length));
  // D-0799: the first relic prize opens every merc's own relic slot, and says so
  const opens = kind === 'relic' && k === firstRelicRung() ? ' (it opens every merc\'s own relic slot)' : '';
  return { index, at, kind, amount: 1, star, prize: true, text: kind === 'relic' ? `a ${starNum(star)} relic${opens}` : ticketText(kind, star) };
}

/** D-0799: the first ladder rung that pays a relic (the first prize rung whose prize is a relic); -1 if the ladder pays none. */
export function firstRelicRung(): number {
  const L = P.prestige.ladder, per = L.cycle.filter(x => x === 'prize').length;
  if (!per || !L.prizes.includes('relic')) return -1;
  for (let k = 1; k < 1 + L.cycle.length * L.prizes.length; k++) if (L.cycle[(k - 1) % L.cycle.length] === 'prize' && L.prizes[prizesBefore(k) % L.prizes.length] === 'relic') return k;
  return -1;
}
/** D-0799 (designer: "merc relic slot ... should open with the prestige one that gives free relic"): the equipped slots are open once that rung is paid. */
export const equipOpen = (s: GameState): boolean => { const k = firstRelicRung(); return k >= 0 && rungsPaid(s) > k; };
/** D-0799: the Prestige held at which the equipped slots open (the first relic prize's rung), for both UIs' lines. */
export const equipOpensAt = (): number => rungAt(Math.max(0, firstRelicRung()));

/**
 * Rung k as it pays in this game now. D-0428 (Claude's reading, BT-011): a captive Unknown needs the pens, so while no Captives'
 * Yard stands a captive prize pays a recruit Unknown at its star. A goods rung pays its WP in the build
 * material of the base's next cost rung (P.base.costMaterials at its top tier: wood, then planks or stone, then iron or clay,
 * whichever it holds less of), whole units at the good's value (goodValue, D-0800).
 */
export function rungFor(s: GameState, k: number): Rung {
  const r = rung(k);
  if (r.kind === 'captive' && !pensOpen(s)) return { ...r, kind: 'recruit', text: ticketText('recruit', r.star), note: 'a captive one once the pens stand' };
  if (r.kind === 'goods') {
    const mats = P.base.costMaterials, top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
    const opts = mats[Math.min(mats.length - 1, top)]!, good = [...opts].sort((a, b) => (s.stock[a] ?? 0) - (s.stock[b] ?? 0))[0]!;
    const qty = Math.max(1, Math.round(r.amount / goodValue(good))); // D-0800: its WP at the one value
    return { ...r, amount: qty, good, text: `${qty} ${good}` };
  }
  return r;
}

/** Rungs already paid (a save from before the ladder counts those at or under its held level as paid, silently). */
export function rungsPaid(s: GameState): number {
  const p = s.base.prestige;
  if (p.rungs == null) { let k = 0; while (rungAt(k) <= p.held && k < 200) k++; return k; }
  return p.rungs;
}

/** D-0629: the company's standing at `rungs` rungs paid: its name, its place (0 the lowest) and how high it is in words (no digits:
 *  the report prompt says it). The names and bands are P.prestige.standings. */
export interface Standing { name: string; index: number; height: string }
export function standingAt(rungs: number): Standing {
  const t = P.prestige.standings;
  let i = 0;
  while (i + 1 < t.length && rungs >= t[i + 1]![0]) i++;
  const q = i / Math.max(1, t.length - 1);
  return { name: t[i]![1], index: i, height: q < 0.25 ? 'one of the lowest' : q < 0.55 ? 'a middling one' : q < 0.8 ? 'a high one' : 'among the highest' };
}
export const standingOf = (s: GameState): Standing => standingAt(rungsPaid(s));

export interface RungView { at: number; reward: string; left: number; prize: boolean; manpower: number; limit: number } // D-0815: what it adds to the manpower limit, and the limit after it
/** D-0815: the overall manpower limit once rung k (0-based) is paid: base + perRung x (k + 1). */
export const limitAfter = (k: number): number => P.prestige.manpower.base + P.prestige.manpower.perRung * (k + 1);
/** D-0815: the words a rung's line carries beside its prize: "+0.4 manpower limit". */
export const manpowerWords = (): string => `+${Math.round(P.prestige.manpower.perRung * 100) / 100} manpower limit`;
/**
 * The next rung and how far held is from it, and (D-0426 item 4) the next big prize when the next rung is a small one: the top
 * bar and the header (both UIs) show what each pays.
 */
export function nextRung(s: GameState): RungView & { held: number; next: RungView | null } {
  const held = s.base.prestige.held, k = rungsPaid(s), view = (r: Rung): RungView => ({ at: r.at, reward: r.note ? `${r.text} (${r.note})` : r.text, left: Math.max(0, r.at - held), prize: r.prize, manpower: P.prestige.manpower.perRung, limit: limitAfter(r.index) });
  const r = rungFor(s, k);
  let j = k + 1;
  while (!r.prize && !rung(j).prize && j < k + 50) j++;
  return { ...view(r), held, next: r.prize ? null : view(rungFor(s, j)) };
}

/** The roster's median level: a prize ticket's and relic's level (the Market's wares' level, roster's restockMarket). */
const medianLevel = (s: GameState): number => { const xs = s.roster.mercs.map(m => m.level).sort((a, b) => a - b); return xs.length ? xs[Math.floor(xs.length / 2)]! : 1; };

/** Step 3b, after the recount: pay every rung held now reaches (a big jump pays each rung it crosses, in order). */
export function claimRungs(s: GameState, ev: GameEvent[]): string[] {
  const p = s.base.prestige, lines: string[] = [];
  let k = rungsPaid(s);
  while (rungAt(k) <= p.held && k < 200) {
    const r = rungFor(s, k);
    let where = '', find: (() => void) | null = null;
    const paid: RungPaid = { at: r.at, reward: r.text, prize: r.prize, kind: r.kind, star: r.star, ...(r.good ? { good: r.good } : {}), limit: limitAfter(k) }; // D-0593: the popup's display; D-0815: the new manpower limit
    if (r.kind === 'gold') s.gold += r.amount;
    else if (r.kind === 'goods') s.stock[r.good!] = (s.stock[r.good!] ?? 0) + r.amount;
    else if (r.kind === 'relic') {
      // D-0799: the relic that opens the mercs' own slots is dealt a Type one of them asks for, so it has a place to go
      const x = prizeRelic(s, r.star, medianLevel(s), k === firstRelicRung() ? s.roster.mercs.flatMap(m => m.equipAsk) : undefined);
      where = ` (see Stock): ${x.name}, a ${x.type}, Craftsmanship ${starText(x.craftsmanship)}`;
      Object.assign(paid, { type: x.type, detail: `${x.name}, a ${x.type}, Craftsmanship ${starText(x.craftsmanship)}: place it from Stock` });
      find = () => pushFind(ev, 'prize', 'relic', r.star, x.id, `${x.name}, a ${x.type} (Craftsmanship ${starText(x.craftsmanship)}): place it from Stock.`);
    } else {
      // roster's promiseLean (Claude's reading of D-0464 item 3 with D-0466): a "3★ recruit" prize carries a Guaranteed 3★ skill lean, so its
      // computed star is at least the rung's; the rest of its leans are dealt at that quality as any ticket's
      const t = newTicket(s, r.kind, r.star, medianLevel(s), 'prestige', [promiseLean(s.rng, r.star)]);
      s.roster.tickets.push(t);
      prepareUnit(s, t); // D-0721 part 3: the recruit rolled now, its AI calls asked
      tally(s, 'unknown');
      where = ' (see Unknowns)';
      paid.detail = `Lv ${t.level}: reveal it on Unknowns`;
      if (r.prize) find = () => pushFind(ev, 'prize', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}): reveal it on Unknowns.`);
    }
    const text = `Prestige ${r.at} reached: ${r.text}${where}. The manpower limit rises to ${Math.round(limitAfter(k) * 100) / 100}.`; // D-0815
    lines.push(text);
    ev.push({ t: 'prestige', held: p.held, inUse: 0, milestone: true, text, rung: paid });
    find?.();
    k++;
  }
  p.rungs = k;
  return lines;
}
