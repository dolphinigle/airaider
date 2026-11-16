---
id: D-0860
title: E-0357 balance: the Forger by free hands, masters first, Material tickets, the Vaults habit; rooms and cells 5/10/15/20/25 holding no Prestige
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0357]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The balance pass after the manpower soft cap (E-0357, an Opus balancer, seeds 1-2 x 60 and seed 1 x 120 for each step, wider where noted). It ran on the designer's decay rates (D-0850) and room rulings (D-0852, D-0854: "the MANPOWER should be the main gate not this", "if the room is the main gate then it should be rebalanced, e.g., 5 10 15...").

## Decision

Numbers (the balancer's, under the designer's rulings):

1. **Rooms and cells:** `P.base.dormRooms` = `P.base.cells` = 5 / 10 / 15 / 20 / 25. At D-0852's 4 / 8 / 12 / 16 / 20, rooms stood full while the limit had space 50-70% of weeks 1-20. This is D-0854's own remedy ("e.g., 5 10 15").
2. **Rooms hold no Prestige:** `P.prestige.roomPrestige` 0 (was 1 + copies past the start). Rooms waited on Prestige, the rungs' own currency. With both changes, rooms are full while the limit has space 25-30% of weeks 1-20 (the just-in-time buy), and the limit binds first in every band (55-90% of weeks at the limit).
3. **Kept:** decay as D-0850 sets it; `P.forge.need` 1.7 / 2.7 / 4.3 / 6.9 / 11; Materials 20; hard's enemy budget 2.8; the manpower limit 8 + 0.4 a rung with a thrall at 0.5 (the thrall company does not win by headcount: rungs at 60 are 26 / 22 against the default's 27 / 24); ceil in the soft cap's levels lost.

Auto-player habits (`v5/src/cli/policy.ts`):

4. **The Forge's Type** is ranked by the Forgers the Jobs leave free, and the Forger's place may take a crafter who is the only hand on another Job. On seed 1 x 120, forges meeting their need went from 24% to 74%, and the Forge's work from 1.0 to 2.9.
5. **Masters first:**
   - `masterSlot` 101.5 for the first Thrall master place, above the Prestige holds; every place in the thrall company.
   - `masterSlotMore` 90; `masterPlaceWant` 85 (was 70).
   - The pens upgrade only what the Jobs' real masters handle.
   - The thrall company went from 4 thralls on 1 master to 8 on 2 by week 60 (12 on 3 with the new cells).
6. **A plain Material ticket** is bought before the goal's gold (seen 1 in 5 bought, now 8 in 9).
7. **The Guild Vaults:** `vaultWant` 70 and `vaultPaybackWeeks` 60, the Market's tier-4 step wanted for it. Seed 2 x 240 bought 5 levels from week 168.

UI: the thrall warning names both ways back; popovers sit above modals (z-index 870), so the Morale list no longer opens behind the unit card.

## Consequences

- At D-0850's rates, against the old rates on 6 x 60:
  - Goods decayed as a share of goods made: 19% against 8.5% in weeks 1-30, and 33% against 27% in weeks 31-60.
  - Hard's shown odds in weeks 41-60: 60.5% against 71.6%, now in the window.
  - No hungry week; Morale-walled 13.7% against 14.7%.
  - Rungs at 60: 22.5 against 24.3. Seed 5 accounts for all of it (13 against 24), a slow seed where decay compounds.
- Seed 2's gold wall was the late chase after week 120 and passes on this tree. The gap line fails on seed 10 only (goods-walled). The seed-3 Prestige flip habit broke two seeds and was dropped.
