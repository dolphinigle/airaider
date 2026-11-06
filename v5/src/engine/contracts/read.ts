// engine/contracts/read.ts: what the other systems read from the Contracts Office board (no state change, no other imports,
// so base, quest and week can import it without a cycle; the pattern of events/read.ts).

import type { GameState, LoanOffer, Offer } from '../types';

export const OFFICE = 'Contracts Office';

/** The Merc loans accepted for this week (the merc is away at End week; the offer resolves then). */
export const loansOf = (s: GameState): LoanOffer[] =>
  (s.contracts?.offers ?? []).filter((o): o is LoanOffer => o.kind === 'loan' && o.status === 'accepted' && !!o.unit);
/** Ids of the mercs on loan this week: away the whole week, their home Job idle (D-0405). */
export const loanedOut = (s: GameState): string[] => loansOf(s).map(o => o.unit!);
export const isLoaned = (s: GameState, unit: string): boolean => loanedOut(s).includes(unit);
/** Everyone away from home as the plan stands: the planned squad (as picked so far) and the mercs on loan. The squad alone is `s.quest.plan.squad`. */
export const awayIds = (s: GameState): string[] => [...s.quest.plan.squad, ...loanedOut(s).filter(u => !s.quest.plan.squad.includes(u))];

export const offerById = (s: GameState, id: string): Offer | undefined => s.contracts?.offers.find(o => o.id === id);

/** A unit leaves (death, dismissal, sale): its accepted loan goes back on the board, unaccepted. */
export function dropLoans(s: GameState, unit: string): void {
  for (const o of loansOf(s)) if (o.unit === unit) { o.status = 'open'; delete o.unit; }
}
