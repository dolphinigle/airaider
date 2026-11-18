---
id: D-0896
title: The roast is meat + salt + herbs + mushrooms
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0895]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0895 made the roast (the Kitchen, tier 4) from meat + salt + herbs. The designer, 2026-11-17, verbatim:

> meat + salt + herbs + mushroom

## Decision

This amends D-0895 point 2. The roast is made from **meat + salt + herbs + mushrooms**, one recipe.

## Consequences

- Mushrooms now feed the meal, gruel, beer, dye and the roast.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
