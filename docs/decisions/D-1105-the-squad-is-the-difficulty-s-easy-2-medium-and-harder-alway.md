---
id: D-1105
title: "The squad is the difficulty's: easy 2, medium and harder always 3; the War Room's Squads of three upgrade removed"
status: accepted
date: 2026-11-22
decided-by: designer
supersedes: [D-0940, D-0947]
amends: [D-1104, D-0293]
superseded-by:
evidence: []
sources: []
---

## Context

D-1104's audit (balance.md section 6 point 4, "Squads of three in T2"): the engine opened squad 3 with the War Room's tier-2 Squads of three upgrade and a third fighter (D-0940, D-0947), while R9's paper squad was 1 / 2 / 3 from Lv 12 by level. So a T2 medium card at squad 3 priced 3 mercs and 3 T1 items, a hard or nightmare card at squad 2 still priced three items, and the paper priced easy at 3 mercs from Lv 12 while the engine capped easy at 2 (D-0984). The designer, verbatim (2026-11-22):

1. "medium pack agnet: make hard/nightmare not possible to do with two mercs."
2. "> paper prices easy at 3 mercs from lv 12 -- fix this" and "easy always 2"
3. "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests."
4. "so third slot is "unlocked" when you pick a medium+ quest" and "anyways just do that."

## Decision

1. **A quest's squad is its difficulty's** (the designer's ruling): easy 2, medium, hard and nightmare always exactly 3. The third squad slot appears when the player picks a medium or harder card. A 4th merc stays special events only (R88).
2. **The War Room's tier-2 Squads of three upgrade is removed** (the designer's ruling), with its third-fighter unlock (D-0940, D-0947 superseded).
3. **The paper (balance.md R9, R42):** `SQUAD(d, L)` by difficulty; the Core Balancing Table's squad column is its weekly quest's squad (R44), so 1 at Lv 1, 2 at Lv 2-6 (easy), 3 from Lv 7 (medium, then hard and nightmare). Medium's pack is three T1 (one a merc of its squad of 3), so D-1104's per-merc flag goes (`QUEST.medium.pack` [1, 1, 1], `P.quest.packPerMerc` deleted). The War Room toggles' W reads the row's squad.
4. **The engine (Claude's):** `cardSize(d, s)`: easy the easy squad (`squadSize`: 1 until the 2nd fighter reaches Lv 2, then 2), medium and harder 3. A card of three can be picked only while three mercs can go (the existing rule: a card's pick needs `size` goers; the GUI's tab reads "not enough mercs free"). Any merc may fill a seat (D-0308). The world level reads the squad of the board's largest card (`worldSquad`: 3 once the War Room deals medium or harder cards; the Contracts Office's level too). `nextSquadStep` names only the easy squad's step to 2. The War Room's toggle W counts the top 3 mercs once Medium quests runs (was: once Squads of three ran). The locked medium place says medium and harder quests take a squad of three. The auto-player's fighter counts read `worldSquad`; its Squads of three habit is gone.

## Consequences

Derived (`node tools/balance-table.mjs --check` clean, every rule passing; applied with `balance-apply`):

| Number | Was | Now |
|---|---|---|
| Row squad, Lv 7-11 (T2) | 2 | 3 |
| Medium budget Lv 6 / Lv 11 (WP; gold) | 20.1 / 45.6; 201 / 456 | 30.1 / 68.4; 301 / 684 |
| Medium expected surplus Lv 6 / 11 (WP) | 7.5 / 16.8 | 11.2 / 25.2 |
| Weekly quest surplus expected Lv 9 / 14 / 19 (WP) | 12.6 / 56.2 / 189.3 | 19.0 / 56.2 / 189.6 |
| Progress a week Lv 9 / 14 / 19 (WP) | 18.0 / 79.6 / 210.0 | 27.2 / 79.7 / 210.6 |
| Progress share over T2 | 27% → 15% | 41% → 23% |
| Multiplier the 25% check needs, Lv 7 | 2.05x | 1.79x |
| T2 purchases | 198 | 197 (the upgrade gone) |
| Purchase price T2 / T3 / T4 (gold) | 120 / 796 / 4,201 | 181 / 797 / 4,213 |
| T2 goods part | 4 wood + 80 gold | 6 wood + 121 gold |
| Weeks a level T2 / T3 / T4 | 23.9 / 43.2 / 96.4 | 23.6 / 43.1 / 94.9 |
| Wage (gold a point of base work) | 0.26 | 0.39 (1 gold a merc a week from Lv 2, was Lv 3) |
| Starting gold | 75 | 85 |
| Office: T2 side incomes / S an offer / W (WP) | 6.3 / 3.2 / 4.7 | 9.5 / 4.8 / 7.1 |
| Easy reward Lv 12 / 16 / 21 (gold) | 473 / 865 / 1,786 | 315 / 577 / 1,191 |
| Value band 4★ (R75) | 865 | 577 (the mean Lv 16 Material reads 4★, was 3★) |
| Skill XP scale Specific / Random / Generic | 2.83 / 3.74 / 2.11 | 4.24 / 5 (cap) / 3.16 |
| Specific Skill XP 1★-5★ (gold, XP) | 25 / 320 / 773 / 2,448 / 5,055 | 38 / 480 / 1,158 / 2,448 / 5,054 |
| Ladder 2★ recruit boxes | 128 / 180 / 209 | 193 / 272 / 316 |
| Ladder generic raises (rungs) | 39 / 62 / 90 / 119 / 183 / 278 / 279 | 39 / 61 / 90 / 119 / 182 / 274 / 275 |
| Tile autoGold | 120 | 181 |
| Terror to reach Lv 13-21 | 56 ... 145 | +1 each (57 ... 146) |
| World level a rung | 0.071 | 0.072 |
| Loot a game: recruits / captives / Materials / boxes | 29.5 / 14.8 / 137.7 / 126.1 | 29.2 / 14.5 / 134.2 / 124.5 |

Hard and nightmare budgets, T1's prices and the thrall sizes are unchanged. The 1★-3★ Skill XP items are worth half again what they were: R66's scale anchors each form's 4★ on the lowest nightmare draw over the easy reward at the 4★ level, and that easy reward fell by a third once easy priced 2 mercs.

Pages: balance.md R9, R42 (its last column relabelled "Quests winnable with it": that share of the difficulty's quests is won for sure with the balanced pack, the rest cannot be won, no luck budgeted; the designer, 2026-11-22, via the coordinator), R44-R49, R53, R55, R61, R63, R66, R75, R78, R87 and R41's status lines, section 6 (point 4 closed, new points 4 and 5); quests.md (the board, squad size, the budget's pack, the War Room's upgrades); `docs/production-chains.html` (the War Room's card: the node and its sentence). Engine: quest/board.ts, base/wp.ts, contracts, cli/policy.ts, cli/screens/quest.ts, data/names.ts, params.ts; tests rewritten for the rule (playtest, battle-items, toggle-steps, engine) and four seed fixtures whose dice moved (fight C24 at Lv 4 foes, integration seed 7 mod-free, quest 13's one-merc card, inventory's Random values); the WP golden regenerated (first change on every seed week 1 start, gold 75 → 85).

Open for the designer (balance.md section 6): the squad at Lv 1 ("easy always 2" against R9's and the engine's 1 until a 2nd fighter reaches Lv 2), and a medium+ card dealt while fewer than three mercs can go.
