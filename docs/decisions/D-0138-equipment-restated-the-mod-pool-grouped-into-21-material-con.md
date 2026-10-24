---
id: D-0138
title: "Equipment restated: the mod pool grouped into 21 material concepts"
status: superseded         # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0136]
superseded-by: D-0139    # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0136 closed the v4 mod pool. The designer then set what a material's traits are, as concepts: "material concepts: STR, DEX, INT, CHA, CON, LUK, PHYSICAL, FIRE, LIGHTNING, FROST, CHAOS. then reverse engineer from the mods what families are still ungrouped". Over two more rounds the designer added "stress mods, coin mods, healing, shield, damage, non-combat (xp gain, home stress)", cut attribute concepts down to what is directly related ("str should also have the +damage since str attribute passively gives damage. same with int and the exp, cha and the gold gain"), removed two mods ("remove breakdown resist nad haunted") and added four concepts ("add a tempo item, dodge item, defense item (defense just less damage), debuff item").

## Decision

Everything in D-0136 stands (engine-rolled mods, the AI only names and flavors the kit, positive mods only, no damage-type resistances, no foe-family or place mods) except:

**A material's traits are concepts.** Each material has 1–2 concepts (Claude). An attribute concept holds the +1 to the stat and the stat's own passive; nothing else.

**The roll** (Claude): for each mod, pick a source first, each of the material's concepts and the open pool getting an equal share (one concept: 1/2 and 1/2; two concepts: 1/3 each), then a random mod from it among those that fit the merc. If the source has nothing that fits or left, the mod comes from the open pool. No mod twice.

**The pool: 54 mods in 21 concepts** (sizes working)

| Concept | Mods |
|---|---|
| **STR** | +1 STR · 10% increased damage |
| **DEX** | +1 DEX · +1 speed coin |
| **INT** | +1 INT · 10% increased XP |
| **CHA** | +1 CHA · 10% increased quest gold |
| **CON** | +1 CON · 10% increased max HP |
| **LUK** | +1 LUK · +1% heads chance |
| **Physical / Fire / Lightning / Frost / Chaos** | 15% increased damage of that type (one concept each) |
| **Damage** | 5% increased damage, healing and shields · 15% increased damage with 0-cooldown abilities · with cooldown abilities · with abilities that hit more than one foe · against debuffed foes · against bosses · against shielded or armored foes · 20% increased damage at full HP · up to 30% increased damage, the more HP you have lost · 25% increased damage in round 1 |
| **Coin** | 5% crit chance · +5% crit chance below 50% HP · once per fight, re-flip an attack that came up badly (under 20% heads) · +2 to one skill the merc has · +2 max coins (raises the kit's cap) |
| **Healing** | 15% increased healing · 10% increased healing and shields · 15% increased healing on allies with a negative status · 15% increased healing and shields received |
| **Shield** | 15% increased shields · a 10% max HP shield at fight start · 30% of healing past full HP becomes a shield |
| **Stress** | 15% less stress taken |
| **Non-combat** | 20% more stress removed at the Tavern and when resting |
| **Tempo** | +3 speed coins in round 1 · +1 speed coin below 50% HP · 8% chance to act twice · 10% chance an ability skips its cooldown · one random buff for 2 turns at fight start (Claude's placement) |
| **Dodge** | +1 dodge charge at fight start · +1 dodge charge the first time HP falls below 25% (once per fight) |
| **Defense** | 5% less damage taken |
| **Debuff** | +10% debuff resistance · +20% resistance to Bleed, Poison, Burn, Shock, Chill · +20% resistance to the other debuffs · 15% increased status potency · +1 coin on your debuff flips (Claude's placement) · debuff resistance capped at 75% |

Removed from D-0136: 25% Breakdown resist and the stress-scaling damage mod.

## Consequences

- D-0136 is superseded; design/equipment.md is rewritten from this record. The hone is D-0137.
- Concept names are the display names for now; the AI names materials and kits from them.
- Next: prices, the E-0013 C2 re-run and the E-0012 re-run.
