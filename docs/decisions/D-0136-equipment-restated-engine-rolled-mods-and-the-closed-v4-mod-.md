---
id: D-0136
title: "Equipment restated: engine-rolled mods and the closed v4 mod pool"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0135]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0135 set the kit frame and a first list of mod effects. Four more rounds with the designer on 2026-10-24 grew the list, using Darkest Dungeon's quirks (`docs/reference/dd-quirks.md`) and the ability modifiers (E-0007 `brainstorm.md`) as inspiration. The designer also changed who picks the mods: "ENGINE picks the equipment mods based on the material traits randomly then ai flavors it." Closing the pool, Claude asked "solid enough list?" and the designer agreed. Names come later, together with the material traits (designer: "we start with effects first. naming will be done together with traits").

## Decision

Everything in D-0135 stands (kits, the 4-kit locker, starting kit, coin cap on battle abilities only, forge, hone, prices), except:

**The engine rolls the mods; the AI only names and flavors the kit.**
- The material's stars set the mod count. Each mod is drawn at random from the pool, weighted by the material's traits, among the mods that fit the merc. No mod twice on one kit.
- The AI writes the kit's name and look; it never chooses effects. This matches quests (D-0132: engine picks, AI writes).

**Mods are positive only.** Negative effects belong to the coming merc traits, which draw from the same effect pool (designer: "the negatives are only for merc traits yea not for mods"; "keep the concepts").

**No foe-family or place mods.** Families already carry damage-type weaknesses (D-0066), and AI-made families grow over time, so damage-type mods do that job (designer: "we have damage types instead").

**The v4 mod pool** (sizes are working, "theyll get nudged later"):

| Group | Mods |
|---|---|
| **Attributes** | +1 STR · +1 DEX · +1 INT · +1 CHA · +1 CON · +1 LUK |
| **Damage** | 10% increased damage · 5% increased damage, healing and shields · 15% increased Physical / Fire / Frost / Lightning / Chaos damage (one mod each) · 15% increased damage with 0-cooldown abilities · 15% increased damage with cooldown abilities · 15% increased damage with abilities that hit more than one foe · 15% increased damage against debuffed foes · 15% increased damage against bosses · 15% increased damage against shielded or armored foes · 20% increased damage at full HP · up to 30% increased damage, the more HP you have lost · up to 25% increased damage, the more stress you have · 25% increased damage in round 1 |
| **Healing and shields** | 10% increased healing and shields · 15% increased healing · 15% increased shields · 30% of healing past full HP becomes a shield · 15% increased healing on allies with a negative status |
| **Coins and crits** | 5% crit chance · +5% crit chance below 50% HP · +1% heads chance · once per fight, re-flip an attack that came up badly (under 20% heads) · **+2 to one skill the merc has** · **+2 max coins** (raises the kit's cap) |
| **Speed and tempo** | +1 speed coin · +3 speed coins in round 1 · +1 speed coin below 50% HP · 8% chance to act twice · 10% chance an ability skips its cooldown |
| **Defense** | 10% increased max HP · 5% less damage taken · a 10% max HP shield at fight start · +1 dodge charge at fight start · +1 dodge charge the first time HP falls below 25% (once per fight) · one random buff for 2 turns at fight start · 15% increased healing and shields received (designer: "the one that increase healing should also increase shield") |
| **Debuffs** | +10% debuff resistance · +20% resistance to the damage-type debuffs (Bleed, Poison, Burn, Shock, Chill) · +20% resistance to the other debuffs · **debuff resistance is capped at 75%** · +1 coin on your debuff flips · 15% increased status potency (the statuses you apply are stronger) |
| **Stress** | 15% less stress taken · 20% more stress removed at the Tavern and when resting · 25% chance to resist a Breakdown (only if D-0079 makes 100 stress a Breakdown) |
| **Economy** | 10% increased XP · 10% increased quest gold |

About 56 mods, with "+2 to one skill" counted once. **No damage-type resistances** (D-0135).

**Left out on purpose** (designer): on-kill and on-crit triggers ("way too useless for some builds"), debuffs lasting longer and heals that cleanse ("OP"), −1 cooldown, +1 coin on all checks, dodging an injury, after-fight heals, single-target damage, on-hit debuff chance, targeting weight, squad auras, cheaper Infirmary, extra ticket chance.

## Consequences

- D-0135 is superseded; design/equipment.md is rewritten from this record.
- Gear is the source of crit chance (D-0092) and of debuff resistance.
- **Next:** material traits and the mod names, together; the hone's target (star or level) is still open; then prices, the C2 re-run and the E-0012 re-run.
