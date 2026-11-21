// engine/roster/finds: rare finds and their reveal moment (D-0426 item 4: "RELICS and MATERIALS should be RARE drops and hence
// exciting", "HIGH STAR TICKETS are rare and exciting", "Each rare find gets a clear reveal"). A find is rare when it is a Material
// (every one), a relic a Prestige prize pays, or a recruit or captive at a high star (P.finds). The engine words a short headline
// ("A 4★ Material!") and pushes a `find` event beside the event that made it; both UIs show it (the CLI prints it framed, the GUI
// opens a reveal card) and read the thing itself by `ref` for its name and line as they stand now, so an AI name or flavor line
// that lands later shows there (the AI is optional flavor; the headline never waits on it).

import { P } from '../params';
import type { FindAt, FindKind, GameEvent, GameState, Material, Merc, Relic, Ticket } from '../types';
import { starText } from '../text';
import { forgeOpen, materialSummary } from './forge';
import { leanResultsText, leansText } from './tickets';
import { relicSummary, unitSummary } from './index';
import { whoText } from './pull';
import { valueStar } from './value';

const WORD: Record<FindKind, string> = { recruit: 'recruit', captive: 'captive', material: 'Material', relic: 'relic' };
/** A star as a number for a headline and a rung's prize ("4★", "3½★"; the screens' ★★★★ rows stay for lists). */
export const starNum = (n: number): string => `${Math.floor(n)}${n % 1 ? '½' : ''}★`;

/** A rare Unknown (D-0426 item 4): one whose star (a unit's computed from its leans, D-0466; a Material's base star) is P.finds.ticketStar or more. D-0808: a Material is no longer rare by its kind (one every few weeks). */
export const rareTicket = (t: Pick<Ticket, 'kind' | 'star'>): boolean => t.star >= P.finds.ticketStar;
/** A rare reveal (D-0426 item 4): every relic, a Material, recruit or captive whose best skill star (D-0464's readout) is P.finds.revealStar or more. */
export const rareReveal = (kind: FindKind, star: number): boolean => kind === 'relic' || star >= P.finds.revealStar; // D-0808: a Material by its star, as a unit

/** The engine's headline for a find: "A rare find: a 2★ Material Unknown!", "A 3½★ recruit!", "A Prestige prize: a 3★ relic!". */
export function findHeadline(at: FindAt, kind: FindKind, star: number): string {
  if (at === 'drop') return `A rare find: a ${starNum(star)} ${kind === 'material' ? 'Material' : kind} Unknown!`;
  if (at === 'prize') return `A Prestige prize: a ${starNum(star)} ${kind === 'relic' ? 'relic' : `${kind} Unknown`}!`;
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
  ticket?: Ticket; unit?: Merc; material?: Material; relic?: Relic;
}
export function findView(s: GameState, f: { kind: FindKind; ref: string }): FindView | null {
  const ro = s.roster;
  const t = ro.tickets.find(x => x.id === f.ref);
  // D-0466: a unit ticket's star is computed from its leans; a Material's is its rarity, its value set where it dropped (relics.md section 1)
  if (t) return { name: t.text, lines: [t.kind === 'material' ? `star ${starText(t.star)} (its rarity), Value ${starText(valueStar(t.value ?? 0))} (${t.value ?? 0} gold)` : `Lv ${t.level}, star ${starText(t.star)} from its leans`, `Leans: ${leansText(t.leans)}`], where: `Unknowns #${ro.tickets.indexOf(t) + 1}: meet or identify it`, ticket: t };
  const m = [...ro.met, ...ro.pens, ...ro.mercs, ...ro.thralls].find(x => x.id === f.ref);
  if (m) {
    const where = ro.met.includes(m) ? (m.captive ? 'just met: keep it in a pen, sell it or let it go' : 'just met: hire it or let it go') : ro.pens.includes(m) ? 'in the pens' : ro.thralls.includes(m) ? 'in the cells' : 'on the roster';
    return { name: m.name, lines: [unitSummary(m), `Who they are: ${whoText(m)}`, `Leans: ${leanResultsText(m.leans)}`, ...(m.backstory ? [m.backstory] : [])], where, unit: m };
  }
  const g = ro.materials.find(x => x.id === f.ref);
  if (g) return { name: `${g.name} ${starText(g.star)}`, lines: [materialSummary(g), ...(g.text ? [g.text] : [])], where: forgeOpen(s) ? 'Materials: put it on the Forge with an order and a Forger' : 'Materials: forge it once the Forge is built (research it on the Prestige tab)', material: g };
  const r = ro.relics.find(x => x.id === f.ref);
  if (r) return { name: `${r.name} ${starText(r.star)}`, lines: [relicSummary(r), ...(r.text ? [r.text] : [])], where: r.slot ? 'placed' : 'Stock: place it in a slot that takes its Type', relic: r };
  return null;
}
