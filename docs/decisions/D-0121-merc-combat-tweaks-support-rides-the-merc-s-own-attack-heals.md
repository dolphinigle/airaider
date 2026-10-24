---
id: D-0121
title: "Merc combat tweaks: support rides the merc's own attack, heals x0.8 with no cooldown, a 15% breather between fights"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0172            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer allowed merc-side changes in E-0012: "you can tweak balances here and there as needed (eg fixing buffs, removing/adding buffs/debuffs that works, tweaking stuffs that feels overpowered)". Later: "for all the decisions pls just decide yourself", with DD as the model.

What the sims found (`exp/x8`, `r2`, `round3-build.md`):
- Support cards sat unused in 70% of slots: under D-0041, "everyone acts once per round", a guard or buff costs the merc's attack.
- Riding support on an attack, DD style, cuts unused slots to 10-16%. Round 2's version used a generic hit; it must use the merc's own attack.
- Heals at ×0.8 with no cooldown trade evenly with cooldown heals. Dark Magic's stress price (D-0072) is real but weak.
- Without some recovery between fights, the attrition target (15-35% HP per fight) and the boss odds can't both hold. DD recovers through heal skills, camping and food.
- Merc and foe speeds needed fixed bands.

## Decision

- **Support rides the merc's own attack.** A guard, brace, taunt, shield or buff card also makes the merc's own best 0-cooldown weapon or magic attack, at 0.7 power. Every card is worth playing on the merc's turn.
- **Ally heals are ×0.8 with no cooldown,** capped at 15% of the target's max HP (D-0115). Dark Heal keeps its stress price.
- **A 15% breather between fights:** after each fight, every merc recovers 15% of max HP. It stands in for DD's camping and food, and it is the quest's attrition dial.
- **Foe speeds by role:** Skirmisher 6 (with HP ×0.6), Marker and Fodder 5, Striker, Caster, Horror, Healer and Bruiser 4, Guard 3, Brute 2. Foe speeds rise with level at the same rate as merc DEX heads.

## Consequences

- The breather size is tuned together with the number of fights per quest (D-0119) and with stress (D-0042) in quest design.
- Other merc-side findings stay open, in NOW.md:
  - debuffs as a whole layer are worth only 7-8 quest points;
  - guard, taunt and control are worth about 0 in the sim, which waits on the status rules.
