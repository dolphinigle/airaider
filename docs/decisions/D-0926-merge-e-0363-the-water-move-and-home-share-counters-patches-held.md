---
id: D-0926
title: Merge E-0363's tested part (the water move, the home-share counters); the value-frame and win-over patches are held for the next balancer
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0363]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The E-0363 balancer was told to wrap up (the designer: "ask the balancer to wrap up. because likely the fable one will be rewritten and another balancer, a proper one, will be relaunched."). It kept only tested changes. Suite 927 of 927, golden re-based, the commit hook passing.

## Decision

1. **Merged.** The D-0918 port: the Keep's tier 1 is now vegetables, herbs and linen, and the Discipline's tier 1 is "Hauling wood" plus "Hauling water". A thrall's wood ration halves, 0.30 to 0.15 a week. The two tests that named the old rows are updated, and the golden first moves in the first thralls' weeks (seeds 4 and 5 are unchanged).
2. **Merged, tooling only.** `bench.ts` counts the Morale goods of tier 2 and up made at home and those bought at the Market, in WP. That gives the home share by which D-0916 is judged.
3. **Held as patches** in the E-0363 folder, for the next balancer to bench 6 × 120:
   - `handover-value-frame.patch` (D-0915). Every good is worth its tier frame, and an over-frame recipe draws a share of each input. On paper it takes the recipes over value from 7 to 0 and the meal from meat from 7.5 to 4. Its one 2 × 60 round was mixed, and two test files still assert the old values.
   - `handover-win-over.patch` (D-0919). It typechecks but was never benched.

## Consequences

- No new game is needed for this merge alone: the change is in the thralls' rations only. The next balancer's merge will say NEW GAME.
