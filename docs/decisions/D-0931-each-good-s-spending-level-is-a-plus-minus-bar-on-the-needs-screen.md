---
id: D-0931
title: Each good's spending level is a +/- bar on the Needs screen (Song of Syx style); the tier-up upgrade unlocks the levels
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0929's reading was one tier-up upgrade a need, lifting every lower item at once. The designer, 2026-11-17, verbatim:

> the lifting tier 1 goods to tier 2 should be a slider/toggle on each resource in the needs screne

> like the +- and bars in song of syx

## Decision

This replaces D-0929 point 3's first reading (one upgrade lifting the whole need):

1. **Each good on the Needs screen has its own spending level.** It is set with − and + beside a short bar of steps, as in Song of Syx. The lowest step is the good's own tier. Each step up draws the next tier's X and gives that tier's Morale (D-0929 points 2 and 4).
2. **The tier-up upgrade unlocks the steps.** A need's tier-N upgrade lets that need's goods be raised as far as tier N. It is clicked to unlock (D-0799), as before.
3. **The text UI has the same control:** a line per good showing its level, and a command to raise or lower it.
4. **The auto-player** sets the levels sensibly, as a person would.

## Consequences

- The balancer builds this in place of the one-switch reading.
