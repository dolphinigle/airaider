---
id: D-0212
title: Ability details viewable everywhere; damage estimates show range and average
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0214          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, first playing v4 (2026-10-25): "need to be able to view ability details" · "and damage estimate on the skills" · "esp. during battle like damage 0-10 average 5".

## Decision

- **Every ability's full details can be opened wherever an ability is shown:** the fight's ability buttons, the merc sheet, level-up reveals, recruit sheets. Details: what it does in words, ranks it is used from and reaches, targets, power, damage type, coins flipped, every status with its numbers and land %, cooldown and uses, costs.
- **Every damaging (and healing or shielding) ability shows an estimate as a range and an average**, e.g. "dmg 0–10 · avg 5": on the ability button itself in battle, and per target when a target is hovered (the target's Defense, Block, Vulnerable and the rest included). Outside battle the estimate is the plain one (no target modifiers).

Working (Claude): the engine computes the range and the average (the average is the expected value of the real roll: heads chance, crits, multipliers, caps), so the text UI shows the same numbers; a test checks the average against simulated rolls.

## Consequences

- Extends the shown-before-picking rule (D-0178) from land % to damage.
