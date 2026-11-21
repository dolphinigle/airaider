---
id: D-1101
title: "Playtest 2: rung prices on the smoothed Prestige line (the jump levels, then smoothed), the Ladder names the next three manpower steps; the run's Skip waits on the week's report and Next week on next week's cards; an event's free Unknown draws at the board's hardest difficulty odds"
status: accepted
date: 2026-11-21
decided-by: designer
supersedes: []
amends: [D-1053, D-1095, D-1099]
superseded-by:
evidence: []
sources: []
---

## Context

The designer's NEW GAME playtest after E-0383 (D-1100), in T1.

## Decision

1. **The Prestige ladder's rung prices read the smoothed Prestige line.** The designer, verbatim: "the 20 -> 50 prestige gap is very noticable in the ladder, why?" / "there are some really weird ones too like 19 20 23 50 51???" / "and the ending gap? 168 -> 404 -> 1459 -> 4731???? wtf is that?" / "what is the logic behind these???" / "also looking at the ladder, the limit is 12??? i dont see any further limit increase in the prestige tier?" / (to Claude's proposal) "paper then propose first" / "ok sounds good."
   - The cause (Claude's, on paper): a rung's price was the Prestige the walkthrough holds the week it falls due (one every 3 weeks). In T1 the paper held Prestige flat through a level (D-1053), so two rungs fell in one level at one price and the second was pushed +1 (19, 20 / 50, 51 / 62, 63); 20 -> 50 is Lv 4's second Scribe (the Prestige staff rounded to whole mercs).
   - The rule: a rung's price is the rows' Prestige held at the jump levels Lv 1 / 6 / 11 / 16 / 21, linear in weeks between them (balance.md principle 12), a rung every 3 weeks: 12, 24, 36, 48, 61, 73, 83, 93, 103 ... 4,739. A rung still pays the week the real held reaches it, so in T1 several pay together where the Prestige held jumps (Lv 4's second Scribe: 24, 36 and 48 in week 7). R41 checks the pacing: no +1 twin, rungs paying together only at a step out of a T1 level.
   - 168 -> 404 -> 1459 -> 4731: the Ladder's rows end at the next manpower rung (168), then its box list shows the star boxes, one of each star at the jump levels (D-1099 point 4), so a tier apart. The limit keeps rising past 12 (14 at 211 ... 34 at 4,722): the Ladder now names the next three manpower steps (both UIs).
2. **The run's Skip waits on the week's report; the report's Next week waits on next week.** The designer, verbatim: "the quest should DISABLE skipping until at least the "end of week" report is done. then similarly end of week disable next week until the net week is written." Skip is disabled while the week's report call is unanswered (✍ on the button); Next week is disabled while next week's quest cards are unanswered. With the AI off neither waits; a failed call keeps its fallback, so it never stays shut. Replaces D-1100 point 6's indicator-only Skip.
3. **An event's free Unknown draws its star at the odds of the hardest quest the board deals now** (easy in T1: Common or Uncommon, 1★ to 2★; medium, hard, nightmare as the War Room opens them), the loot's own odds by difficulty, not the Inn's (D-1095, D-1099 point 5: no cap by tier). The designer, verbatim: "can you do a quick balancing on events, just quick and dirty since itll be redone later. in particular, i just got a ticket with guaranteed 4.5 star on intimidation from an event, that seems too OP for starting out (im still in T1)". Claude's quick reading; events are redone later.
4. **The end-of-week report has a merc's comment when the level its Morale supports fell this week.** The designer, verbatim: "end of week: add comment when a merc level is lowered to due morale dropping low". A report note of its own (ranked just under a level-up and a rare find, above a held merc), with its stock lines; the AI writes it as the other notes.

## Consequences

- balance.md: R41's rule and check (point 1), R86 (point 3). `params.ts` rungs, box rungs and prize boxes re-applied; the WP golden regenerated; fixture games moved (goods breakdown week 21, the r5 checks on seeds 2, 4, 5).
- Seen on the way (a little benching while the designer plays): the auto-player's company empties by week 20-25 on 2-3 of 6 seeds, on main as on this build (its known collapse: mercs leave from week 12). Not a balance number; the auto-player debug waits (NOW.md).
