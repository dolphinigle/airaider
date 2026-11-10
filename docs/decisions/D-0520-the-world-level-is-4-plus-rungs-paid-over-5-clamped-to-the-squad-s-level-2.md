---
id: D-0520
title: The world level is round(4 + rungs paid / 5), clamped to the squad's fighting level +-2 (the size for D-0507 item 1; the engine stage builds it)
status: superseded
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by: D-0521
evidence: [E-0175]
sources: []
---

## Context

D-0507 item 1 (the designer: "world level sounds good"): the quest board's level follows the base's progress, not the strongest squad's level; "the sizes are the balancer's", and the replay mock comes before the engine. Fable's sketch was world = rungs paid / 2.5, clamped to the squad's fighting level +-4, cards at world -1 / world / world +1. E-0175 replayed the competent auto-player's boards (tuning seeds 1-8 x 120, 1-3 x 240) under that sketch and two alternatives, with each card's odds played out by the engine at its new level:

- rungs / 2.5 (+-4) outruns the squad by 2-4 levels from week 61: a card worth taking (60%+) in 56% / 43% of weeks 61-120 and 19-40% after, the best card under 40% for up to 109 weeks running on 6 of 8 seeds, quest pay 10-55% of today's. rungs / 2 spirals from week 31, weeks / 8 from week 91.
- The cause: rungs grow about linearly (0.24 a week) while the squad's fighting level flattens after week 60 (9-11 at week 60, 14-15 at week 240), and a quest level is a cliff in the played-out odds (one level over the squad's costs 50-90 points), so a world over the squad makes the board untakeable, not tense.
- world = round(4 + rungs / 5), clamped +-2, follows the competent squad on average (squad - world -0.9..+0.6 by band): pay 87-106% of today's, the best card under 40% at most 2 weeks running, the hard share 17-61%, the easy card under 70% in 2-22% of weeks.

## Decision

1. **The world level** = round(4 + rungs paid / 5), clamped to [squad's fighting level - 2, squad's fighting level + 2] and to levels 1..25 (`squadLevel`, the strongest squad of the board's size, as today). Two numbers in params.ts (`quest.worldBase` 4, `quest.worldPerRung` 0.2) and one (`quest.worldClamp` 2).
2. **The cards** sit at world -1 / world / world +1 (`quest.levelOffset` easy -1, medium 0, hard +1 on the world level, replacing today's -1 / +1 / +1 on the squad's level). `difficultyThreat` and `sizeThreat` stay.
3. Fable's rungs / 2.5 +-4 is not built (it spirals in the mock). No grace weeks, no other rule.
4. This stage changes no engine code: the engine stage builds items 1-2, benches them with feedback (8 x 120 on 1-8 against E-0166: deaths, rungs within 10%, the take share and pay by band) and regenerates the WP golden for it.

## Consequences

- A seed ahead on Prestige meets a board a level over its squad (fewer sure hards, more weeks on the easy card); a squad that outgrew its base meets an easier, poorer board. The odds the player takes stay high (84-93%): the pressure shows as fewer takeable cards and lower pay, not as tense odds.
- Fable's pass line "taken odds vary over 20 points between bands" is dropped for the engine stage: a competent chooser only takes cards it likely wins and card odds are bimodal (E-0102), so the take share, pay and hard share by band are the lines to read.
- quests.md "Quest level follows the strongest squad's fighting level" changes when the engine stage lands, not now.
