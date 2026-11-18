---
id: D-0334
title: INT's small effect raises non-battle skills 1% a point instead of merc XP
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends D-0298's "INT ±1% merc XP a point"
amends: [D-0298]       # backfilled 2026-11-18 from the text
superseded-by:
evidence: []
sources: []
---

## Context

D-0332 keeps each attribute's small, merc-wide effect beside its skill pairings (designer: "lets make the attrs still have effect, just tiny, for fun"): STR adds damage, DEX shortens cooldowns and CON adds HP, each by 1% a point from 10. INT's version was ±1% merc XP a point (D-0298, `P.roster.intXp`). The designer (2026-11-03): "INT should be 1% increased non-battle skill instead of 1% exp."

## Decision

- **INT's small effect:** every non-battle skill works at +1% a point of INT above 10, and −1% a point below. It applies on top of the skill's own attribute factor (D-0325), at home and in checks.
- **Merc XP no longer reads INT.**

## Consequences

- mercs.md's attribute line changes. The "works at" level on the merc card includes INT's 1%.
- The INT-paired skills (Nature, Lore, Doctor, Alchemy, the three spells) still take INT's 10% skill factor.
