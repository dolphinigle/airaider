// The Crafting desk (D-0403, D-0409; design/crafting.md): Materials on a shelf, the week's client requests, the bench, the labour
// queue. State is plain JSON. The group tables (elements, request types, qualities, traits) are data in engine/craft/data.ts.

/** D-0403: the three Material groups. Each has its own elements, Materials, shelf and Market stock. */
export type CraftGroup = 'Pieces' | 'Goods' | 'Inspirations';

/** One quality on a Material (stars 1 to 3), separate from the group's elements (D-0403 §2). */
export interface CraftQuality { q: string; star: number }

/**
 * A Material (D-0403 §2): one element (amount 1 to 3), a base star (1 to 5; becomes the Craftsmanship, never rerolled), 0 to 3
 * qualities, 0 or 1 trait. `known` false: it arrived unidentified (a quest drop); its qualities and trait are rolled when the
 * engine identifies it (no player choice), and until then it cannot go on the bench.
 */
export interface CraftMat {
  id: string;              // mt<n> (newId; the number is unique across everything the game makes)
  group: CraftGroup;
  element: string;
  amount: number;
  star: number;
  quals: CraftQuality[];
  trait: string | null;
  known: boolean;
}

/** A client request (D-0403 §3): exact element amounts, an optional quality bonus or required trait. `taken`: queued as a craft. */
export interface CraftRequest {
  id: string;
  group: CraftGroup;
  type: string;            // weapon, book, potion ...: only picks the skill that is tested
  skill: string;
  tier: 1 | 2 | 3;         // the hardest-request gate follows the best BASE skill among the Artisans (P.craft.tierLevels)
  need: Record<string, number>; // element -> exact amount (1 or 2 elements)
  points: number;          // the sum of the amounts
  bonus: { q: string; min: number } | null; // a quality whose average star over the picks must reach `min`
  trait: string | null;    // a trait the set must include (turns that trait's penalty into the requirement)
  client: string;
  text: string;            // the ask as one line, written when the request is dealt
  status: 'open' | 'taken';
}

/** A craft in the labour queue: Materials are spent, the pay is stamped, the Artisans' work points finish it, week by week if need be. */
export interface CraftJob {
  id: string;
  group: CraftGroup;
  type: string;
  skill: string;
  client: string;
  request: string;         // the request's id (it reopens if the craft is cancelled the same week)
  mats: CraftMat[];        // the picks (returned to the shelf on cancel)
  craftsmanship: number;   // the average effective star
  bonusMet: boolean;
  pay: number;             // gold on delivery, stamped when queued
  labour: number;          // WP of Artisan work it needs
  done: number;            // WP given so far
  week: number;            // the week it was queued
  text: string;
}

export interface CraftOffer { mat: CraftMat; price: number }

export interface CraftState {
  week: number;            // the week the board was dealt for (0: never)
  opened: boolean;         // the Hall was built and its first shelf, board and stall dealt
  tab: CraftGroup;         // the open wing on the desk
  shelf: CraftMat[];       // Materials on hand, every wing
  market: CraftOffer[];    // this week's Market stall of Materials, every wing
  orbsForSale: number;     // reroll orbs the Market still sells this week
  buys: number;            // Materials bought this week
  orbs: number;            // reroll orbs owned (the currency bought at the Market, D-0403 §5)
  requests: CraftRequest[]; // this week's board, every open wing (choice ids number them by their id)
  bench: { request: string | null; picks: string[] }; // the request being worked and the Material ids picked (up to P.craft.picks)
  queue: CraftJob[];       // crafts waiting for labour, oldest first
  /** The week's takings, for the history line: crafts delivered and the gold they paid. */
  taken: { crafts: number; gold: number };
  closed: string;          // why the desk offers nothing ('' when it does), for both screens
}

export type CraftCommand =
  | { t: 'craftTab'; group: CraftGroup }
  | { t: 'craftSelect'; request: string }
  | { t: 'craftPick'; mat: string }                 // toggle a Material on the bench
  | { t: 'craftClear' }
  | { t: 'craftSuggest' }                           // fill the bench with the best exact set from the shelf
  | { t: 'craftReroll'; mat: string }               // redraw a picked Material's qualities (one orb; PoE risk, no keep)
  | { t: 'craftMake' }                              // queue the craft: Materials spent, labour to come
  | { t: 'craftCancel'; job: string }               // take a queued craft back (its Materials return)
  | { t: 'craftBuy'; mat: string }                  // buy a Material from the Market's stall
  | { t: 'craftOrb' }                               // buy a reroll orb at the Market
  | { t: 'craftSell'; mat: string }                 // sell a shelf Material
  | { t: 'craftIdentify' };                         // identify every unidentified Material (engine-dealt, D-0403 §2)

export type CraftEvent = { t: 'craft'; kind: 'queued' | 'delivered' | 'rerolled' | 'bought' | 'sold' | 'dropped' | 'identified'; text: string; gold?: number };
