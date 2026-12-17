---
id: D-0568
title: Unit art: work, rest and other one-tile poses fit one cell (compact, not stretched flat); amends D-0566
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0566]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0566 lets each merc's rest pose be any looping off-duty rest (sitting, eating, dozing off). E-0206 round 13 tried two rest poses per merc on the FINAL sheet (wolfkin eating or dozing against his planted sword; alchemist dozing on her knees or sipping a potion). While it ran, the designer added a rule for whoever writes the pose specs.

## Decision

The designer, verbatim: "also for pose writer later, do specify that the poses for resting / work / otehrs that take one tile should be doable to be put as one cell. for example, sleeping flat isnt, but sleeping with one arms above one leg folded is doable."

This amends D-0566 item 4; the rest of D-0566 and D-0567 stand.
- **Rest, work and any other pose the game shows on one tile fit one cell:** a compact silhouette about as wide as the merc's own footprint, so it sits on a single tile.
- **Lying stretched out flat is out.** Compact versions are in: sleeping with one arm up and one leg folded, sitting, curled up, leaning on the weapon.
- **The pose writer** (the spec rewrite before the full run, and the online game's spec writer) carries this rule.

## Consequences

- **The Fable prompt pass and the spec brief** carry the rule beside the D-0566 notes. NOW.md's resume note is updated.
- **Round 13's four rest poses** are all compact (sitting cross-legged, sitting against the sword, sitting with knees drawn up), so they already fit.
- **The design page** ui-ai.md (Images) is updated.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
