---
id: D-1016
title: A Morale building's worker place is a named upgrade at its place tier
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0760, D-0771]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Morale building's worker place opened by itself when the building bought its place tier's step (`P.base.placeTier`: Mess Hall, Tavern, Bathhouse, Laundry, the Infirmary's Doctor, the Common Room's Entertainers, all tier 2; D-0760, D-0771, E-0340). Below it the building serves at `P.base.needStanding` work with nobody in it. The guiding principle D-0799 ("unlock by clicking") says a feature opens by a named upgrade the player clicks.

The designer, 2026-11-18, verbatim:

> wait, morale worker should be an UPGRADE OPTIOn not automatically unlcoekd pls fix

## Decision

1. **Each of the six Morale buildings has a place upgrade** in its own tree, named for its Job: **Server place** (Mess Hall), **Barkeep place** (Tavern), **Attendant place** (Bathhouse), **Launderer place** (Laundry), **Doctor place** (Infirmary), **Entertainer place** (Common Room). Buying it opens the worker place; a worker's work adds on top of the standing work.
2. **It sits at the building's place tier** (`P.base.placeTier`, tier 2 for all six) and is priced as that tier's other nodes (balance.md: ◆2 held, 60 gold, 1.5 wood at tier 2). Buying the tier step alone opens no place.
3. **A bought copy of the place comes after it:** the Common Room's second Entertainer place ("Extra place") needs the Entertainer place first.
4. **Not changed:** the Market's Trader place still opens with its tier-2 step (D-0780); the Infirmary's Patient beds keep their tier-1 Patient beds upgrade (D-0799); the Torture Chamber keeps its tier-1 Thrall master place.

Claude's details: the names (the Job's name plus "place"), the text-UI line "no place until the Server place upgrade (Tier 2); it serves with nobody in it" and the GUI's locked slot "Server place: an upgrade", the auto-player's rule (it buys the place upgrade at score 80, the need tier step's, when a trial staffing with the place open would put a hand in it).

## Consequences

- `docs/design/base.md` ("A Morale building's worker place") follows it.
- The auto-player spends ◆2 a building more, and buys the place only where it would staff it; the WP golden re-bases (noted in the test file).
- No save migration (no save compatibility before the first release): in an old save a worker in such a place has no usable place (shows idle) until the upgrade is bought.
