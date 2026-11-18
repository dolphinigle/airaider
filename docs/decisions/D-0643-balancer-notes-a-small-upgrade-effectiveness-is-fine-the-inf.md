---
id: D-0643
title: Balancer notes: a small upgrade Effectiveness is fine, the Infirmary near 7 Prestige, the Contracts Office cheaper to get
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0639]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer's playtest notes for the balancer, 2026-11-15, verbatim, in order:

- "(1) drop infirmary prestige cost to 7. (2) did you finish the pass that removes the +15% effectivenses from upgrade and move the bulk to the toggleable? you can still add small eff (eg +5%) but the BULK should come from toggleable, right now theyre not worth toggling"
- "contract office is probably too expensive. move the cost to its upgrades or something"
- (on a hard cap the coordinator first put on the Infirmary's cost) "no dont hard cap it" / "just make it a balancer pass from my prespective"

D-0639's balance builder was already running (tier upgrades give no Effectiveness, toggles about +25%).

## Decision

These are notes to the balancer, to be met by tuning the cost and output numbers, not by special cases:

1. **Amends D-0639 item 1:** a tier upgrade MAY keep a small Effectiveness (the designer's "eg +5%"); the bulk comes from the consumed-goods toggles, which must be worth toggling.
2. **The Infirmary's Prestige cost comes to about 7** where the player meets it. No hard cap: the balancer moves the cost numbers (the section's ramp, the node's place) so it lands there.
3. **The Contracts Office is cheaper to get; its cost moves to its upgrades** (or another shape the balancer finds), so the building opens early and the spend comes as it grows.

## Consequences

- All three go to the D-0639 balance builder in the same pass (one bench, one golden re-base).
- The coordinator's cap (`P.prestige.research.cap`) was never committed.
