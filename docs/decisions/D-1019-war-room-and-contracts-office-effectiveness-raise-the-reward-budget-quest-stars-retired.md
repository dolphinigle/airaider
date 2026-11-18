---
id: D-1019
title: The War Room's and the Contracts Office's Effectiveness raise their reward budgets; quest stars are retired
status: accepted
date: 2026-11-18
decided-by: designer
supersedes: []
amends: [D-0477, D-0639, D-0405]
superseded-by:
evidence: []
sources: []
---

## Context

The balance walkthrough derived the quest reward budget from the key table: (mercs × merc WP at the threat's level + the balanced pack's items) × the difficulty's multiplier (docs/design/balance.md section 3 step 3). It also derived the side incomes as a peg on the quest surplus (balance-numbers.md).

Two things in the game did not fit that formula:
- **War Room output** raised the odds of a 2★ or 3★ quest (D-0477, D-0639). A star made the card pay +40% (`P.quest.budgetPerStar`).
- **The Broker's output** scaled what the Contracts Office's offers pay (`P.contracts.payPerWp`, `payCap`).

## Decision

The designer, verbatim:
- "war room effectiveness should be change to nicrease the reward budget instead -- as usual the value for things should be derived."
- "same with contract office, effectiveness should incraese reward budget too. ok both tables look ok, i think i can work with that"
- "i think we can retier starred quests?" "they seems to have no purpose" "and was not in our formula"

1. **The War Room.** The War Room is the squad's building, so its Effectiveness is the squad's Effectiveness. The quest budget reads mercs × BASE WP × (1 + the War Room's Effectiveness), with the items and the multiplier as before.
   - Its target is the key table's Effectiveness row.
   - Its sources are its tier steps, gold levels and relic; it has no toggles.
   - Nothing is counted twice: a squad never takes a production building's Effectiveness.
2. **The Contracts Office.** Its Effectiveness scales the side-income budget: each offer's surplus S × (1 + the office's Effectiveness) ÷ (1 + the row's target).
   - An office at its target pays the table's numbers.
   - This replaces the Broker-output pay factor. The Broker keeps its WP-to-gold work.
3. **Quest stars are retired.** No starred quests, no star roll and no star budget step:
   - `budgetPerStar`, `warRoomStarPerTier` and `warRoomEffPerStep` go;
   - so does `starFoeFactor`;
   - so does the star on the quest card.

   The War Room's tier steps keep their other unlocks: the board ladder (D-1006) and the Squads of three.

## Consequences

- docs/design/quests.md ("Board quality via the star", "Board star roll") and base.md's War Room line need rewriting to this. requests.md does too, for the Broker's pay factor.
- The engine change belongs to balance pass 1, built with the derived numbers.
- Board quality is now only the level, and the budget through the War Room's Effectiveness.
