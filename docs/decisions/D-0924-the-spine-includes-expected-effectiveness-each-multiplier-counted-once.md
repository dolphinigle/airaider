---
id: D-0924
title: The spine includes a merc's expected work effectiveness; every multiplier is counted in one place only
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0922 and D-0923 set the spine: the expected WP a merc of each level makes a week. The designer, 2026-11-17, verbatim:

> it should take into account the expected work effectivness etc. just make sure to not double dip, e.g., if you put efectivness to merc wp, then remove it from when balancing production wp

## Decision

1. A level row's expected WP a week includes the work effectiveness a sensible player has at that level: building tier steps, toggles, relics, upgrades and traits.
2. Every multiplier sits in exactly one place. Where the spine holds the expected effectiveness, the production budgets do not add it again. They budget only a source's deviation from the expected.
3. The same holds for every other multiplier: Prestige, quest pay against home work, and wages net or gross. The budget guide opens with a list of what the spine includes and what it leaves out, and each table names its side.

## Consequences

- The Fable agent's guide (in progress) follows this.
