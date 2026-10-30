---
id: D-0297
title: v5 threats ramp with quest level: wrong answers are fine early and fatal late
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

- **Threats ramp with quest level** (designer): at levels 1–3 most quests can be cleared with the wrong types; at level 18 the squad needs the right types, good gear and decent mods.
- **An underleveled squad can't brute-force higher-level fights unless it is heavily optimized** (designer, 2026-10-30, the question behind E-0029 D).

Claude's draft of how, for the designer's ruling (numbers are balance):
- **Battle mods grow with quest level.** Each one has a severity that climbs: Resistant −25% at levels 1–3, −50% mid-game, −75% late, and Immune only late; Evasive's cut 50% → 75% → 90%; Thorns and Regenerating ×1 → ×2 → ×3. Early on a battle mod is flavor and a small tax; late it is the fight.
- **More battle mods per fight as levels rise:** 0–1 at levels 1–3, 1–2 mid-game, 2–3 late. Two threats at once is where a squad's wide answers pay.
- **The foes' Power grows a little faster than a level alone gives a merc** (for example foes +12% per level against +10% from the merc's level), so by level 18 the gap is about 35% and gear and mods must fill it. Early on a bare merc keeps up; late, gear and mods are required.
- **Cap the defense stack** (E-0029 D: the brute-force route): dodge from all sources tops out (say 40%), and Guarded-type cuts add rather than multiply. Then optimizing has to go through the answers, which is the point.
- Only if the rerun still shows brute force: a level-gap rule (as in Path of Exile), where foes above the squad's level get more Power for each level of the gap.

## Consequences

- Early quests are forgiving and teach the threats; late quests are about the roster's breadth, which serves D-0293's goal of rewarding a wide roster.
- Gear (smaller decision 9) and mod counts gain a clear late-game job: closing the foe curve's gap.
- Open: the ramp's numbers, checked by rerunning E-0029 at levels 1, 9 and 18 with the ramp.
