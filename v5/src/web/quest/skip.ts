// D-1103 point 1210 (the designer: "in quest, clicking the screen on non cobat scene should allow players to "skip". e.g. say dialogue,
// clicking should close it early. just take care not to make accidental double clicks bad"; "click should also work on things like skill
// checks" / "it doesnt work in combat is all"): a click on the quest stage ends the beat playing now, outside fights; in Click mode it also
// answers the click before a fight or a claim ("the auto vs click on quests -- click should be entire screen click not a tiny button?").
// Pure: tests read it.

/** No click skips within this many real ms after the last skip or after a beat started: a double click's second click never skips the
 *  beat its first one brought on, and a beat that has just appeared is never skipped unseen. */
export const SKIP_GUARD_MS = 400;

export interface SkipNow {
  now: number;       // the click's time (performance.now() ms)
  beatAt: number;    // when the beat playing now started (the stage's or the overlay's, the later)
  skipAt: number;    // when the last click skipped a beat
  fighting: boolean; // a fight is on: it keeps its own controls (a click on a foe opens its card)
  held: boolean;     // paused, a card open, the boss's intro up (it closes on its own click), Skip pressed, or the quest over
}

/** Whether a click on the stage may end the beat playing now (or answer the click before a fight or a claim). */
export const maySkip = (o: SkipNow): boolean =>
  !o.fighting && !o.held && o.now - o.beatAt >= SKIP_GUARD_MS && o.now - o.skipAt >= SKIP_GUARD_MS;

/** What on the quest screen does its own thing when clicked, so a click on it never also skips: buttons, tabs, the cards, the log, the bars. */
export const NO_SKIP = 'button, a, input, select, textarea, label, [role="button"], [role="tab"], [role="dialog"], [data-noskip], .qp-top, .qp-bottom, .k-layer';
