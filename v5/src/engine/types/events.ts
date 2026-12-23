// Events and conditions (D-0406, D-1126; docs/design/events.artifact.html): the state the director and the posters keep. The event and
// condition tables are code (events/data.ts); state holds ids and what happened, so a save is plain JSON and the rules read the tables.
//
// Two mechanisms (D-1103 point 472). A CONDITION is a buff or debuff in force for some weeks; the one list the player reads is
// events/conditions.ts `conditions(s)`: the conditions the week's director and milestone events spawned (read off `active` and `past`
// with their table rows, so the same one again refreshes), the other systems' conditions (`conds`), the calendar's winter and the
// factions' running relation events. An EVENT happens on one week (`log`): a star, a class, a poster, its words, what it spawned and gave.

/** One director or milestone event that happened this week. `note`: what a one-shot gift gave when it was dealt (the recruits, goods, a ticket). */
export interface ActiveEvent { id: string; week: number; note?: string; who?: string } // who: D-1127, a mood event's race or gender (A Holy Day, The Dread Hum)

/** A director event that happened (or is planned ahead, `ahead`), for the director's cooldowns and spacing. `target` is what it bends. */
export interface PastEvent { week: number; id: string; target: string; good: boolean }

/** D-1126: a condition another system spawned (events/conditions.ts spawnCondition): a row of CONDITIONS by id, in force weeks `week` to `to`. */
export interface Condition { id: string; week: number; to: number; target?: string; source?: string }

/** D-1126 (D-1103 points 468, 470): how loudly an event shows. A headline pops up as the week opens and leads the paper; news is an item in the paper; a notice a line in its "In the company" column. */
export type EventClass = 'headline' | 'news' | 'notice';
/** D-1126: who posted an event, each on its own clock. */
export type Poster = 'director' | 'calendar' | 'milestone' | 'relations' | 'factions' | 'company' | 'threats'; // D-1127: 'threats', the raid clock and the debtors

/**
 * D-1126: one event that happened (the paper's and the calendar's source). `paper` the week whose paper carries it (the week it was
 * posted in for an event of a week's start, else the next week's); `about` a Rumour's foretold event and its week; `conds` the conditions
 * it spawned (CONDITIONS ids); `gave` what it gave in words; `flavor` and `comment` the words written ahead (the AI's; with the AI off, the
 * templates); `start` posted at a week's start (its memory is written once the week is adopted, events/post.ts rememberStart).
 */
export interface PostedEvent {
  id: string; week: number; paper: number; poster: Poster; class: EventClass; star: number;
  title: string; line: string; good?: boolean;
  conds?: string[]; gave?: string; people?: string[]; faction?: string;
  gaves?: string[]; // D-1103 point 1558: a list event's `gave` row by row (its effects drawn as chips with the goods' pictures)
  room?: string; // D-1103 point 1297: the moment of the week's place at the fort (a building's room, or 'outdoors'); none: on a quest
  deals?: string[];        // the work it put on the board (quest ids; part 2's threats)
  about?: { event: string; week: number };
  flavor?: string; comment?: { unit: string; line: string; face?: string }; // D-1187: the line the week report's call wrote ahead (its face), else the template
  start?: boolean; memory?: boolean; review?: string[];
  pic?: string; // D-1103 point 1540: a list event's picture, its id and take ('BU-006-t3'; img/events/<pic>.webp)
  fact?: string; // D-1103 point 1636: a list event's facts whole, for the AI; `line` is one telling of it
  why?: string; // D-1103 point 1573: a list event's triggers in words, the cast filled ('winter · Ana is a southerner')
}

export interface EventsState {
  active: ActiveEvent[];   // this week's director and milestone events (empty on a quiet week); replaced when the next week begins
  past: PastEvent[];       // the director's events that happened (trimmed to P.events.keepWeeks)
  keysDone: string[];      // D-0603: the key events (milestones) already fired (once a game)
  ahead?: PastEvent[];     // D-1126: the director's draw ahead (P.events.leadWeeks): the weeks to come, hidden but for their rumours
  drawn?: number;          // D-1126: the last week the director has drawn
  conds?: Condition[];     // D-1126: the conditions other systems spawned (spawnCondition)
  log?: PostedEvent[];     // D-1126: the events posted (the paper's; trimmed to P.events.keepWeeks)
  escapeLast?: number;     // D-1103 points 1089, 1790: the week the last escape was dealt (the log keeps only P.events.keepWeeks, too short for the gap)
  raidNext?: number;       // D-1127: the bandits' raid clock, the week of the next raid (set once raids first run: the Prestige held at P.threats.raidFromHeld or a faction below 0 favour, D-1153)
  raidedDue?: { kind: 'raid' | 'debt'; raiders?: string; faction?: string; take: number; lost: boolean; card: string; pic?: string }[]; // the designer 2026-12-17: a raid left or lost lands as next week's event
  raidedNow?: { taken: number; points: number }[]; // the raids told on this week's paper, their gold and Raided still to land when the week opens (events/threats.ts openThreats)
  listDue?: { id: string; week: number; b: { A?: string; B?: string; faction?: string; other?: string } }; // D-1103 point 1549: the list event dealt this week, its rows still to apply when the week opens
  listPast?: { id: string; week: number }[]; // D-1103 point 1540: the list's events dealt (its repeat rule), trimmed to P.events.listRepeat.high
  queue: string[];         // D-1103 point 1604: the must-happen events waiting, first first ('key.inn', 'tier.8'); one fires a week
  tiersDone: number;       // ... the highest Prestige tier whose event is queued or done
  mustDue?: { id: string; week: number }; // ... this week's, its gift still to give when the week opens
  solo?: Record<string, number>; // D-1127: each merc's last solo moment's week (P.moments.soloGapWeeks)
}

/** D-1127 (D-1103 points 481-487): a threat card's facts: what it is, its deadline (the last week it stands, also Quest.stands), the debtor's
 *  faction or the escaping unit (its name kept: the card outlives a sale). */
export interface QuestThreat { kind: 'raid' | 'debt' | 'escape'; due: number; faction?: string; unit?: string; name?: string; raiders?: string } // raiders: D-1103 point 1594, a raid's foe type
