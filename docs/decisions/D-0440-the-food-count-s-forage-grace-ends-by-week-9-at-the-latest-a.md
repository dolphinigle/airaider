---
id: D-0440
title: "The Food count's forage grace ends by week 9 at the latest, and a Feast Day's free Food does not start it (amends D-0439 item 2)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0439 item 2 ("the count starts the first week the Mess Hall feeds a merc in full")
amends: [D-0439]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0105]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0439 item 2 started the Food leave count (D-0426 item 1, "a merc whose Food is not served leaves") the first week the Mess Hall fed a merc in full, so a Mess Hall built before the Farm was no trap. A review of stage S6 found two holes. First, the grace never ended for a base that stays short: short Food is shared out evenly, so nobody is ever fed in full, and a Mess Hall whose Server is never staffed has no basket at all. With no Mess Hall, nothing counted either. Food was then never a requirement. Second, a Feast Day (D-0406, Food met free) counts as fed, so it started the count on a base with no food at all, and from the next week the roster drained one merc a week.

## Decision

1. **The forage grace is bounded in time.** Food counts toward leaving from the first week the Mess Hall feeds a merc in full **from stock**, or from game week `P.food.countBy` (9, the first winter's first week; D-0426 "the first halt lands early to jumpstart the opening"), whichever comes first. This holds whether or not the Mess Hall stands or is staffed. With no Mess Hall nobody is served, so every merc is short. `base.fedSince` records the week the count began. `foodCounts` also reads the week, so the plan-phase warnings and the auto-player's Server habit switch on in week `countBy` itself.
2. **A Feast Day does not start the count.** A week whose Food is met free (`needFree(s, 'Food')`) is still a fed week for a count that has already started: it resets a streak. It never sets `base.fedSince`.
3. **The player sees the grace's end.** While the grace lasts, the Week plan in both UIs carries "Food counts from week 9 (sooner, the first week the Mess Hall feeds a merc in full): from then a merc short of Food 3 weeks in a row leaves" from week 1. End week's label carries it from `P.calendar.forecastWeeks` weeks before (week 5, with the winter's forecast).

`P.food.countBy` is a placeholder for the balance pass. Old saves need no migration: there is no new state, and the hunger counts still start at 0.

## Consequences

- E-0105 re-run: on seed 4 (gold-starved, with no Mess Hall until week 11) one merc now leaves in the first winter (week 11) and one more in week 15. The other five seeds are unchanged at 0. The ladder now bites a slow opening. Whether the auto-player should save for the Mess Hall and Farm before week 9, or whether the grace should run longer, is for the balance pass.

## Options considered

- **A grace counted from the Mess Hall's build week** (`graceWeeks` after it): rejected as the only bound, because a base that never builds the Mess Hall would never count. A single game-week bound covers every case, and a feed from stock still starts the count sooner.
- **Pass a "fed from stock" flag out of consumeNeeds:** this is the same as testing `needFree(s, 'Food')`, because a free Food week makes every merc's basket free. The read is the smaller change.
