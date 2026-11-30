---
id: D-1000
title: Quest mods get stars by difficulty; Regenerating, Evasive, Thorns and Resist scale steeply by star; Weakness is a flat 2x; Swarm stays at 5 and is no difficulty lever
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0371]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

> **Superseded in part by D-1185 (2026-11-30):** the Resist row of item 2 (x0.7 / 0.5 / 0.3 / 0.1 / 0.01 by star) and the reading "Immune folds into Resist's top stars": Resist is now a flat x0.5 with no star (D-1103 point 746). The counter mods' stars had already gone with R99.

## Context

The balance pass after the quest rework (E-0371, D-0998) left an empty squad winning medium and hard cards 35-39% of the time against the ~10% target (BT-014): the mods are mild and flat, so raw foe strength does the work and general items lift as much as counters. The designer asked (2026-11-18, verbatim):

> (1) i think i want stronger enemy mods then? for example, weakness/resistance currently is how many mroe damage? same with regen etc. I think the mods should have STARs too, with easy quest mods having like lower stars, while medium/hard/nightmare having higher stars. the T3 items should be more effective this way since, e.g., regen is rougher so having anti regen will have a larger effect. what do u think?

Claude showed the flat numbers (Weak x1.5, Resist x0.7 / immune x0.35, Regenerating 9% max HP a second, Evasive next hit -90% renewed every 2.5 s, Thorns 100%, Swarm 5 foes) and proposed stars by difficulty (easy 1, medium 2, hard 3, nightmare 4, half a star of spread) with a per-star table. The designer, 2026-11-18, verbatim:

> regen: 5, 10, 20, 40, 80. evasive should be both next hit cut and evasion gain rate. thorns: 50, 100, 200, 400, 800 maybe. resist: 0.7, 0.5, 0.3, 0.1, 0.01. weakness: should be flat 2x, no rarity. | swarm: no, 5 is max. dont use this as the key difficulty lever. instead can brainstorm more ideas adjacent to the regenerating etc?

## Decision

1. **Quest mods have stars;** easy quests deal low-star mods, medium, hard and nightmare higher ones.
2. **Per star, 1★ to 5★:**
   - **Regenerating:** 5 / 10 / 20 / 40 / 80 (% of max HP a second, as the current 9% is read).
   - **Evasive:** both the next-hit cut and how fast the evasion comes back grow with the star.
   - **Thorns:** 50 / 100 / 200 / 400 / 800 (% of a hit reflected), "maybe".
   - **Resist:** damage taken x0.7 / 0.5 / 0.3 / 0.1 / 0.01.
3. **Weakness is a flat x2,** no star.
4. **Swarm stays at most 5 foes** and is not the key difficulty lever.
5. **More mods adjacent to Regenerating and the others** are to be brainstormed with the designer.

## Consequences

- Claude's readings, to confirm in the brainstorm: stars follow difficulty (easy 1★, medium 2★, hard 3★, nightmare 4★, half a star of spread; 5★ the top of the nightmare's spread); the star shows on each mod chip in its rarity colour (D-0996); Immune folds into Resist's top stars; elite mods stay unstarred, one per nightmare on top.
- Evasive's two numbers per star are Claude's to propose.
- The counters (the coatings switch their mechanic off for the fight, D-0983, D-0998) grow in worth with the star while general items stay flat; the balancer lowers raw foe strength so the right items keep their targets.
- Not built yet; built with whatever the brainstorm adds, then rebalanced.
