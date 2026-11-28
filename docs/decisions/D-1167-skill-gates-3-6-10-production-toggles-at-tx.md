---
id: D-1167
title: Skill gates 3 / 6 / 10; a production building's toggles are TX
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 points 671-673
supersedes: []
amends: [D-1164, D-1165]
superseded-by:
evidence: []
sources: []
---

## Context

The designer made three rulings in playtest.

## Decision

1. **Skill gates by tier: T1 none, T2 3, T3 6, T4 10** (point 671).
   - The designer's tunable `SKILL_GATE` (tools/balance/tunables.mjs, listed under "The designer's" in balance.md) is written to `base.tile.gateByTier`.
   - D-1164's derived tier-before peaks (6, 11, 16) are gone.
   - Under the star cap (4 a star + 1), every star reaches T2 goods, 1.5★ and up reach T3, and 2.5★ and up reach T4.
2. **A production building's toggles are TX** (point 672). `nodeHalf` puts every toggle of a Gatherers or Workshops building in its tier's whole half, with its yields; the Farm's Manure Carts are T2. A need building's toggles stay TX.5, and so do Effectiveness, the one-offs and the tier step. The paper re-derives from the new counts per half.
3. **Purchases a week 2 / 2 / 1.5 / 1: withdrawn before merging** (point 675: the designer, "the core issue isnt the 2 or 1.5 multiplier"). They stay 2 / 1.5 / 1 / ½; the fix is D-1169's.

## Consequences

- `--check` is clean except the two parked start keys.
- The WP golden is regenerated.
