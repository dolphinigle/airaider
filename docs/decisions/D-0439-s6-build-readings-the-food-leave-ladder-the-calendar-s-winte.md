---
id: D-0439
title: "S6 build readings: the Food leave ladder, the calendar's winter halt and the auto-player's winter habits (D-0426 items 1 to 3)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0105]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage S6 builds D-0426 items 1 to 3 (the designer's rulings): a merc whose Food is not served leaves, a calendar halts food production in some weeks, and the auto-player prepares for it. D-0426 gives Claude's proposals (a Hungry thought, a warning, leaving on the 3rd short week; a 12-week year; the first winter around weeks 9 to 11, forecast from about week 5; food does not spoil; the Market's food dearer in winter) and leaves "the ladder, its length and who goes first" to the balancer and the engine. These are the engine's readings of what the decision leaves open. Every number is a placeholder in `P.food` and `P.calendar` (params.ts) for the balance pass; the player's habits are `HABITS` knobs in policy.ts.

## Decision

**Food leave (mercs.md "Food leave", loop.md rule 14; roster/hunger.ts):**
1. **Short** means a merc ate less than `P.food.fedShare` (1: all) of its Food basket's food goods this week (D-0426's "any fully fed week resets"). Each food item counts its equal share (an item's share never moves, base.md "Shortage"); a Food item whose good is not food (Woodenware, Pottery) is not eaten and not counted; a need met free (D-0406 Feast Day) is fed; no Food basket (the Mess Hall not serving) or no access to any food good is short.
2. **The count starts** the first week the Mess Hall feeds a merc in full (`base.fedSince`). Before that the mercs forage: D-0307's Morale penalty only. Without it a Mess Hall built before the Farm (the opening's usual order) lost a merc by week 4 on the first seed tried.
3. **The ladder:** `P.food.leaveAt` 3. A streak of 1 is the Hungry thought, `leaveAt - 1` the warning ("will leave next week"), `leaveAt` leaves. At most `P.food.leavePerWeek` 1 leaves a week: the longest streak first, ties the lowest level, then roster order; the others stay warned and go in the weeks after if still short.
4. **Leaving** is the dismissal path (`removeUnit(s, id, 'hunger', ev)`): its Job, room, lessons and loan go; its equipped relic returns to the stock (a room relic stays with the room's slot); `roster.fallen` cause `'hunger'`, event `leave`, tally `leave`, a report line "X LEFT: Food was short 3 weeks in a row"; never a death.
5. **Warnings before End week** read this week's projection (`previewWeek`'s new `fed`): End week's label and preview and the Week plan say whether the week "looks short" or "looks fed" (quest drops unknown).

**The calendar (base.md "Calendar"; calendar.ts):**
6. A 12-week year of four 3-week seasons; game week 1 is the year's week 2, so winters are weeks 9 to 11, 21 to 23, …; `s.calendar.startAt` is stamped at a new game so a save keeps its seasons through a later params change.
7. **The halt:** in a winter week the Farm, the Pasture and the Hunter's Lodge (`P.calendar.haltBuildings`) make none of their food goods (stock.ts's Food group); their work goes to their other ticked goods (flax, flowers); the Kitchen's recipes from stock go on. The Work Yard makes no food, so the task's "Farm/Work Yard" reads as the food gatherers.
8. **The forecast** shows `P.calendar.forecastWeeks` 4 ahead (week 5 for the first winter) on the top bar, the CLI header, End week and the Week plan, and names the winter while it lasts.
9. **The Market** prices food goods ×`P.calendar.winterFoodMult` 2 when it restocks at the start of a winter week.
10. **Events (D-0406):** in a winter week no output event lands on a halt building (no double halt, no wasted Bumper Harvest); Hungry Week and Feast Day may still be dealt (a drain is not a halt).

**Old saves:** `upgradeSave` stamps `s.calendar` from the params; no merc has a hunger count and `base.fedSince` is set by the next fed week, so no merc leaves in the first loaded weeks; the migration note names the week's season and the next winter.

**The auto-player (policy.ts):** the Mess Hall's Server ranks `HABITS.foodSlot` 99 once Food counts (above the Prestige hold, 98: before, the only Cook stayed at the Library and every merc went hungry); short Food is shared to the hungriest first and an empty Food good comes off every basket while another Food good is stocked (the old access habit starved the same low-ranked mercs every week); `HABITS.winterAhead` 6 weeks before a winter a halted food good's make-until target, tick and Farm hand aim at its use to the winter's end × `HABITS.winterMargin` 1.5; a Food good eaten faster than made gets one more hand (a slot copy at 86), and a food pinch (short of the winter stockpile, or eaten faster than made) pushes the food maker's slot copy and the Market past the goal's saving; in a winter week a halt building's food goods no longer hold its hands (they go where work counts); `foodAct` buys a short Food good at the Market before anything else, keeping a week's wages.

## Consequences

- E-0105: seeds 1 to 6, 40 weeks, AI off: no merc leaves over Food through three winters; Food stock the week before the first winter 0 to 20.5 (median 10.5), the second 16.4 to 36.9 (median 18.5); seed 5 came within a week (a streak of 2).
- The balancer owns `P.food`, `P.calendar` and the habits; the designer's playtest judges whether the first winter bites enough.
- Not built here: D-0426 item 4 (rare gated drops), the other-need seasonal hazards (item 2's later widening).

## Options considered

- **Food counts from the Mess Hall's build** (simplest): rejected, the opening builds the Mess Hall before the Farm and lost mercs by week 4.
- **Everyone at the leave step leaves together:** rejected, a shared shortfall would empty the roster in one week; one a week keeps the order meaningful.
- **"Fed" as any Food served** (D-0307's penalty test): rejected, a crumb shared to everyone would never count as short, so stockpiling would not matter.
