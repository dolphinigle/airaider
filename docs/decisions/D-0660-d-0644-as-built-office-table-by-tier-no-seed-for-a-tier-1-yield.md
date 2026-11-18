---
id: D-0660
title: D-0644 as built: the office table by tier, no seed for a tier-1 yield, quest fights 2 / 2 / 3
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0604]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0240]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0644 (the designer's playtest notes, accepted) asks for a Contracts Office that starts small and cheap and grows with its upgrades, no water wall at the start, and medium quests of two fights with three kept for hard. D-0645: the numbers are the designer's direction and starting points; the balancer has the final say. How each is built is Claude's.

## Decision

1. **The office by tier: one data table, `P.contracts.byTier`** (index = the tier the office runs at; a dark tier step runs lower). It replaces the flat three offers of every kind and the Fourth and Fifth offer upgrades (deleted from the ledger; the tier steps carry the board):

   | Tier | Offers a week | Supply goods up to | Supply bundle WP | Kinds |
   |---|---|---|---|---|
   | T1 (as built) | 1 | tier 1 | 2-4 | Supply |
   | T2 | 2 | tier 2 | 3-8 | Supply, Merc loan, Captive buyer (pens gate kept) |
   | T3 | 3 | tier 3 | 4-12 | + Relic buyer |
   | T4 | 5 | tier 4 | 6-16 | all |

   The office builds at the tier-1 price (2 wood + 25 g; was the tier-2 price, 3 wood + 120 g); its research cost is unchanged (Quest tab, ◆2 + bought there). The tier steps keep their usual prices (T2 3 wood + 150 g + ◆3, T3 15 WP + 500 g + ◆6, T4 48 WP + 1,600 g + ◆10). The Captive buyer sits at T2, not T3 (E-0240: at T3 the auto-player never reached it in 120 weeks). Both UIs show the row now and what the next tier step gives (the Contracts screen, the office's card, its tier step's line on Research).
2. **The water rule: a tier-1 good's yield takes no seed** (`P.base.seedFromTier` 2). The class: the seed rule made the first source of a raw good cost that good; for the opening's basics (tier 1: water at the Work Yard, flax at the Farm) the base can make that good no other way, so a base at zero water faced a gold price for water before it could make water. From tier 2 the seed stays (a mid-game price, its shortfall paid in gold). A new game at zero water buys the water yield for 1 wood + 15 g + ◆1 (test `base.test.ts`).
3. **The quest shape: easy 2 fights + 1 check, medium 2 + 2, hard 3 + 1** (`P.quest.length`). Medium already had two fights (D-0604: easy 3 + 1, medium 2 + 2, hard 2 + 1), so the designer's change lands on easy (one fight fewer: "reserve three for long / hard") and hard (one more). Checks unchanged. The enemy budget refit for it (E-0240): easy 2.7 → 1.9, medium 2.4 → 2.3, hard 2.4 → 2.8; quest pay, drops and XP numbers unchanged.
4. **The auto-player** (`policy.ts`): an unstaffed office's tier step is no longer scored at 0.3 (the board is dealt unstaffed, D-0508, and each step grows it), and the office's research scores 55 below six mercs (was 30 below four: it needs no hands now).

## Consequences

- design/requests.md, base.md, quests.md, balance.md follow; the WP golden re-based.
- Amends D-0604's "harder quests should have LESS combat nodes" (the designer's later ruling, D-0644).
- E-0240: every quest line holds; gold pressure is lower than before (gold at 120 2,179 against 1,501; the gold-short pass line fails on the quick bench), left for the whole-game balance pass.

## Options considered

- The seed rule deleted outright (delete over add): it also prices grain, stone, iron ore and the rest, a mid-game gold sink nobody asked to remove.
- A seed only "when the base cannot otherwise make the good": true of every seeded yield (each is that good's first source), so it is the deletion in other words.
- Medium at 2 fights + 1 check: shorter still, but checks were not part of the ask, and they carry skill XP and gold.
