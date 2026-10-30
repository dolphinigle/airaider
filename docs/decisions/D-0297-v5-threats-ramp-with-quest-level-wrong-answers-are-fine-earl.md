---
id: D-0297
title: v5 Power by level: skill level is the main lever, foes grow by a tuned table
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0029]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0029 found the Power model works (a fight is one Power check; the right answer is a 10–40% Power discount) and that brute force is bounded: a stupid-optimized squad is 4–6 levels ahead of a typical one, mostly by stacking defense. But nothing ramps with level: battle mods hit the same at level 1 and level 18. The designer, 2026-10-30: "we also want the difficulty to increase as level goes, so for example, at leevel 1-3 you can reasonably clear most quests even with wrong types etc. on level 18 you must have the right types,a nd good gear, and somewhat decent mods".

## Decision

- **Difficulty rises with level** (designer): at levels 1–3 most quests can be cleared with the wrong types; at level 18 the squad needs the right types, good gear and decent mods.
- **Battle mods don't ramp** (designer, 2026-10-30, on Claude's draft of battle mods growing in severity and count with level: "no disagree with battle mods").
- **The skill level is the main lever for a merc's Power** (designer: "the skill level should be the main tune for player level"). **The extras come from gear, Comfort and unique room effects** (designer: "the extra \"mods\" are from gears, comfort, and some unique room effects etc.").
- **The spread is narrow** (designer: "best squad from normal should be able to play like 1 level. stupid optimized 2-3? those are too wide"): the best squad from a normal roster plays about 1 level above a typical squad; a stupid-optimized one 2–3 levels.
- **The foes' growth per level is a tuned table, not a formula** (designer, 2026-10-30: "i think just make so the enemy \"increase\" in everything isnt linear but tailored wiht a table."): each quest level sets the foes' HP, damage and the rest by hand.

Claude's notes, for the designer's ruling:
- **A level is worth about +20% damage and +20% HP.** E-0029's Power spreads, read at that step: the best normal squad is 0.9 levels ahead of a typical one on average, a stupid-optimized one 2.6; at +10% it was 1.6 and 5.1. The wide outliers are Immune-to-X fights where the typical squad lacks the type, which is meant to be a hard gate. (At +15%: 1.1 and 3.5.)
- **The table makes the ramp:** early rows keep the foes level with a bare merc of that level, so the wrong types still win; later rows run ahead of the skill level alone, so by level 18 gear, Comfort and room effects must close the gap, and the answers' 10–40% discount (E-0029 C) becomes the difference between winning and losing. The battle mods stay the same; what rises is how little slack the squad has.
- **Defense stacking is the optimizer's route** (E-0029 D); worth watching in the rerun, but no cap yet.

## Consequences

- Gear, Comfort and rooms get a clear late-game job: closing the gap the foe table opens.
- The table itself is balance, made in the build; no rerun for now (designer, 2026-10-30: "nah just keep the table idea in the docs. i thik good enough then.").
