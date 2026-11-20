// The Contracts Office board (D-0405, D-0409; design/requests.md): offers a week by the office tier (D-0644), each a Supply, a Merc loan or a Relic
// buyer; and the Broker's Hall's requests (D-1094 points 25 to 35; design/captives.md section 4). State is plain JSON: the offers with their terms stamped when the board was dealt (terms never reset on acceptance,
// reassignment or reload), and a small tally of the week's takings for the history line.

import type { RelicType } from '../data/content';
import type { Drop } from './quest';

export type OfferKind = 'supply' | 'loan' | 'relic';
/** open: on the board; accepted: a Merc loan waiting for End week (the merc is away); done: resolved; declined: turned down. */
export type OfferStatus = 'open' | 'accepted' | 'done' | 'declined';

interface OfferBase {
  id: string;
  kind: OfferKind;
  status: OfferStatus;
  client: string;          // the engine's client name (the AI may rewrite it later; none is asked for yet)
  text: string;            // the ask as one line, written when the offer is dealt
  result?: string;         // once done: what happened (the report line)
  // D-1097 point 14 ("for quests and all requests, should just make half of it to be gold, then the other half is given to the LOOT engine"):
  // a request's pay, stamped when dealt: half its price in gold, the other half a loot pull (its things and the rest in gold); absent on a loan
  pay?: { gold: number; drops: Drop[] };
}
/** Supply: deliver `qty` of a good from home stock for `price` gold (above the good's value, below the Market's buy price). */
export interface SupplyOffer extends OfferBase { kind: 'supply'; good: string; qty: number; price: number }
/** Merc loan: a merc whose BASE `skill` is at least `level` is away the whole week; paid `fee` gold at End week and `xp` skill XP in that skill. */
export interface LoanOffer extends OfferBase { kind: 'loan'; skill: string; level: number; fee: number; xp: number; unit?: string }
/** Relic buyer: a relic of `type` at `star` or better leaves for good for a fixed `price`. */
export interface RelicOffer extends OfferBase { kind: 'relic'; type: RelicType; star: number; price: number }
export type Offer = SupplyOffer | LoanOffer | RelicOffer;

export interface ContractsState {
  week: number;            // the week this board was dealt for (0: never)
  offers: Offer[];         // this week's board, in the order dealt (choice ids number them 1..)
  /** The week's takings, for the history line: offers taken by kind and the gold they paid (a loan's fee counts when it resolves). */
  taken: { supply: number; loan: number; relic: number; gold: number };
  /** Why the board is empty (no office, dark), for both screens; '' when it holds offers. */
  closed: string;
}

export type ContractsCommand =
  | { t: 'offer'; offer: string; unit?: string; relic?: string } // accept: a Supply as is, a Merc loan with `unit`, a Relic buyer with `relic`
  | { t: 'declineOffer'; offer: string }
  | { t: 'cancelLoan'; offer: string }                           // take back an accepted Merc loan before End week
  // the Broker's Hall (contracts/broker.ts)
  | { t: 'brokerFill'; request: string; unit: string }           // sell a captive from the pens to a request
  | { t: 'brokerReroll'; request: string }                       // pay P.broker.reroll gold: a new request comes next week
  | { t: 'brokerLevel'; level: number }                          // the asked-level slider (new requests ask and pay at this row)
  | { t: 'brokerLean'; kind: string };                           // reward targeting (tier 2): tick or untick a loot row its requests lean to

export type ContractsEvent = { t: 'contract'; offer: string; kind: OfferKind | 'captive'; gold: number; text: string }; // captive: a Broker's Hall sale

// ------------------------------------------------------------ the Broker's Hall (D-1094 points 25 to 35; design/captives.md section 4)

export type RequestDifficulty = 'easy' | 'medium' | 'hard' | 'nightmare';
/** One asked skill at a level (never Intimidation, D-1096 point 22). */
export interface BrokerAsk { skill: string; level: number }
/**
 * A captive request: a captive from the pens holding every asked skill at its level (and the trait, hard and up) leaves for good. It pays the
 * captive's full price plus a bonus: the asked part at the budget (the ask's training XP x the difficulty's multiplier x (1 + the Hall's
 * Effectiveness)), the rest of the captive at its full price (D-1094 point 25). The budget is paid half gold, half loot, stamped when dealt
 * (D-1097 point 14); the rest of the captive's price in gold at the sale (Claude's). It stands through week `until` (its training weeks x the leeway).
 */
export interface CaptiveRequest {
  id: string;
  kind: 'captive';
  status: 'open' | 'done' | 'rerolled';
  difficulty: RequestDifficulty;
  level: number;           // the slider's row L it asks and pays at (D-1096 point 53)
  asks: BrokerAsk[];       // easy one skill at L; medium + a second at about 2/3 L; nightmare + a third (L, L, 2/3 L)
  trait: { kind: string; value: string } | null; // hard and nightmare: one trait (D-1094 point 28)
  askXp: number;           // the ask's training XP: Obedience to L and each asked skill from Lv 1, 1 gold an XP
  budget: number;          // gold: askXp x P.broker.mult[difficulty] x (1 + the Hall's Effectiveness), when dealt
  weeks: number;           // the training weeks at its row (two lessons back to back below Lv 11, side by side from Lv 11)
  until: number;           // the last week it stands
  pay: { gold: number; drops: Drop[] }; // the budget, half gold, half a loot pull (stamped)
  client: string;
  text: string;
  result?: string;
}
/** Agent 3 adds the relic request (relics.md section 6) to this union. */
export type BrokerRequest = CaptiveRequest;
export interface BrokerState {
  level: number;           // the slider's asked level (P.broker.minLevel up to the highest merc level)
  requests: BrokerRequest[]; // the board, in place order; a request stands until filled, rerolled (gone next week) or out of weeks
  lean: string[];          // reward targeting: the loot rows its requests lean to (tier 2, as the War Room's)
  taken: { captive: number; gold: number }; // this week's sales, for the history line
}
