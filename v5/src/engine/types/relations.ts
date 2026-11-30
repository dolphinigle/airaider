// D-1123 (design/relationships.artifact.html; D-1103 points 431-450, 491-492): relationships and the Morale moodlets.
// The chain is chemistry → opinion → status (point 435). Chemistry is never stored (traits, statuses and a hashed spark). Opinion is a fixed
// part (family, romance, looks, manner) plus the pair's opinion moodlets, each ±6 fading over 24 weeks. Family is read off one tree.

/** A Morale moodlet on a merc (point 434): points (P.moodlets), the week it was given and its length; `weeks` 0 is "while" (its writer keeps or drops it). */
export interface Moodlet { kind: string; points: number; week: number; weeks: number }

/** Point 436: a unit's orientation, rolled once (a field beside the traits: it has no attribute and no icon). */
export type Orientation = 'Straight' | 'Bisexual' | 'Gay' | 'Asexual';

/** Point 435: a couple's step, or a past one. */
export type Romance = 'lovers' | 'engaged' | 'married' | 'exLovers' | 'exSpouses';

/** Where an interaction happened (point 441): on the week's quest, sharing a building, or a random pairing at the base. */
export type Where = 'quest' | 'building' | 'base';

/** One interaction (point 492's pair moment): good or bad on the pair's chemistry, where, and the quest's title or the building's name. */
export interface Interaction { week: number; a: string; b: string; good: boolean; where: Where; at?: string }

/**
 * One pair of mercs (ids sorted, key `a|b`). `ops`: the opinion moodlets as [week, ±points]; `status`: the friendship rank (3 Best friend,
 * 2 Good friend, 1 Friend, 0 none, −1 Rival, −2 Nemesis); the romance and its guards; the last interaction (the card's chip).
 */
export interface PairState {
  a: string; b: string;
  ops: [number, number][];
  status: number;
  romance?: Romance;
  since?: number;          // the week the couple (or the exes) began
  high?: number;           // lovers: weeks in a row above the engagement line
  wedding?: number;        // engaged: the wedding's week
  trouble?: boolean;       // "A couple in trouble" posted for this fall under the break-up line
  madeUp?: boolean;        // exes back together once already
  last?: Interaction;
}

/** A person on the family tree: a unit (its id; name and gender read off the unit or its card) or off-screen kin (a name and a gender). */
export interface KinPerson { id: string; parents: string[]; unit: boolean; name?: string; gender?: string; strand?: string } // D-1186: an off-screen person's name and strand, dealt by engine/names

/** A status change's notice (the Events page's rows): kind, star, the class it posts as, its line and the people it names. */
export interface RelNotice { week: number; kind: string; star: number; class: 'notice' | 'news' | 'headline'; text: string; people: string[] }

export interface RelationsState {
  pairs: Record<string, PairState>;
  kin: Record<string, KinPerson>;   // the one family tree (point 448): every person by id
  kinNext: number;                  // the off-screen kin's id counter (its own, so s.nextId is untouched)
  brokeUp: Record<string, number>;  // a unit's last break-up week (the 24-week no-romance guard)
  week: Interaction[];              // this week's interactions (the events system picks the moment of the week from them)
  notices: RelNotice[];             // posted since the last report: the next report's "In the company" lines
}
