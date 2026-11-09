---
id: D-0478
title: "Opening start: 100 gold and 16 wood, the ladder's rung 0 at 30 Prestige"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0143, E-0144]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

BT-001/BT-005 want the first Prestige rung (the 3★ recruit, D-0366) "around week 2-3", reached by the player and never by the starting baseline; BT-002 wants Morale to matter early; the brief wants the first winter (weeks 9-11) felt but survivable. On the committed numbers (E-0139) the first rung came in weeks 4 4 10 9 11 5 7 11 (seeds 9-40: 3 of 32 in weeks 2-4) and Morale's median sat at -2 at week 12 on 4 of 8 seeds. E-0143's probe: wood, not Prestige, was the wall. The start's 9 wood paid the Library, the Farm and the water yield; the Mess Hall and the second Prestige building then waited on one Laborer splitting wood and water (seed 8: no Mess Hall by week 12, every merc Lv 1). The second Prestige building also waits on a Nature hand, which the Farm takes first. Balancer numbers in `P.start` and `P.prestige.ladder`, not a rule.

## Decision

`P.start.gold` 60 to 100, `P.start.stock.wood` 9 to 16, `P.prestige.ladder.first` 32 to 30 (rungs 30, 58, 70, 84, 98, 114 ...; the rest of the curve unchanged). design/balance.md ("Starting state", the ladder) and design/prestige.md ("Timing") carry the numbers.

## Consequences

E-0143 (16 weeks): first rung in weeks 2-4 on 7 of 8 tuning seeds (was 2) and 27 of 32 on seeds 9-40 (was 3), never week 1 (a lone Library holds 26-28 in weeks 1-4); the Mess Hall by week 4 on 8 of 8 (median 2); Morale median at weeks 10/12 1.7/1.7 (was 1.4/-1.6). E-0144 (8 x 120): rungs by week 120 sum 347 against 328 (median 43 against 40); the currency line passes on 8 of 8 seeds (top share 45-58%), the first time on this baseline; no Food or Drink leave; the first winter: Food stock at its start 4.8-16.5, 0-400 gold of Market goods in weeks 8-12, no hungry merc-week. BT-011 holds with it: the normal player is ahead of the ignoring one at week 120 on 8 of 8 seeds. Costs: the richer run puts more gold in hand (quest pay 1,030 against 799 a week; idle gold behind goods walls 2% to 7% of seed-weeks; E-0145) and takes more hard quests (63% of quests against 50%), so deaths rise from 1.7 to 2.5 per 100 weeks. Rejected with it: pens at build tier 1 (E-0144: currency line broken on 2 seeds, deaths 3.2 per 100 weeks).
