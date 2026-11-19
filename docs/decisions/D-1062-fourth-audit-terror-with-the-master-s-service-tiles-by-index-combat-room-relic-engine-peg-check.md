---
id: D-1062
title: "Fourth audit: Terror to reach with the master's service, the dread items at T1's peak (a choice), tiles by index, the room relic's combat levels on the fight table, the cell relic on Terror, the peg checked on the engine's params"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1061]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

A fourth read-only audit of 1b2296767 found eight defects. During the round the designer set the thrall peg: a thrall's upkeep is ¾ of a merc's (D-1060). The derivations here are Claude's.

## Decision

1. **Terror to reach.** It is the greatest convex minorant of 10 × what a thrall gets on the row below: its dread goods T plus its master's service. The service is a master's week at the Morale buildings' Effectiveness ÷ 4, from the Torture Chamber's tier (T2). Morale's three checks run on it too.
2. **The room relic.** The ÷ (1 + E) applies to work skills only. Combat and Magic qualities are not multiplied by building Effectiveness. They give the star's share of the merc's damage on the fight's level table, which the combat-odds targets are tuned on: ln(1 + share) ÷ ln(1.2) working levels (`roomCombatTenths`).
3. **Tiles.** There is one table by the bought tile's index, with no build-tier index and no growth. Tile k costs the intended tile price of the tier where a producer first works it (Lv 4, 6, 8 … 20). The engine reads `tile.gold[k]`. The 2× band is the tunable `TILE_PRICE_BAND`, checked for every build tier. A choice: a later building's first tiles, bought at its build, cost their index's price.
4. **The dread items.** A choice, with its reason: a thrall's T grows with W through T1, so an item sized at the middle row would hold less than T at Lv 5-6. So the T1 item is T1's peak row's T ÷ the T1 dreads drawn there, and a tier's slice is that × P(peak_t) ÷ P(peak_1), with base and scale read at the same rows. The room check follows the engine's slices.
5. **The wage** is in a merc's upkeep: T = ¾ (U + w) (D-1060).
6. **Terror's table** is in the docs' morale block.
7. **The labels.** D-1060 holds the designer's words only. The derivation is in D-1061.
8. **The peg check.** It runs on the written params through the engine's formulas (work, Effectiveness row, wage, housing, masters). It asserts 1 master + 4 thralls net 4/3 of the mercs a point of manpower at every row. The cell relic reads Terror's Lv 16 value (`morale.cellRelicPerPoint`).

## Consequences

Terror to reach Lv 1-21: 0 2 5 8 11 14 17 26 35 44 53 62 71 81 91 101 111 128 145 162 179. The dread slices are 0.353 / 0.825 / 1.714 / 3.528 WP. The tile table is 25 25 56 56 431 431 431 2709 2709. The rest of the numbers are in E-0376.
