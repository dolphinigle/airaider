// engine/roster/finds: rare finds and their reveal moment (D-0426 item 4: "RELICS and MATERIALS should be RARE drops and hence
// exciting", "HIGH STAR TICKETS are rare and exciting", "Each rare find gets a clear reveal"). A find is rare when it is a relic a
// Prestige prize pays, or a recruit, captive or relic at a high star (P.finds). The engine words a short headline
// ("A 4★ relic!") and pushes a `find` event beside the event that made it; both UIs show it (the CLI prints it framed, the GUI
// opens a reveal card) and read the thing itself by `ref` for its name and line as they stand now, so an AI name or flavor line
// that lands later shows there (the AI is optional flavor; the headline never waits on it).

import { P } from '../params';
import type { FindAt, FindKind, GameEvent, GameState, Merc, Relic, Ticket } from '../types';
import { starText } from '../text';
import { leanResultsText, leansText } from './tickets';
import { relicSummary, unitSummary } from './index';
import { whoText } from './pull';
import { valueStar } from './value';

const WORD: Record<FindKind, string> = { recruit: 'recruit', captive: 'captive', relic: 'relic' };
/** A star as a number for a headline and a rung's prize ("4★", "3½★"; the screens' ★★★★ rows stay for lists). */
export const starNum = (n: number): string => `${Math.floor(n)}${n % 1 ? '½' : ''}★`;

/** A rare Unknown (D-0426 item 4): one whose star (a unit's computed from its leans, D-0466; a relic ticket's own star) is P.finds.ticketStar or more. D-0808: a relic ticket is not rare by its kind. */
export const rareTicket = (t: Pick<Ticket, 'kind' | 'star'>): boolean => t.star >= P.finds.ticketStar;
/** A rare reveal (D-0426 item 4): a relic, recruit or captive whose star (a unit's best skill star, D-0464's readout; a relic's own) is P.finds.revealStar or more. */
export const rareReveal = (_kind: FindKind, star: number): boolean => star >= P.finds.revealStar; // D-0808, D-1178: a relic ticket by its star, as a unit

/** The engine's headline for a find: "A rare find: a 2★ relic Unknown!", "A 3½★ recruit!", "A Prestige prize: a 3★ relic!". */
export function findHeadline(at: FindAt, kind: FindKind, star: number): string {
  if (at === 'drop') return `A rare find: a ${starNum(star)} ${kind} Unknown!`;
  if (at === 'prize') return `A Prestige prize: a ${starNum(star)} ${kind}${kind === 'relic' ? '' : ' Unknown'}!`;
  return `A ${starNum(star)} ${WORD[kind]}!`;
}

/** Push a find's event: its headline, then `detail` (what it is, where it waits). */
export function pushFind(ev: GameEvent[], at: FindAt, kind: FindKind, star: number, ref: string, detail: string): void {
  const headline = findHeadline(at, kind, star);
  ev.push({ t: 'find', at, kind, star, ref, headline, detail, text: `*** ${headline.toUpperCase()} *** ${detail}` });
}

/** The rare Unknowns among some come home (the Reward screen's highlight, both UIs): each with its headline. */
export const rareDrops = (tickets: readonly Ticket[]): { ticket: Ticket; headline: string }[] =>
  tickets.filter(rareTicket).map(ticket => ({ ticket, headline: findHeadline('drop', ticket.kind, ticket.star) }));

/**
 * A find as it stands now, by its ref (both UIs' reveal card): its name and lines (summary, the AI's flavor line or the line the
 * Unknown carried), and where it waits. Null once it is gone (sold, revealed into something else, let go).
 */
export interface FindView {
  name: string; lines: string[]; where: string;
  // the thing itself, so the GUI draws it with its icons and star rows (the lines are the text UI's words)
  ticket?: Ticket; unit?: Merc; relic?: Relic;
}
export function findView(s: GameState, f: { kind: FindKind; ref: string }): FindView | null {
  const ro = s.roster;
  const t = ro.tickets.find(x => x.id === f.ref);
  // D-0466: a unit ticket's star is computed from its leans; a relic ticket's is its rarity, its value set where it dropped (relics.md section 1)
  if (t) return { name: t.text, lines: [t.kind === 'relic' ? `star ${starText(t.star)} (its rarity), Value ${starText(valueStar(t.value ?? 0))} (${t.value ?? 0} gold)` : `Lv ${t.level}, star ${starText(t.star)} from its leans`, `Leans: ${leansText(t.leans)}`], where: `Unknowns #${ro.tickets.indexOf(t) + 1}: meet or identify it`, ticket: t };
  const m = [...ro.met, ...ro.pens, ...ro.mercs, ...ro.thralls].find(x => x.id === f.ref);
  if (m) {
    const where = ro.met.includes(m) ? (m.captive ? 'just met: keep it in a pen, sell it or let it go' : 'just met: hire it or let it go') : ro.pens.includes(m) ? 'in the pens' : ro.thralls.includes(m) ? 'in the cells' : 'on the roster';
    return { name: m.name, lines: [unitSummary(m), `Who they are: ${whoText(m)}`, `Leans: ${leanResultsText(m.leans)}`, ...(m.backstory ? [m.backstory] : [])], where, unit: m };
  }
  const r = ro.relics.find(x => x.id === f.ref);
  if (r) return { name: `${r.name} ${starText(r.star)}`, lines: [relicSummary(r), ...(r.text ? [r.text] : [])], where: r.holder ? 'held' : 'Stock: give it to a unit on the Relic menu (the Reliquary)', relic: r };
  return null;
}
