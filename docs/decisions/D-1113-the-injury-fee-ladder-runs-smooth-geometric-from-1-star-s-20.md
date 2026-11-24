---
id: D-1113
title: The injury fee ladder runs smooth, geometric from 1★'s 20 gold to 5★'s Lv 21 weekly-quest cap (about ×1.84 a half star)
status: accepted
date: 2026-11-24
decided-by: designer
supersedes: []
amends: [D-1112]
superseded-by:
evidence: []
sources: []
---

## Context

D-1112 set each half star's fee to the weekly quest's injury cap at a chosen level (Lv 5 / 7 / 10 / 12 / 14 / 17 / 19 / 21). The weekly quest's reward jumps at every tier boundary, because its difficulty steps from easy to nightmare. So the ladder jumped too: 20 / 32 / 122 / 198 / 402 / 536 / 1,570 / 2,072 / 2,627, with step ratios of 1.6×, 3.8×, 1.6×, 2×, 1.3×, 2.9×, 1.3× and 1.3×.

The designer, verbatim: "pls spawn agent to smooth out the star ladder for injury. right now its weird, eg 20 32 122 199 403 536 ...? the half stars jumps are weird. just make them smooth ish".

## Decision

- **The ladder is geometric between its two anchors**, with one steady ratio a half star.
  - 1★ stays the designer's 20 gold (`INJURY_FIRST`).
  - 5★ stays the weekly quest's injury cap at Lv 21 (nightmare). It is floored, so that quest still deals 5★: 2,627 gold.
  - Each step between is 20 × (2,627 / 20)^(i/8), floored. That is about ×1.84 a half star.
- **The new fees, in gold:**

  | Star | 1★ | 1½★ | 2★ | 2½★ | 3★ | 3½★ | 4★ | 4½★ | 5★ |
  |---|---|---|---|---|---|---|---|---|---|
  | Old (D-1112) | 20 | 32 | 122 | 198 | 402 | 536 | 1,570 | 2,072 | 2,627 |
  | New | 20 | 36 | 67 | 124 | 229 | 421 | 775 | 1,427 | 2,627 |

- **Why geometric and not evenly spaced levels.** Spacing the levels evenly would keep the jumps, because the reward itself jumps at each tier boundary. Only a fixed ratio is smooth. This is Claude's method choice. The designer asked only for the result: smooth.
- **The rest of D-1112 stands.** A down still deals the highest star whose fee fits the difficulty's cap of the quest's whole reward (⅔ × (1 − 1/mult)). A healing potion's value is still its star's fee.

## Consequences

- **Paper (tools/balance).**
  - The `INJURY_LEVELS` tunable is gone. derive.mjs builds the ladder from `INJURY_FIRST` and the cap at `MAX_LEVEL`.
  - The misc rows in balance.md are re-derived. One down on the weekly quest now costs 18% to 40% of its reward (was 22% to 40%) and 34% to 61% of a won quest's profit (was 44% to 62%), Lv 3 to 21.
  - The weekly quest deals these stars:
    - 1★ at Lv 1-5, 1½★ at Lv 6, 2★ at Lv 7, 2½★ at Lv 8-11, 3★ at Lv 12, 3½★ at Lv 13-16, 4½★ at Lv 17-20 and 5★ at Lv 21.
    - No weekly quest deals 4★ now. A down reaches it by stacking, or on a harder quest than the weekly one.
  - `--check` adds no indicator. Its numbers move a little because the loot model values potions at the fee: R63's paper counts and the tier relic counts shift. Those indicators come from the existing params drift, which a balance pass owns.
- **Engine.** `P.roster.injuryFee` is the new ladder. Healing potions follow it through `itemValue`.
- **Tests.** The heal-potion value test and the easy-quest 1½★ threshold test are updated.
- **Golden.** Regenerated. Seeds 2, 3, 4 and 6 are unchanged.
  - Seed 1 first changes in week 55: a 2★ heal costs 67 gold, not 122.
  - Seed 5 first changes in week 56: an earlier down on an easy quest (reward 113) now deals 1★, not 1½★, so its heal costs 20 gold, not 32.
- **Pages.** mercs.md, quests.md and balance.md.
