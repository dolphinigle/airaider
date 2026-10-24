---
id: D-0207
title: Move resistance for every unit, and a heal-cut token
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-24, while ruling the foe mods (D-0206): "immovable (oh yeah should also add movement resistance to stats)" · "aslo on previous debuff work, should add a debuff token that reduce healing taken by 50/75 -- almost excluslivey ifnflicted by enemies only."

## Decision

Adds to the resistances (D-0179 → D-0181) and the token list (D-0182 to D-0187); everything there stands.

- **Move resistance:** every unit, merc and foe, has a Move resistance %. A forced move (push, pull, Knocking) lands at the card's chance minus the target's Move resistance, shown before the target is picked, like a token. Darkest Dungeon's Move resist.
- **A heal-cut token** (working name 💔 **Grievous**): healing the holder receives is cut by 50%, Grievous+ by 75%. Almost only foes inflict it.

Working (Claude):
- Move resistance starts at 10% for everyone (like Debuff resistance); traits, gear and mods raise it; Immovable and Grappled are 100%;
- a unit's own moves and ally swaps always land (D-0205);
- Grievous follows the token rules: spent one copy per heal received (Regen ticks included), cap 3 per tier, expires after 3 untouched turns, no opposite; shields are not healing and are unaffected.

## Consequences

- design/statuses.md lists Move resistance and Grievous; design/mercs.md lists Move resistance with the merc's resistances.
- Foe kits get Grievous where a family wants an answer to healing, during the build.
