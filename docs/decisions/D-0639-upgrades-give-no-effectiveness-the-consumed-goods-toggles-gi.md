---
id: D-0639
title: Upgrades give no Effectiveness; the consumed-goods toggles give a larger one
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0302]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A building's tier upgrade adds +15% Effectiveness a tier step (`P.base.tierStepMod`, D-0302), and a running toggle that eats a good each week (work boots and the like) adds +8% (`P.base.toggleMod`). The designer, 2026-11-15 playtest, verbatim: "note to balancer later: upgrading give +15% output effectiveness sounds incorrect. upgrading shouldnt give effectiveness. put the effectiveness to the consumption thing instead (eg work boots) (it should give a LARGER value eg 25% so it becomes worth using. as of now none are worth using?) (balancer can tweak production number to balance)" then "(actually you can run the balancer)".

## Decision

1. **A tier upgrade gives no Effectiveness.** An upgrade keeps what else it gives (new recipes and jobs, slots, a Prestige building's standing Base, the War Room's board quality: whatever read the tier step as Effectiveness reads the tier itself).
2. **The consumed-goods toggles carry the Effectiveness instead, at a larger value: about +25% each** (the designer's "eg 25%"), so that running one is worth the good it eats. The balancer checks each toggle's good cost against what +25% makes and may move the value.
3. **The balancer may tune production numbers** so the economy's lines (goods, gold, Prestige rungs, quest odds) hold after the change.

Amends D-0302's "each tier step T2 to T4 +15%" and balance.md "Work output".

## Consequences

- An economy change: a bench before and after, the golden re-based, a new game needed.
- `docs/design/balance.md`, `base.md` and the upgrade and toggle texts in both UIs follow.
- The builder reports any toggle that still is not worth running at the chosen value.
