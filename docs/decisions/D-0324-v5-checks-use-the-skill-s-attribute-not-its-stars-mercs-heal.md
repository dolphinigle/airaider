---
id: D-0324
title: "v5 checks use the skill's attribute, not its stars; mercs heal a fixed share after each fight; production takes make-until targets"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
amends: [D-0300]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0039]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0039's balance rounds and hand playtests found three problems:
- Checks were mostly a tax. In round 5, Claude counted the skill's stars in the check odds.
- The front merc loses HP fight after fight in a run, and the autobattler has little healing.
- Gold piled up while every build waited on wood. A workshop's checklist makes the ticked good with the lowest stock (D-0300), so a player can't push one good.

The designer, 2026-11-02, reading the build report: "checks should ignore skill stars. instead check should take attributes into acc. maybe say athletics who is na str check, each str is +10% of that. so 5 athletics with 12 str is 6 athletics (+20%). -- healing: our combat systme of autobattler doesnt lean towards healing. instead, just add a fixed healing after each fight, eg 20% or 15%. gold piles up while wood blocks is probably a game thing, probably instead of checklist in the production maybe slider? but probably too complicated, so instead have to add a way to indicate "i want 100 wood" so you DONT have to have both 100 stone and wood to get that? but yea balancer, pls fix."

## Decision

1. **Checks ignore skill stars; the skill's attribute counts instead.**
   - Each attribute point above 10 adds 10% of the skill level to the check (designer: "5 athletics with 12 str is 6 athletics (+20%)").
   - The effective check level is skill level × (1 + 0.10 × (attribute − 10)).
   - The odds compare that level with the quest's. The balancer sets the odds curve.
   - Claude's reading: points below 10 lower the level the same way.
   - Stars still do what D-0298 gives them (caps and growth), just not in checks.
2. **A fixed heal after each fight.** After every fight in a quest run, each merc in the squad heals a fixed share of max HP (designer: "eg 20% or 15%"; sketch 15%).
   - The autobattler stays light on healing abilities (D-0293).
   - Claude's reading: injuries still heal only at the base, in the Infirmary (D-0305).
3. **Make-until targets in production.** In a workshop's checklist the player can set a target for a ticked good ("I want 100 wood").
   - The workshop works only on ticked goods below their target.
   - Among those, it makes the good with the lowest stock first, so the player can push one good without stocking the others.
   - A ticked good with no target works as before, under D-0300's lowest-stock rule.
   - This amends D-0300's production rule. The rest of D-0300 stands.
4. **Gold piling up while wood blocks** is the balancer's to fix, with the target as the player's tool (designer: "but yea balancer, pls fix").

## Consequences

- quests.md drops the star term from check odds. combat.md and quests.md gain the heal after each fight. base.md's production rule gains targets, and its "no make-until targets in v5" reading goes.
- The text UI and the GUI get a target control on the workshop's checklist. The auto-player sets targets for the goods its goals lack.
- E-0039 round 6 builds and tunes these.
