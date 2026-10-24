---
id: D-0139
title: "Material concepts raise a mod's odds, never guarantee it: weighted roll"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0138]
superseded-by: D-0197            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0138's roll gave each of a material's concepts an equal share of the rolls (one concept: half of them), so a one-mod concept nearly guaranteed its mod. The designer, 2026-10-24: "trait having only one mod is ok since what trait does is just INCREASE chance its mod is picked doesnt guarantee it."

## Decision

Everything in D-0138 stands (the 54 mods, the 21 concepts, 1–2 concepts per material) except the roll:

- **Every mod that fits the merc has weight 1.** Each of the material's concepts adds **+10 weight, split evenly among its fitting mods** (working). Each mod is one weighted draw; no mod twice.
- With about 50 fitting mods, a mod lands in the material's concepts about 17% of the time with one concept and 29% with two, so a 3-mod kit has about a 64% chance of at least one. A one-mod concept takes the whole +10 (about 1 draw in 6); a ten-mod concept spreads it.
- A concept with no fitting mods (Fire on a merc who deals no Fire) adds nothing.

## Consequences

- design/equipment.md is updated. The +10 is tuned with playtests.
