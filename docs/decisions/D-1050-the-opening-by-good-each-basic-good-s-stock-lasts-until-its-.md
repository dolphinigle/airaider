---
id: D-1050
title: "The opening by good: each basic good's stock lasts until its maker stands; the quest's goods part feeds the company, so the auto-player quests every week"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1044, D-1045, D-1049]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

Round 4's opening (D-1049) treated the producers' work as interchangeable across the basic goods and the quest's goods part as arriving every week. Seed 3's 24-week fixture collapsed: the vegetables were gone in week 2, no Farm made any yet, and the auto-player kept its makers home instead of questing, so no goods part and no gold came in; by week 25 every merc had left.

## Decision

1. The walkthrough models the basic goods by maker (`WALK_MAKERS`, the walkthrough's plan): the Work Yard (water, wood) from the start, each need's maker with its need building in `WALK_ORDER` (the Farm at Lv 1, the Hunter's Lodge at Lv 3, the Tailor at Lv 5). The producers split over the makers standing, a maker's work over its goods; the squad's goods part arrives at the expected odds, spread by draw; the purchases' goods part is wood. The opening holds each good's T1 shortfall: 2.1 vegetables, 6.8 water, 36.9 wood, no herbs, no linen.
2. The auto-player's round-1 habit of skipping the quest to keep a maker home is removed: with the 1x part paid in goods a sensible player quests every week.

3. **The row holds the designer's targets and the engine follows it** (the coordinator's rule): D-1044's squad step (`SQUAD_FIGHTER_LEVEL`, a second fighter at Lv 3, a patch to pass a run) is superseded: the engine's step is derived from the row's squad (squad 2 from Lv 2: a second fighter at Lv 2), and the tunable is deleted.
4. **Side incomes count from the level the walkthrough buys the Contracts Office** (`WALK_OFFICE`, the walkthrough's plan: Lv 2, after the Library and the Mess Hall); before it the progress is the quest's surplus alone (0.8 WP at Lv 1). The opening gold re-derives from that: 235.

## Consequences

Seed 3 no longer collapses; the lag it showed (the row's squad and side incomes against the engine's squad step and no early office) is closed by points 3 and 4.
