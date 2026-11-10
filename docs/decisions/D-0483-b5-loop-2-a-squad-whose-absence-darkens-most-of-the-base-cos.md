---
id: D-0483
title: "Auto-player: a squad whose absence darkens most of the base costs its share (habit)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0155, E-0156]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

On held-out seeds 101 and 105 (E-0155) the auto-player sent the only Scribe on a week-3 quest though the board's Go read "Prestige held −28 next week": held fell 29 to 3 against 16 in use, every upkeep item dimmed, and the first rung slipped from week 3-4 to week 5. The squad value charged only `awayPrestigeCost` 0.1 x the share of held dropped (0.09), less than the odds the Scribe added. A player who reads the warning keeps that merc home when the base would go dark. Counting every dim (E-0156 round 1) changed the squad on 25 of 480 mid-game quest weeks (partial dims, median share 0.17-0.29) and cost 23 rungs over seeds 1-8 x 120: a partial dim for one week is the price of the best squad.

## Decision

policy.ts: `dimShare` = the share of the Prestige in use that the squad's absence leaves unheld next week (the drop past free, over in use), counted only when it is `dimLine` 0.5 or more (most of the base). It costs `awayDimCost` 0.5 x the share in the squad's value (`bestSquad`) and the same share x the quest's budget in the quest's value (`chooseQuest`), so a quest whose every squad darkens the base can lose to another card or to no quest.

## Consequences

E-0156: deep opening crashes over fresh seeds 201-240 x 12 go (9 to 6; 211 and 214's gone, the rest are partial dims); first rung weeks 2-4 unchanged (7/8 tuning, 31/40 fresh); seeds 1-8 x 120 349 rungs against 354, the habit firing on one seed (seed 2, parting in week 11), deaths and leaves unchanged. Held-out 101 and 105 are the case it was built for; the independent re-bench reads them.
