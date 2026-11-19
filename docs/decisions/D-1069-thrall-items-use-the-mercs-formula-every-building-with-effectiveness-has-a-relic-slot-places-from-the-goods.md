---
id: D-1069
title: "Thrall items use the mercs' size formula; the Torture Chamber is a building like any other at the table's Effectiveness; every building with Effectiveness has a relic slot; worker places bought are what the goods need; the Captive Market's T4 toggle draws dark essence"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1065, D-1066, D-1068, D-0968]
superseded-by:
evidence: [E-0378]
sources: []
---

## Context

D-1065 sized thrall items with a "fill" rule Claude invented (a thrall's goods at a tier's peak / its options, never under the tier below's). After D-1067 it came out 0.294 WP at every level, so [+] on a thrall item did nothing. Claude listed every number it had set without a formula; the designer's answers follow.

## Decision

The designer, verbatim, in order (2026-11-19):
- "what other T4 can replace feast? feast is weird. rope and cages are good." then "put dark essence for aptive market."
- "(2) thrall items -- what do you mean [+] does nothing???? shouldnt the formula is exactly the asme with mercs??? in fact, the [+] is UNIVERSAL isnt it for ALL buildings??????????"
- "> invented a separate fill sizing - WTFFFF what else did you invent?", "DO NOT INVENT, DERIVE!", "HOW MANY TIMES DO I NEED TO TELL U?"
- "tile price is fine. bought worker places: pls see my guide earlier. slot price steps is probably fine? (5) THIS IS WRONG. torture chamber toggle SHOULD BEHAVE EXACTLY LIKE OTHERS: ITS EFFECTIVENESS. at the GUIDE TABLE's standard level + effectiveness it should handle 4 thralls???? WHY IS THIS DIFFERENT???? -- actually, make sure ALL BUILDINGS THAT HAVE EFFECTIVNESS HAVE RELIC SLOTS, otherwise the formula will be wrong? - captive market candidate is level 1 yes."

1. **Thrall items use the mercs' formula** (D-1048, D-1053): Y1 = a thrall's dread goods at the T1 middle row / the T1 dread items drawn there; Y_t = Y1 × P(mid_t) / P(mid_1): 0.225 / 0.736 / 1.582 / 3.274 WP. [+] raises an item to a higher level's size, as every item's. Replaces D-1065 point 2.
2. **The Torture Chamber is a building like any other**: Control = 4 × its masters' WP at its Effectiveness as the engine reads every building's; on paper it stands at the table's Effectiveness, where a master of the row's level handles 4 thralls of its level, so the group nets 4/3 of the mercs a point of manpower (D-1060, D-1061). Replaces D-1065 point 4.
3. **Every building with Effectiveness has a relic slot** (designer): the Warehouse (amends D-0968) and the Arsenal gain one; their Effectiveness reads it. On paper the Arsenal's Effectiveness = 1 + its tier steps + one building relic at the anchors' size (the row's relic share / the anchor's relics), so the quest pack's cost and the prices re-derive (T3 598 → 585 gold, T4 4,098 → 3,795).
4. **Worker places bought are what the goods need** (the designer's guide, balance.md section 3: "Producers are what the goods need, never what is left over"): at each tier's peak the row's Morale goods are spread over the need options to the tier (tiered-up goods counted), each good's work traced up its recipe to the buildings that make it, a building's producers = its work / the merc WP, to the nearest whole; places bought = each building's producers past its first: 1 / 5 / 5 / 6 by Lv 6 / 11 / 16 / 21 (the goods' producers sum to 4.6 / 11.3 / 13.8 / 13.3 against the row's 4 / 10 / 12 / 14). Replaces D-1066 point 3.
5. **Kept** (designer): the tile price (10 + 1 gold a tile), the slot price steps (T1 early read at Lv 1), the Captive Market's Lv 1 candidate. **The Captive Market's T4 toggle** is Binding Sigils (dark essence), for Buyers' Feast (feast).

## Consequences

- The lesson recorded in Claude's memory: a parallel system reuses the existing formula unchanged; a number with no formula is the designer's target, never Claude's pick.
- Blessed in a cell: half a T1 dread item, 1.13 Terror.
