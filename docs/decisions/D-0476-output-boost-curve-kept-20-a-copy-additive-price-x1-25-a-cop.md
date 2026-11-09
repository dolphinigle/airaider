---
id: D-0476
title: "Output boost curve kept: +20% a copy additive, price x1.25 a copy from the tier base, no cap (the leftover gold sink)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0132, E-0135, E-0137]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0453 leaves the boost curve to the balancer ("balancer should ddecide if its diminishing or not"), with BT-005/BT-008's aim that gold always has a wanted use and boosts never become mandatory. On the new baseline (E-0132, E-0135) gold is wanted at every stage: the goal is short of gold in 77% of seed-weeks and gold over 2000 with the goal not short of gold is 2% of seed-weeks; boosts take 1% of home spend (0-15 copies a seed), bought only from gold the goal does not need and only while they pay back within 30 weeks on output the base actually uses (the payback counts capped output only). E-0137: buying boosts past the goal's gold doubled their share but cost rungs on 2 of 4 seeds (seed 2 41 to 33) and 6% of quest pay.

## Decision

`P.base.boost` stays as built: each copy +20% of the good's base output (`pct` 0.2, `power` 1: additive, not diminishing), the first copy 80 / 160 / 320 / 640 gold by the good's tier, each next copy x1.25 (`growth`), no cap. Not diminishing on purpose: the price growth already makes each copy's return per gold fall (copy 10 costs 9.3 times copy 1 for the same +20%), and the payback on used output ends buying where more of the good is not wanted, so a power under 1 would only make late copies dead buttons.

## Consequences

The boosts are the endless sink for gold nothing else wants (D-0453 item 5), about 1-2% of spend, never a wall and never mandatory. If a later change lets gold pile (idle gold over 5% of seed-weeks), the first lever is `growth` (cheaper late copies), then `pct`. The auto-player's boost habit is unchanged (E-0137).
