---
id: D-0321
title: "v5 balance principles: progress every turn, XP Morale and Prestige grow together, one pegged value unit, choices over win rates, trust the RNG, iterate on paper then in code"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013, E-0026, E-0027, E-0029, E-0032]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

NOW item 8 (Balance). The designer, 2026-11-02: "so for balance what i need to review is the PRINCIPLES / core concepts. pls think, and figure out, then propose first. the actual balancing etc will be done by you in ultracode autonomously with the coding and stuffs, esp since coding will have a text ui u use to rapid test the game." Mid-turn: "in particular the game should have several ai modes like in v4, including a pure OFFLINE mode without ai. balancing can be tested there with quick plays if needed etc."

Claude's first draft measured everything against a reference schedule (Lv 9/14/18/20 at weeks 30/90/170/240) with numbered targets (win rates, weeks per level, quest pay multiples, recruit intervals). The designer rejected that framing (2026-11-02): "your \"one scheudle\" thing is terrible. dont do that. instead, measure by PROGRESS. that is, every turn there should be some kind of progress. forcing artificially schedule is bad. progress can be small. for example, big ones can be getting a new reecruit. small one is like get a ticket, which CAN improve or can just not improve (in late game). you can keep the scheulde as a ROUGH thing but definitely not measure against it. work point pegging can be adjustd as you test, eg.., 1 gold = 1 wp or 10 gold = 1 wp, just see which one works. but pegging definitely sounds like the right decision. the numbers dont settle here like the 1.2-1.35, test then after test u can do. for balancing initially definitely do pen and paper work, iterate until you get a good balance (not now, after we concept). same for the weeks rise steadily, dont number it. the goal is that XP and morale can both grow at roughly the same time. always next goal within reach is good. dont force win rates and rmb for win rates, player have agency on selecting which untis they want to recruit, what gear to equip, what relic to use, etc. keep that in mind esp for desgingin difficulties end game inc. combat. for recruit, do NOT artificially enhance them. let RNG do the work. path of exile see, initially junk rate is like 50%. at end game its like 99.9%. trust rng. but we do like path of exile system of there is always something better as a \"late game chase\". \"failure is soft, with no death spiral\" is w/e. its not a DESIGN / BALANCING principles. the princple of balance is to make playing the game feels good yet not too easy. in fact hard = good for me personally. data file is good, do NOT be afraid to test things, e.g., try formula, doesnt work, go to the table. DEFINITELy iterate." Then, on the amended list: "xp, morale, prestige should be ROUGHLY he same is ideal." and "ok sounds good."

## Decision

**The principles of v5's balance.** They carry no numbers: every number is set by testing (principle 12).

**The goal**
1. **Playing feels good, and it isn't too easy. Hard is good** (designer: "hard = good for me personally").

**What we measure**
2. **Progress every turn.** Every week brings some progress, big (a new recruit, a level-up, a building, a research) or small (a ticket, which may or may not improve the roster; late in the game, mostly not). Progress is the measure. A rough schedule may exist as a sketch (D-0302's reference path is one), but nothing is measured against it.
3. **The next goal is always within reach.**
4. **XP, Morale and Prestige grow at roughly the same pace.** None of the three becomes the lone wall in front of the next step.
5. **Growth slows as the base grows, and never stops** (Song of Syx; D-0291: the pressure is growth). How fast it slows is not numbered here.

**The economy**
6. **One value unit, pegged to gold.** The work point (D-0302) prices goods, upgrades, wages, quest budgets, Unknowns and the Market. The rate (1 gold = 1 WP, 10 gold = 1 WP, or another) is found by testing.
7. **Every currency always has a use;** nothing piles up with nothing to buy (E-0026, E-0027).
8. **Quests are the oomph:** they pay more than home work, and harder quests pay more (D-0305).

**Difficulty**
9. **The player's choices are the lever, not win-rate targets.** Difficulty, the late game and combat above all, is set for a player who chooses: which recruits to keep, what gear to equip, which relics to use, which rooms and squads to build. It is forgiving early; late, a carelessly built roster struggles (D-0297).
10. **Trust the RNG.** Recruits are never artificially enhanced. As the roster improves, the junk rate rises by itself, from about half early to nearly all late (designer: "path of exile see, initially junk rate is like 50%. at end game its like 99.9%"). There is always something better to chase, as Path of Exile's late game: a higher star, the right skills, better mods, a better relic.

**Method**
11. **Pen and paper first.** Once the concept is built, Claude balances on paper and iterates until the balance is good, then tests in code.
12. **One data file; numbers settle only after tests.** Every number lives in data tables, none in code. Try freely: a formula first, and a hand-made table when the formula doesn't hold (designer: "try formula, doesnt work, go to the table"). Iterate.
13. **Several AI modes as in v4, including a pure offline mode with no AI** (D-0211, D-0275: off, Luna, Sonnet, Haiku). Offline, the engine picks from its own deals at random. Balance runs and Claude's quick plays use offline mode.

## Consequences

- Earlier numeric targets are working sketches, not targets: D-0302's supply-to-demand band 1.2–1.35 and its reference path, D-0297's "+20% a level" and level spreads, D-0306's 85–115%/s band. Testing may move any of them.
- Balance metrics are progress metrics: weeks with no progress, the gap to the next goal, and whether XP, Morale and Prestige stay in step. They are not hit rates against a schedule.
- No "soft failure" or anti-death-spiral rule is a balance principle (designer: "its not a DESIGN / BALANCING principles").
- The balance work is part of the v5 build (D-0322).
