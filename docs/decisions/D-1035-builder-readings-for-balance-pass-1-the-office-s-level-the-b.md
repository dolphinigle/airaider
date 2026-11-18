---
id: D-1035
title: Builder readings for balance pass 1: the office's level, the Broker's gold, item upkeep by tier, the rung table
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-0991, D-0996]
superseded-by:
evidence: []
sources: []
---

## Context

Balance pass 1 (E-0376) builds D-1019 (the War Room's and the Contracts Office's Effectiveness raise their reward budgets, quest stars retired), D-1025, D-1027, D-1028 and the Prestige ladder as an outside bonus. Building them left five points the rulings and balance-numbers.md do not spell out. These are the engine builder's readings. The numbers stay the balancer's.

## Decision

1. **The office's level is the quest board's threat level.** D-1019 scales each offer's surplus S by (1 + the office's Effectiveness) ÷ (1 + "the row's target"). The row is read at the board's world level (`worldLevel`, the level the quests are dealt at), because the side incomes are pegged to the weekly quest's surplus. `P.contracts.surplusWp` holds S an offer by that level (Lv 1 to 21, the last repeating), and `P.contracts.effTarget` the key table's Effectiveness row.
2. **The Broker's work is paid as gold at the peg.** D-1019: "This replaces the Broker-output pay factor. The Broker keeps its WP-to-gold work." The designer, in the walkthrough: "yes broker is just converting WP to gold, its production". With the pay factor gone, the Broker would do nothing, so the office's work points of the week (the Broker's work × the office's Effectiveness) are paid as gold at `P.base.wpToGold` when the week resolves. A Broker earns what any producer makes in goods. The gold is counted in the office's takings and shown on both Contracts screens, the week's report and the gold forecast.
3. **What each offer pays.** Every offer pays what it takes plus S (balance-numbers.md, the office table):
   - a Supply pays 1.5 × the good's value, and its bundle is worth S ÷ 0.5 WP in whole units, at least one (so a higher Effectiveness means a bigger bundle, never a higher multiple; D-1025 point 3 holds by construction);
   - a Merc loan pays the merc's week, W(the asked level) × (1 + the level's target Effectiveness), plus S;
   - a Relic or Captive buyer pays the floor plus S (S × `captiveCondMult` with a condition), never more than `maxMult` (1.9) × the floor, so buying at the Market to sell here never pays.

   `payPerWp`, `payCap`, `loanFeeMult`, `relicMult`, `captiveMult` and the per-tier Supply bundle range are deleted.
4. **A packed battle item's upkeep is its tier's share of a merc's WP on the card.** The budget prices the balanced pack at ⅓ / ⅓ / 1.3 / 4.2 of a merc's WP by tier (`P.quest.itemWp`). The upkeep a merc pays for an item (`itemCost`) reads the same number × the merc WP the card was dealt at (`Quest.wp`), in its goods, ÷ the Arsenal's E, so the pack costs what the budget pays for. This replaces D-0991's share of the quest's pay (`P.items.share`). The merc WP is stamped on the card, so a standing nightmare's items do not move when the War Room's Effectiveness does. balance-numbers.md's other method (an item's value pinned at its tier's middle level) is not what the engine does. If the balancer wants it, it replaces this rule.
5. **The rungs are a table.** `P.prestige.ladder.rungs` holds one row a rung: the Prestige held it needs and the manpower it adds. `P.prestige.manpower.base` is the limit before any rung. Past the last row the last row's step and manpower repeat, so the ladder never ends. `P.prestige.ladder.recruitTickets` (2) is D-1028's count of unit tickets that are recruits, rung 0's included. A building's Effectiveness is read as the week last ran it (`base.wp`), never under 0 (`buildingEff`): a neglected War Room pays base WP.

## Consequences

- quests.md, requests.md, prestige.md and base.md read this way.
- Point 2 is a new gold income (10 gold a point of the Broker's work). It is the one point here that changes what the player earns, so the designer may want to see it.
- A consumable's gold value is one number each in `P.inventory.gold` (by kind and form, one a whole star). It replaces D-0996's value by rarity tier (`valueWp`, `valueGrowth`) and is shown on the item wherever it is named.
- With today's floors (`P.quest.unknownValue`, base 20 gold) the 1.9 cap binds on most Relic and Captive buyers. It stops binding once the balancer sets a relic's and a recruit's worth (one purchase of its tier).
