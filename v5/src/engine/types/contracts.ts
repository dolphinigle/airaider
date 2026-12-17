// The Contracts Office board (D-0405, D-0409; design/requests.md): offers a week by the office tier (D-0644), each a Supply or a Merc loan
// (D-1178: no relic buyer or relic request); and the Broker's Hall's captive requests (D-1094 points 25 to 35; design/captives.md section 4). State is plain JSON: the offers with their terms stamped when the board was dealt (terms never reset on acceptance,
// reassignment or reload), and a small tally of the week's takings for the history line.

import type { RelicType } from '../data/content';
import type { Drop } from './quest';
import type { DealFaction } from './factions';

export type OfferKind = 'supply' | 'loan' | 'captive' | 'relic';
/** open: on the board; accepted: a Merc loan waiting for End week (the merc is away); done: resolved; declined: turned down. */
export type OfferStatus = 'open' | 'accepted' | 'done' | 'declined';

interface OfferBase {
  id: string;
  dealt?: number;          // D-1103 point 1179: the week it was dealt (its NEW mark that week)
  kind: OfferKind;
  status: OfferStatus;
  client: string;          // the engine's client name (the AI may rewrite it later; none is asked for yet)
  text: string;            // the ask as one line, written when the offer is dealt
  result?: string;         // once done: what happened (the report line)
  until?: number;          // D-1103 point 1120: the last week it stands on the board (P.contracts.weeks from the week dealt)
  // D-1097 point 14 ("for quests and all requests, should just make half of it to be gold, then the other half is given to the LOOT engine"):
  // a request's pay, stamped when dealt: half its price in gold, the other half a loot pull (its things and the rest in gold); absent on a loan
  pay?: { gold: number; drops: Drop[] };
  // D-1124: a faction request's faction, envoy and free favour (absent: "No faction"). Its pay is what it takes in gold plus its surplus S as
  // a pull from the faction's loot table (`pay`, a loan's too), stamped when dealt
  faction?: DealFaction;
}
/** Supply: deliver `qty` of a good from home stock for `price` gold (above the good's value, below the Market's buy price). */
export interface SupplyOffer extends OfferBase { kind: 'supply'; good: string; qty: number; price: number }
/** Merc loan: a merc whose BASE `skill` is at least `level` is away the whole week; paid `fee` gold at End week and `xp` skill XP in that skill. */
/** D-1177: `target` the row's Effectiveness the fee was priced at; `over` the gold the merc sent adds over the asked level's week (its own week at
 *  its BASE level in the skill), set when it is accepted, taken off when it is cancelled. */
export interface LoanOffer extends OfferBase { kind: 'loan'; skill: string; level: number; fee: number; xp: number; unit?: string; target?: number; over?: number }
/**
 * D-1137: a faction's captive sale (an intelligence event's, D-1103 point 390): a captive from the pens holding `skill` at `level` or more and
 * the `trait` (its race, a trait or its background), sold for good: paid the captive's price in gold at the sale, plus `pay` (the surplus S
 * as a pull from the faction's table, stamped when dealt). One-off: it stands one week like any offer.
 */
export interface CaptiveOffer extends OfferBase { kind: 'captive'; skill: string; level: number; trait: { kind: 'race' | 'background' | 'trait'; value: string; of: string } } // of: the trait's kind on a unit (its picture)
/** D-1137: a faction's relic request (a trade event's, D-1103 point 391): any relic of the Type `relicType` (D-1237: Style is cut; the Type
 *  is the relic's flavour left to ask by), sold for good at its price plus `pay`. */
export interface RelicOffer extends OfferBase { kind: 'relic'; relicType: RelicType }
export type Offer = SupplyOffer | LoanOffer | CaptiveOffer | RelicOffer;

export interface ContractsState {
  week: number;            // the week this board was dealt for (0: never)
  offers: Offer[];         // this week's board, in the order dealt (choice ids number them 1..)
  /** The week's takings, for the history line: offers taken by kind and the gold they paid (a loan's fee counts when it resolves). */
  taken: { supply: number; loan: number; gold: number; captive?: number; relic?: number }; // captive, relic: a faction's sales (D-1137)
  /** Why the board is empty (no office, dark), for both screens; '' when it holds offers. */
  closed: string;
}

export type ContractsCommand =
  | { t: 'offer'; offer: string; unit?: string; relic?: string } // accept: a Supply as is, a Merc loan or a captive sale with `unit`, a faction's relic request with `relic`
  | { t: 'declineOffer'; offer: string }
  | { t: 'cancelLoan'; offer: string }                           // take back an accepted Merc loan before End week
  // the Broker's Hall (contracts/broker.ts; FT-109)
  | { t: 'brokerFill'; request: string; unit: string }           // hand a fully trained captive to a side quest
  | { t: 'brokerReroll'; request: string }                       // pay P.contracts.reroll gold: a new side quest comes next week
  | { t: 'brokerAim'; request: string; unit: string | null }     // train and fulfill: the captive goes first and is handed over once trained (null: stop)
  | { t: 'brokerMark'; unit: string; mark: 'train' | 'sell' | 'hold' } // a captive's mark: train only, train then sell, do not train
  | { t: 'brokerFirst'; unit: string };                          // put a captive first in the queue (again: back to its place)

export type ContractsEvent = { t: 'contract'; offer: string; kind: OfferKind | 'captive' | 'relic'; gold: number; unit?: string; text: string }; // captive: a Broker's Hall sale, relic: a faction's (D-1137); unit: the captive sold (D-1121)

// ------------------------------------------------------------ the Broker's Hall (FT-109, D-1103 points 1659-1686; design/captives.md "The rework")

/**
 * A side quest (captive request), under the Contracts Office's rules: a fully trained captive holding `skill` at `star` or more (and the
 * trait, a harder one) leaves for good; it pays the captive's price x P.broker.mult (x harderMult, harder) + `bonus`, the Contracts Office's
 * surplus S at the board's level, stamped when dealt. It stands through week `until`.
 */
export interface CaptiveRequest {
  id: string;
  dealt?: number;          // D-1103 point 1179: the week it was dealt (its NEW mark that week)
  kind: 'captive';
  status: 'open' | 'done' | 'rerolled';
  harder: boolean;         // asks a trait too, and pays P.broker.harderMult
  skill: string;           // the asked skill (never Intimidation, D-1096 point 22)
  star: number;            // its least star
  trait: { kind: string; value: string } | null; // a harder one's trait: a race, a gender or a trait's name
  bonus: number;           // gold: the Contracts Office's S at the board's level when dealt
  until: number;           // the last week it stands
  unit?: string;           // train and fulfill: the captive trained first for it and handed over when trained (point 1669)
  faction?: DealFaction;   // D-1103 point 1180: a faction's side quest (the Embassy built, the faction dealing), its free favour paid when filled
  client: string;
  text: string;
  result?: string;
}
export type BrokerRequest = CaptiveRequest;
export interface BrokerState {
  requests: BrokerRequest[]; // the board, in place order; a side quest stands until filled, rerolled (gone next week) or out of weeks
  first: string[];         // captives put first in the queue, in order (point 1669: "you can PRIORITIZE certain captives")
  taken: { captive: number; gold: number }; // this week's sales, for the history line
}
