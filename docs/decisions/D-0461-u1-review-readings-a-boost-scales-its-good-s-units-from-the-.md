---
id: D-0461
title: "U1 review readings: a boost scales its good's units from the WP an unboosted building gives it, and the payback rebases on them (amends D-0460 items 3 and 6)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0460]      # items 3 and 6 only; the rest of D-0460 stands
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0460 item 3 built a boost by dividing its good's unit work by the factor. `produce` hands a building's WP out lowest stock first, one unit at a time, so the WP a boosted good saved flowed to the building's other ticked goods: with wood and water ticked at equal stock, three wood boosts left wood's units the same and raised water about twelve times (U1 review). D-0453 item 2 says a boost "does not change the Jobs' work points or other goods", so item 3's "the other goods are untouched" did not hold. And D-0460 item 6's payback divided last week's units by the factor now, so a copy bought during the plan phase made the next copy's payback read about 1.8 times too slow after four copies (the auto-player's `boostAct` buys several a week).

## Decision

1. (Replaces D-0460 item 3.) `produce` splits the WP among the ticked goods exactly as an unboosted building would (each good at its plain unit work, lowest stock first). Then each boosted good's units from those WP grow by `boostFactor(copies)`, capped at its make-until target's room and at the units its recipe's inputs left in stock cover, drawing its recipe's inputs per extra unit. The other goods' units, the WP, E and the events' `outputMult` stay as they were. Reading: a boosted good that reaches its target sooner does not pass its spare WP to the other goods (they stay as unboosted).
2. (Replaces D-0460 item 6.) `runHomeWork` also records `BaseState.madePlain` (each good's units from the WP alone, before the boosts). `boostView` reads `made` as `madePlain` × the factor now and `nextMade` as `madePlain` × the next factor, both capped at last week's units plus `madeMore`; the payback is the next copy's gold over the gain (`unitWork` × `wpToGold`). A copy bought since last week counts at its factor. An older save with no `madePlain` reads last week's units over the factor now.

## Consequences

- v5/src/engine/base/week.ts `produce`, actions.ts `boostView`, types `BaseState.madePlain`, ARCHITECTURE.md; tests in v5/test/boosts.test.ts (two goods ticked at equal stock; a copy bought before the preview).
- The bench's boost numbers from before this record overstated the spillover; the balance pass re-benches them anyway (D-0453 item 5).
