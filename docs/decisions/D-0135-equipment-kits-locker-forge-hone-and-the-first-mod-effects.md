---
id: D-0135
title: "Equipment: kits, locker, forge, hone, and the first mod effects"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0034 left gear for later. The designer's brief (2026-10-23, NOW step 5): materials with stars and levels are forged into a merc's equipment set; the set's LEVEL caps the coins of their skills; random mods, count skewed by material stars, kind by material traits; a rare item upgrades gear and can fail and destroy it.

On 2026-10-24 the designer added: "we dont want attach-able equipment, those are very annoying usually, we want something like darkest dungeon upgrade system, but with rng / gacha elements", and old gear kept in storage with a cap, pick one to delete when over. Claude proposed the frame below; the designer ruled the starting kit, the locker size and the hone odds, and agreed with the rest ("Agree with them"). Then the designer set the first mod effects.

## Decision

**Kits**
- A **kit** is a merc's whole equipment set: one item, bound to that merc, no slots, never moved between mercs.
- A kit has a **level**, a **star** and **0–4 mods**.
- **Kit level caps the coins of the merc's battle abilities** (damage, heal, shield, status flips). Checks are not capped. Tuned so on-level gear rarely bites (Claude, E-0012 re-run).
- **Starting kit:** level 1–2, 1★, no mods (designer).

**Locker:** 4 kits per merc, **1 worn and 3 spare** (designer). Swapping between quests is free. Forging past 4 means scrapping one, for nothing back.

**Forge:** a material plus gold makes a new kit for one merc.
- Material level → kit level. Material stars → kit star and mod count (working: 1★ 0–1, 2★ 1, 3★ 1–2, 4★ 2–3, 5★ 2–4, 4 rare). Material traits → which mods are likelier.
- Per mod, the engine deals about 3 options that fit the merc, weighted by the traits; the AI picks one and names the kit (E-0013 B: free AI picks collapse).
- No mod twice on one kit.

**Hone:** a rare item, with a chance of success **set by the kit's star**, about 70% from 1★ to 2★ down to about 10% from 4★ to 5★ (designer). A fail destroys the kit. No pity. Open: whether a hone raises the kit's star or its level.

**Prices** are Claude's: the E-0013 C2 economy is re-run with gear, aiming at about 20–30% of spend.

**Mod effects, first list** (designer, 2026-10-24; sizes are the designer's; names come later, with the traits: "we start with effects first. naming will be done together with traits")
- +1 STR · 10% increased Physical damage
- +1 DEX · +1 speed coin
- +1 INT · 10% increased XP gain
- +1 CHA · 10% increased healing and shields
- +1 CON · 10% increased max HP
- +1 LUK · 5% crit chance · 1% increased heads chance on coin flips
- 10% increased elemental damage (Fire, Frost, Lightning) · 10% increased Chaos damage
- 15% less stress taken · 15% increased healing received
- **+1 to one skill** (Swordsmanship and so on), offered only if the merc has that skill
- **+2 max coins:** raises the kit's coin cap
- **Debuff resistance:** +10% debuff resistance · +20% resistance to the damage-type debuffs (Bleed, Poison, Burn, Shock, Chill) · +20% resistance to the other debuffs. **Debuff resistance is capped at 75%** (designer: "pls save this").
- **8% chance to act twice**

**No damage-type resistances** on gear (designer: "otherwise we fall into the poe "have to max res" problems").

## Consequences

- D-0034's "no gear for now" ends. Gear is now the source of crit chance (D-0092 left it open) and of debuff resistance. D-0070's "% per type only from traits/gear" no longer includes gear.
- design/equipment.md is written from this record.
- Still open: more mods, material traits and their names, the hone's target (star or level), prices, then the C2 and E-0012 re-runs.
