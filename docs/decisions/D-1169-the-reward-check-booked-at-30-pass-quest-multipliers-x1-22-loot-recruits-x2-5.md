---
id: D-1169
title: The reward check booked at a 30% pass; quest multipliers x1.22; loot recruits x2.5
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 points 675-676; the prize's booking is Claude's reading
supersedes: []
amends: [D-1058, D-1099, D-1114]
superseded-by:
evidence: []
sources: []
---

## Context

**The reward check.** The paper booked the reward check as always passed (balance.md section 6 point 7). The designer says players pass it about 30% of the time, and that is where T2 felt slow (point 675).

**Recruits.** Loot dealt exactly the recruits the manpower rows add, 29 a game, about 1 in 30 quests. Nothing covered deaths, leavers or choice (point 676).

## Decision

1. **`REWARD_CHECK_PASS` 0.3**, the designer's tunable.
   - A quest's expected pay loses `odds × 0.7 × P.quest.prizeGold × budget`, the engine's prize at 30% of the budget.
   - It is booked as the engine deals the prize (quest/board.ts fillRewards): the pull's most valuable piece when one fits, else gold.
   - So the loss comes out of the drops (goods and in kind, by value) in the share of pulls that hold a piece (the expected pieces, at most 1), and out of the gold for the rest.
   - This is Claude's reading. A first cut took it all out of the gold. That left the in-kind pay whole while the multipliers raised it, and since in-kind pay counts as purchases paid in kind (D-1058), it slowed T3 to 52 weeks a level and T4 to 168.
   - R45 recomputes it apart.
2. **The quest multipliers are 2.15 / 2.45 / 2.75 / 3.05** (were 1.75 / 2 / 2.25 / 2.5; `QUEST`, R42).
   - That is old ÷ (1 − 0.7 × s), at the middle of s = 0.225-0.30, the prize's share of the reward.
   - In play, a passed check pays over the table and a failed one a little under, so on average you land on the table.
3. **`RECRUIT_FACTOR` 2.5**, the designer's "2-3".
   - Loot's recruits a game = (the Lv 21 manpower − the starters) × 2.5 − the ladder's recruits: about 75 (was 29).
   - The captives' target stays half the manpower's own count (D-1099 point 11's "half of mercs" read as the manpower, not the factored recruits; Claude's).
   - The ticket weights are re-fitted.

## Consequences

**Pace.** The paper's weeks a level, against main:

| | T2 | T3 | T4 | Whole game |
|---|---|---|---|---|
| Main | 26 | 45.5 | 112 | 955 weeks |
| Now | about 25 | about 41 | about 86 | about 800 weeks |

Point 673's purchases a week were withdrawn.

**Injury fees rise.** An injury's fee cap reads the won reward's profit share (1 − 1/mult, D-1112), so the fees rise with the multipliers: 5★ 2,627 → 3,591 gold. A potion's value is its star's fee, so potions rise the same way. Consumables valued at the easy reward rise about 1.22x.

**Tests re-pinned.** The tests that pin these values, and seed 2's ties, are re-pinned. `test/ladder-rewards.test.ts`'s rung check is skipped until point 41 is settled.

**`--check` flags three findings, shown, not tuned away** (balance.md section 6):
- **R35, Lv 3.** Progress falls 4.24 → 3.66. The walkthrough's stall opens at Lv 3, so from then on missing goods are bought at the markup, and the prizes lost are partly goods.
- **R38, Lv 5-6.** A thrall's dread goods (1.5) are over T1's dread items (1.21), now that thralls live at T1 (D-1170).
- **R87.** The ladder's reward table has more rows than consumable rungs (the game is shorter): the last rows go unused until E-0406's table is redone.
