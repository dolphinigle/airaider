---
id: D-0284
title: Dread is foe-only: no Terrifying mod, stress does nothing to foes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-27
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
amends: [D-0281]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0281 added Dread (stress each turn) and the Terrifying mod, which put Dread for 2 turns on a foe for 10% less damage. Foes have no stress, so a foe with Dread lost 4% of its max HP a turn instead (capped at a standard foe's HP, D-0282). No base card and no foe kit uses Dread today: only the Terrifying mod does.

## Decision

The designer (2026-10-27): "terrifying mod is too strong -- DREAD is an enemy only mechanic. stress has no effect on enemies."

- Dread is a foe mechanic: foes may put it on mercs; merc cards and mods never put it on foes. The Terrifying mod is cut.
- Stress does nothing to a foe: a foe that somehow holds Dread loses nothing (D-0281's 4% of max HP and D-0282's cap on it are gone).
- This amends D-0281 (the Terrifying mod, Dread on a foe) and D-0282 (the cap on Dread's foe HP loss); the rest of both stands.

## Consequences

- Old saves: an ability holding the Terrifying mod drops it (the card keeps its other mods and its full damage).
- design/ability-budget.md loses the Dread mod price and the foe side of Dread; the card texts and the glossary say Dread is stress each turn, nothing more.
- Dread stays in the engine and the budget table as a state for foe cards to use.
