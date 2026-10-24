---
id: D-0197
title: "Gear mods that touch statuses, restated in the new status vocabulary"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0139]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

The status pass (D-0177 to D-0196) removed status flips, per-ailment resistances and dodge charges. The gear mod pool (D-0138 → D-0139) still used them. A translation, not a design change: the same intent in the new terms. The designer asked for the cleanup before the v4 build, 2026-10-24: "ok cleanup, write everyting, record."

## Decision

Everything in D-0139 stands except these mod lines (pool in design/equipment.md):
- **Flexible:** "one random buff for 2 turns at fight start" → **one random good token at fight start**.
- **Translucent:** "+1 dodge charge" → **+1 Dodge** (as D-0184 already reads it), both lines.
- **Warded:** "+10% debuff resistance · +20% resistance to Bleed, Poison, Burn, Shock, Chill · +20% resistance to the other debuffs · 15% increased status potency · +1 coin on your debuff flips · debuff resistance capped at 75%" → **+10% Debuff resistance · +20% DoT resistance · +20% Stun resistance · 15% increased stack potency · +10% land chance on your bad tokens · Debuff resistance capped at 75%**.
- The kit's coin cap covers damage, heal and shield coins, and so the coins that set a stack's potency (D-0178); nothing flips to land any more.

## Consequences

- design/equipment.md says it. Merc abilities and foe kits get the same translation in E-0017 `migration.md`, applied when v4 ports the data.
