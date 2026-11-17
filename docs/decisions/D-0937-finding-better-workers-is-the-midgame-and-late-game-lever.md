---
id: D-0937
title: Finding better workers is part of the design in the midgame and late game; the spine budgets for it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0936 fixed Morale's price and made the requirement climb steeply. The designer then framed it, 2026-11-17, verbatim:

> yup. so "optimization" just means you can get more WP per merc

The balancing guide's spine assumes a 2★ Job skill, which stops at 9 (the star cap, D-0298). I proposed budgeting Skill Star-up into the spine. The balancer pointed out that D-0632 switched Star-up off ("it should be via a very very rare item in endgame"), so that lever does not exist. The designer, verbatim:

> yes so midgame/late you need to find better workers is part of the design

## Decision

1. **A worker's Job skill is capped by its star** (D-0298), and Star-up stays off (D-0632). A 2★ worker tops out at skill 9.
2. **In the midgame and late game, the player raises WP per merc by finding better workers:** recruits with higher-star Job skills, from the Inn's quality rows, the Wanted notice and quests, as well as buildings, Effectiveness, tiles and chains.
3. **The spine budgets for it.** The competent player's Job skill star rises over the game as better workers are found. The 2★ worker who is never replaced is the floor. The steep Morale requirement (D-0936) rewards the gap.
4. The pace (the star a competent base's workers hold by level or week) is the balancer's, read from what recruiting actually offers.

## Consequences

- The balancer re-derives the spine with a rising worker star and checks that the auto-player hires better workers into Jobs as a sensible player would.
- D-0468 (players hate replacing units) is about the fighters a player grows. Swapping a home Job to a better worker is the intended play here. The old worker can still fight, train or be let go.
