// The Contracts Office board (D-0405, D-0409; design/requests.md): offers a week by the office tier (D-0644), each a Supply, a Merc loan, a Relic or a Captive
// buyer. State is plain JSON: the offers with their terms stamped when the board was dealt (terms never reset on acceptance,
// reassignment or reload), and a small tally of the week's takings for the history line.

import type { RelicType } from '../data/content';
import type { Drop } from './quest';

export type OfferKind = 'supply' | 'loan' | 'relic' | 'captive';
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
/**
 * D-0428 Captive buyer: a captive from the pens whose BASE `skill` is at least `level`, and that holds `cond` when one is asked
 * (a gender, a race or a trait, by name), leaves for good for a fixed `price`. D-0435: it stays on the board through week `until`
 * (P.contracts.captiveWeeks from the week dealt), so a captive can be trained toward it at the Training Pit.
 */
export interface CaptiveOffer extends OfferBase { kind: 'captive'; skill: string; level: number; cond: { kind: 'gender' | 'race' | 'trait'; value: string } | null; price: number; until: number }
export type Offer = SupplyOffer | LoanOffer | RelicOffer | CaptiveOffer;

export interface ContractsState {
  week: number;            // the week this board was dealt for (0: never)
  offers: Offer[];         // this week's board, in the order dealt (choice ids number them 1..); an open Captive buyer carried from an earlier week comes first (D-0435)
  /** The week's takings, for the history line: offers taken by kind and the gold they paid (a loan's fee counts when it resolves). */
  taken: { supply: number; loan: number; relic: number; captive: number; gold: number }; // captive: D-0428 (an old save's board gains it on load)
  /** Why the board is empty (no office, no Broker at work last week, dark), for both screens; '' when it holds offers. */
  closed: string;
}

export type ContractsCommand =
  | { t: 'offer'; offer: string; unit?: string; relic?: string } // accept: a Supply as is, a Merc loan with `unit`, a Relic buyer with `relic`, a Captive buyer with `unit` (the captive)
  | { t: 'declineOffer'; offer: string }
  | { t: 'cancelLoan'; offer: string };                          // take back an accepted Merc loan before End week

export type ContractsEvent = { t: 'contract'; offer: string; kind: OfferKind; gold: number; text: string };
