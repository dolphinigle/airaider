---
id: D-0206
title: "The v4 foe mod list: tiered mods that surprise, never force a new plan"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0116]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012, E-0017]  # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-24, on first seeing the mod list (D-0116, restated by E-0017 `migration.md`), in quick rounds:
- "most of the mods should have a stronger tier. For example brutal is 25%, then a 50% one"
- "charging doesnt seem implementable. bulwark bad. regenerating bad, thats probably just too much. instead make it have MORE hp instead. same as vampiric. mender similarly bad. volatile bad. treasure bad. do check path of exile enemy mods for more inspiration. start fight with xxx is good."
- "should have mods that change coins" · "like '-10% chance to flip heads against this enemy'"
- "the basic idea of mods is that they should NOT forc eplayers to completely change the playstyle, but to surprise them" · "changing a little of the playstyle is fine"
- On Claude's redraft (with Path of Exile's rare monster mods as input): "venomous etc bad. thick skinned bad. dodge/block should be 1 not two. echo token is a good idea, add it. echo is bosses only too, its mini relentles. piercing is good, should ignore blth blcok and dodge. no + version. the rest of the suggestions are bad, ignore. ill add a few more: 1 Strength at start. stun immunity. knocking (its attacks will knock enemies 1 space back), immovable" · "pls put notes taht enemy modse can be added as you we get inspired moving on."
- Earlier the same day: rename the foe mod Warded to Spellproof (D-0204 F31): "yes".

## Decision

Everything in D-0116 stands (the star table, stars paid from the threat budget, reward follows threat, the mod rules) except the mod list, which becomes:

**What a mod is for:** it surprises the squad and changes its play a little; it never forces a whole new plan. **The list grows as we get inspired** (designer), like the token list.

**Tiers:** most mods have a base tier and a `+` tier (Brutal / Brutal+), like the plus tokens; the `+` tier costs more threat.

| mod | base | + |
|---|---|---|
| **Damage** (at most 1) | | |
| Brutal | deals 25% more | 50% |
| Enraged | below half HP, deals 30% more | 60% |
| Deadly | 15% crit chance | 30% |
| **On hit** | | |
| Hexing | its hits give 1 🕯 Cursed | 1 Cursed+ |
| Piercing | its hits ignore 🛡 Block and 💨 Dodge | — |
| Knocking | its attacks push the target 1 rank back | — |
| **Coins** (at most 1) | | |
| Murky | mercs flip −10 points heads chance against it | −20 |
| **Toughness** (a big body gets at most 1) | | |
| Hulking | +25% HP | +50% |
| Armored | +25% Physical Defense | +50% |
| Spellproof (was Warded) | +25% Defense vs Fire, Frost, Lightning, Chaos | +50% |
| Stubborn | +25% Debuff and Stun resistance | +50% |
| Unshakable | can't be stunned | — |
| Immovable | can't be moved | — |
| Riposting | ↩ Riposte at 25% of its hit, once a round | 50% |
| **Starts the fight with** | | |
| Shielded | a shield of 25% of its HP | 50% |
| Elusive | 1 💨 Dodge | 1 Dodge+ |
| Bracing | 1 🛡 Block | 1 Block+ |
| Sealed | 1 🔰 Ward | 2 Ward |
| Primed | 1 💪 Strength | 1 Strength+ |
| **Speed and aura** (at most 1 each) | | |
| Hasted | +2 speed | +4 |
| Commander | other foes deal 15% more while it lives | 30% |
| Ominous | while it lives, mercs flip −5 points heads chance on everything | −10 |
| Dreadful | its hits add 6 stress | 12 |
| **Bosses only** | | |
| Relentless | two actions a round | — |
| Echoing | starts the fight with 1 🗣 Echo (its first action fires twice): a small Relentless | 2 Echo |

**Cut:** Charging, Bulwark, Regenerating, Vampiric, Mender, Volatile, Treasure (designer); Venomous / Searing / Bloodletting, Thick-skinned, and Claude's Path of Exile picks Soul-eating, Undying, Dispelling and Thorny (designer); Executioner and Splitting stay cut.

Working (Claude):
- mod names are working; the designer renames;
- about 1 dealt mod in 3 comes at its `+` tier; prices (threat ×) for every tier come from a re-run of E-0012's sim;
- Steadfast folds into Stubborn and Unshakable; Stubborn and Unshakable are never dealt together;
- Knocking's push lands at the foe card chance minus Move resistance (D-0204, D-0207); Immovable is 100% Move resistance;
- Spellproof and Armored skip a family weak to one of their types (D-0116's weakness rule); if play shows a `+` Defense tier hard-countering a one-type squad, it keeps its base tier only;
- Ominous is an aura: it needs its carrier in ranks 1–3, like Commander.

## Consequences

- design/enemies.md (Stars and mods) carries the list, citing D-0116 → D-0206.
- The v4 balance pass prices the new and tiered mods (design/v4-scope.md, owed item 2).
