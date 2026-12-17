// D-1121 (design/memories.artifact.html, D-1103 points 336-338, 449, 464-466): the company's one long list of what happened (the chronicle).
// A merc's memories are this list filtered to the entries that name it. No text is stored but `line`: the kinds table's templates
// (engine/chronicle) write every sentence, the same in both UIs. In v5 nothing reads the list but the screens that show it.

import type { Difficulty } from './quest';

/** A participant: `who` it happened to them, `with` they were there. */
export interface MemoryPerson { id: string; role: 'who' | 'with' }

/**
 * What an entry is about, if anything (a quest, its boss, a skill, a wound, a find, where a unit came from or how it went): the facts
 * the template reads. `ref` an id or a key (a quest id, a skill name, an injury kind, a ticket source, a leave cause); `name` the thing's
 * own name as it stood (a quest's title, a boss's or a wound's name: a quest leaves the board, so the name is kept); `star` its star.
 */
export interface MemoryAbout { ref?: string; name?: string; star?: number; difficulty?: Difficulty; foe?: string } // D-1186: `foe` a quest's enemy type (the epithet table's Nightmare row)

/** One entry of the chronicle (the page's "One entry"). */
export interface Memory {
  week: number;
  kind: string;            // a row of MEMORY_KINDS (engine/chronicle): adding a kind is adding a row
  people: MemoryPerson[];
  all?: string[];          // "the whole company": every merc and thrall in it that week, stored once (the screens say "the whole company")
  place?: string;          // a LOCATION's id (data/locations' dir), if any
  about?: MemoryAbout;
  line?: string;           // free text: the `moment` kind always, an event's own line; the only stored text
  rarity: number;          // a tier of the rarity table (loot/table RARITY): 0 Common .. 12 Mythic++
}

/** D-1121 (point 465): a unit that went keeps a small card, so every entry's id resolves: who it was and how and when it went. */
export interface GoneCard {
  id: string; name: string; week: number;
  cause: 'dismissed' | 'released' | 'hunger' | 'thirst' | 'sold' | 'escaped'; // D-1127: 'escaped', a captive or thrall whose escape attempt was not stopped // D-0426: 'hunger', a merc who left over Food; D-0449: 'thirst', over Drink (not deaths, D-1112); D-1121: 'sold', a thrall or a captive from the pens
  was: 'merc' | 'thrall' | 'captive';
  race: string;            // its race trait's name
  art: string | null;      // its portrait (roster's artKey); null when it has none
  star: number;            // its best skill star as it went (roster's unitStar)
  joined: number;          // the week it joined (hired, kept or converted)
}
