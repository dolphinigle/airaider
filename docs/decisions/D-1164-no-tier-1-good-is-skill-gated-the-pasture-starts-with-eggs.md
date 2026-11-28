---
id: D-1164
title: Skill gates by the good's tier (none at T1, else the tier before's peak level); the Pasture starts with eggs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # D-1103 points 659-660, 663
supersedes: []
amends: [D-0552, D-1136]
superseded-by:
evidence: []
sources: []
---

## Context

D-0552 gates goods by a Job skill level (`P.base.tile.minSkill`). Its own rule was "only the plainest staples and every building's starting good stay ungated". The goods rework (D-1136) moved goods between tiers and buildings, and the table was not redone.

Twelve tier-1 goods stayed gated: flax 2, flowers 4, fruit 4, fish 4, hides 3, mushrooms 3, ore 4, salt 3, rope 3, parchment 4, bandages 3 and games 5. Rope (the Workshop's starting good) and bandages (the Apothecary's) were among them. Parchment (the Scriptorium's) and games (the Atelier's) left those buildings with no ungated good until T2 or T3. A fresh worker there earned no WP, so their skill could never grow into the gate. The designer flagged rope (D-1103 point 659).

The Pasture's starting good was milk, which takes fodder. It was the only gatherer to start on a good with an input (point 660).

## Decision

- **Every tier-1 good is ungated.** The twelve entries are removed. `test/tiles.test.ts` checks that no tier-1 good, in any building that makes it, has a gate.
- **Then every gate redone from scratch (D-1103 point 663).** D-0552's per-good table is gone. A good's gate goes by its tier, `P.base.tile.gateByTier` [1, 6, 11, 16], which the paper writes from TIER_PEAK: none at T1, else the level the tier before ends at. A worker who levels on the tier before meets the gate the week the tier opens. With the star cap (4 a star + 1: 5, 9, 13, 17), a 1★ skill stays on T1 goods, 2★ reaches T2, 3★ T3 and 4★ T4. The gate is the same in every building that makes the good.
- **The Pasture starts with eggs**, and milk becomes its tier-1 upgrade. The change is made in production-chains.html's BLD, then `npm run port-data`.
- The paper does not model gates, so `--check` is unchanged. The WP golden is regenerated: the auto-player's goods move a little.
