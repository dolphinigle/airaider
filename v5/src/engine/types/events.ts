// Weekly events (D-0406, design/events.md): the state the director keeps. The event tables are code (events/data.ts); state holds
// only ids and what happened, so a save is plain JSON and the rules read the table by id.

/** One event in force this week. `note`: what a one-shot event did when it was dealt (the free recruit, goods, Unknown, the Caravan's ticket). */
export interface ActiveEvent { id: string; week: number; note?: string }

/** A past event, for the director's cooldowns and spacing. `target` is what it bends (a building, a need, `quest`, `market` …). */
export interface PastEvent { week: number; id: string; target: string; good: boolean }

export interface EventsState {
  active: ActiveEvent[];   // this week's events (empty in weeks 1-2 and on a quiet week); replaced when the next week begins
  past: PastEvent[];       // the last events dealt (trimmed to P.events.keepWeeks)
  keysDone?: string[];     // D-0603: the key events already fired (once a game; absent on an old save: none)
}
