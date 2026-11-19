---
id: D-1049
title: "Quests pay their 1x part in goods; the key rows past T1 keep their Morale share; Prestige staff are whole people; the walkthrough through T4"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1048, D-1019]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

Round 3 (D-1048) took the squad's WP out of the Morale rows past T1 (Morale share 43-58%). The designer, verbatim: "do not decrease morale share i think. quests can also pay in goods yea." and "go ahead and balance the rest of the game and tiers then." The one confirming run of round 3 had 4 mercs where the walkthrough had 6.

## Decision

1. **A quest pays its 1x part in goods** (`quest.goodsShare` = 1 / (odds × mult) of the pay: easy 60%, medium and hard 63%, nightmare 67%): the goods the company ate last week by value (else its tier-1 basics); the surplus over 1x is gold. So the squad's week feeds consumption, and the key rows past T1 are the key table's again: Morale 79 / 74% at Lv 7 / 11, 68% at Lv 16, 59% at Lv 21; Morale + Prestige = 100%. The T1 rows keep the walkthrough's draw; the opening counts the quest's goods.
2. **Prestige staff are whole people** (the key row floors `PRESTIGE_STAFF`'s line): the hiring lag reproduced on paper. The row had 1.3-1.8 Scribes at Lv 3-5, so its Prestige held, and the rungs placed on it, ran ahead of a company with one Scribe (the run: 39 Prestige at week 12-15, the old row 63 at Lv 4); now the row holds 42 at Lv 4 and the rungs follow it.
3. **The walkthrough runs through T4** (`balance-table.mjs opening`): each tier's levels with manpower and rungs, purchases at 1.5 / 1 / 0.5 a week with the gold-limited backlog, the need items, toggles and tier steps a level, the Effectiveness split, the Morale and Prestige shares, the draw and the thresholds, gold start → end and Prestige held against in use.

## Consequences

Choices with no formula behind them, for the designer: the walkthrough's purchase order (`WALK_ORDER`, a need building a level in T1), which goods a quest's goods part pays (what the company ate last week), and Prestige staff floored (not rounded).
