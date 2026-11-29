// The Contracts Office board (D-0405, D-0409; design/requests.md): offers a week by the office tier (D-0644), each a Supply or a Merc loan
// (the Relic buyer went to the Broker's Hall's relic request, D-1096 point 8); and the Broker's Hall's requests (D-1094 points 25 to 35; design/captives.md section 4). State is plain JSON: the offers with their terms stamped when the board was dealt (terms never reset on acceptance,
// reassignment or reload), and a small tally of the week's takings for the history line.

import type { RelicType } from '../data/content';
import type { Drop } from './quest';
import type { DealFaction } from './factions';

export type OfferKind = 'supply' | 'loan' | 'captive' | 'relic';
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
/** D-1137: a faction's relic request (a trade event's, D-1103 point 391): any relic with the Style quality `style`, sold for good at its price plus `pay`. */
export interface RelicOffer extends OfferBase { kind: 'relic'; style: string }
export type Offer = SupplyOffer | LoanOffer | CaptiveOffer | RelicOffer;

export interface ContractsState {
  week: number;            // the week this board was dealt for (0: never)
  offers: Offer[];         // this week's board, in the order dealt (choice ids number them 1..)
  /** The week's takings, for the history line: offers taken by kind and the gold they paid (a loan's fee counts when it resolves). */
  taken: { supply: number; loan: number; gold: number; captive?: number; relic?: number };
  /** Why the board is empty (no office, dark), for both screens; '' when it holds offers. */
  closed: string;
}

export type ContractsCommand =
  | { t: 'offer'; offer: string; unit?: string; relic?: string } // accept: a Supply as is, a Merc loan or a captive sale with `unit`, a relic request with `relic`
  | { t: 'declineOffer'; offer: string }
  | { t: 'cancelLoan'; offer: string }                           // take back an accepted Merc loan before End week
  // the Broker's Hall (contracts/broker.ts)
  | { t: 'brokerFill'; request: string; unit: string }           // sell a captive from the pens to a request
  | { t: 'brokerReroll'; request: string }                       // pay P.broker.reroll gold: a new request comes next week
  | { t: 'brokerLevel'; level: number }                          // the asked-level slider (new requests ask and pay at this row)
  | { t: 'brokerLean'; kind: string }                            // reward targeting (tier 2): tick or untick a loot row its requests lean to
  | { t: 'relicMenu'; type?: RelicType; difficulty?: RequestDifficulty; star?: number } // the relic request's "looking for" menu (a change: a new request next week)
  | { t: 'relicFill'; relic: string };                            // sell a relic to the standing relic request

export type ContractsEvent = { t: 'contract'; offer: string; kind: OfferKind | 'captive' | 'relic'; gold: number; unit?: string; text: string }; // captive, relic: a Broker's Hall sale; unit: the captive sold (D-1121)

// ------------------------------------------------------------ the Broker's Hall (D-1094 points 25 to 35; design/captives.md section 4)

export type RequestDifficulty = 'easy' | 'medium' | 'hard' | 'nightmare';
/** One asked skill at a level (never Intimidation, D-1096 point 22). */
export interface BrokerAsk { skill: string; level: number }
/**
 * A captive request: a captive from the pens holding every asked skill at its level (and the trait, hard and up) leaves for good. It pays the
 * captive's full price plus a bonus: the asked part at the budget (the ask's training XP x the difficulty's multiplier x (1 + the Hall's
 * Effectiveness)), the rest of the captive at its full price (D-1094 point 25). The budget is paid its difficulty's gold share in gold, the rest as loot (D-1100), stamped when dealt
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
  pay: { gold: number; drops: Drop[] }; // the budget: its gold share in gold, the rest a loot pull (stamped, D-1100)
  client: string;
  text: string;
  result?: string;
}
export type BrokerRequest = CaptiveRequest;
/** One asked quality of a relic request: the relic holds it at any star (Claude's). */
export interface RelicAsk { group: string; value: string }
/**
 * relics.md section 6 (D-1096 points 15, 17, 18, 36, 49, 53): the Hall's one relic request, set by its "looking for" menu: a relic of `type`
 * whose Value is at least `star` (the slider's row; Claude's reading of the rarity slider), easy; medium + one quality; hard + one trait;
 * nightmare + a second quality. It pays the relic's whole price x P.broker.relicMult[difficulty] x (1 + the Hall's Effectiveness): the row's
 * part (`budget`, the least relic that fills it) stamped when dealt, its gold share in gold, the rest loot (D-1097 point 14, D-1100); the relic's price over the row,
 * at the same multiplier, in gold at the sale (Claude's). It stands until filled.
 */
export interface RelicRequest {
  id: string;
  status: 'open' | 'done';
  week: number;            // the week it was dealt
  type: RelicType;
  difficulty: RequestDifficulty;
  star: number;            // the asked Value star (1 to 5): its row of the key table
  qualities: RelicAsk[];   // medium one, nightmare two
  trait: string | null;    // hard and nightmare: one relic trait
  rowPrice: number;        // the least price that fills it: the 1★ base price + the Value row's value (P.relic.valueRows)
  mult: number;            // P.broker.relicMult[difficulty] x (1 + the Hall's Effectiveness), when dealt
  budget: number;          // rowPrice x mult (gold), stamped
  pay: { gold: number; drops: Drop[] }; // the budget: its gold share in gold, the rest a loot pull (stamped, D-1100)
  client: string;
  text: string;
  result?: string;
}
/** The relic request's "looking for" menu (relics.md section 6): what the next request asks. */
export interface RelicMenu { type: RelicType; difficulty: RequestDifficulty; star: number }
export interface BrokerState {
  level: number;           // the slider's asked level (P.broker.minLevel up to the highest merc level)
  requests: BrokerRequest[]; // the board, in place order; a request stands until filled, rerolled (gone next week) or out of weeks
  lean: string[];          // reward targeting: the loot rows its requests lean to (tier 2, as the War Room's)
  taken: { captive: number; relic?: number; gold: number }; // this week's sales, for the history line
  menu?: RelicMenu;        // the relic request's menu (absent: the first Type, easy, 1★)
  relic?: RelicRequest | null; // the one relic request (relics.md section 6): dealt while the Forge stands; it stands until filled
}
