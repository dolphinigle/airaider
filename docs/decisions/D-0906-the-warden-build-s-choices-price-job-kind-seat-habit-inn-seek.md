---
id: D-0906
title: The Warden build's choices: the Interrogation Room's price, the Warden as its own Job kind, the seat habit, the Inn's seek, any thrall as Gladiator
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0360]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Warden build (D-0857, D-0859, D-0866, D-0902; E-0360) made choices the rulings left open. The designer, 2026-11-17, verbatim: "--merge warden fine."

## Decision

1. **The Interrogation Room** is the Captives' Yard's tier-1 upgrade that opens the Warden and Captive pair: 1 WP of wood + 15 gold + 1 Prestige, as other tier-1 unlocks (D-0799, unlock by clicking).
2. **The Warden is its own Job kind** (mercs only, D-0857), not a Thrall master variant: it locks its merc home (D-0859) and works at the unskilled floor without Intimidation or Negotiation.
3. **Ids:** `bk<captive>` break, `wo<captive>` win over, `ulk` unlock, `pb<thrall>` back to the pens. `enthrall` and the 50-gold fee are deleted.
4. **Auto-player:** it seats any captive the place does not refuse (`HABITS.wardWeeks` 6, the slope's longest under D-0902); while no hand has the order's skill the Inn's Wanted notice names it.
5. **D-0866 reading:** any thrall may be the Colosseum's Gladiator; one without Melee works at the unskilled floor.

## Consequences

- E-0360 at D-0902 (seeds 1-2 x 60): default company 4 / 4 thralls, rungs 25 / 24 (E-0357: 8 / 4, 27 / 24); thrall company 3 / 4, rungs 19 / 21 (E-0357: 12 / 7, 26 / 22). Winning over never fired.
- **For the rebalance:** in 3 of 4 games thralls stood with no Thrall master 14-28 weeks (no hand holds Intimidation); the master habit or the Inn's seek is the balancer's.
