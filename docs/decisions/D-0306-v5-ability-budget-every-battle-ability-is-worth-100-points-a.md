---
id: D-0306
title: v5 ability budget: every battle ability is worth 100 points a 5 seconds, priced from one table
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0029]
sources: [archive/v4/design/ability-budget.md]
---

## Context

The designer (2026-11-01), before reviewing D-0296's 3-ability draft: "pls write budgeting first for skills. see v4 budgeting document for what it means. then propose the budgeting to me." v4 priced every card from one table: 100 points plus what its drawbacks pay, within ±15% (archive/v4/design/ability-budget.md). v5 fights are autobattles on cooldowns (D-0293), answered by shapes (D-0295), with weak tokens (D-0296) and fights read as Power checks (E-0029, which found area strong in 3-foe fights and utility underpriced).

## Decision

Claude's draft, for the designer's ruling. All prices are the balancer's to tune; the rules are the proposal.

- **A point is 1% of a standard hit. An ability is worth what it does every 5 seconds:** its points per use × 5 ÷ its cooldown. **Baseline: 100% to one foe every 5s = 100.** On budget is 100 ± 15.
- **New mechanics are priced first** (from v4): no ability uses an effect the table doesn't price.
- **One hit per use** (D-0296: no "twice"). Speed costs nothing: fast hits pay for themselves against Thorns, slow ones against Evasive (D-0295's opposed pairs).
- **Area:** every foe counts 2× its per-foe %; every other foe (a splash) 1×; two foes 1.5×. Priced above v4's 1.6 for three because E-0029 found area strong.
- **Random target:** ×0.8 (a drawback, D-0296; it answers Single target).
- **Can't be dodged:** ×1.1.
- **Tokens, per use:** Weak 15, Weak+ 30, Strength 15, No Heal 20 (their size); on every foe or ally ×2. A token on a cooldown under 5s counts × cooldown ÷ 5, since a foe or ally spends about one a 5 seconds and the rest are wasted.
- **Timed states, per second up to the next use:** 30% less damage taken 6, +30% dodge 6, can't heal 5.
- **Heals:** their % (healing stays rare, D-0293).
- **A skill passive** (Unarmed's dodge) is paid by its skill: each of its abilities sits that many points under 100.
- **Not in the budget:** damage type (all equal; the battle mods price them), level and stars (they scale damage), mods (about +10 each, D-0294), foes (their own threat table).

**The draft scored** (D-0296's 3 abilities, with the no-"twice" replacements): 33 of 42 on budget. Over: Sweep 120, Impale 125, Sidestep Kick 120. Under: Rally 57, Shield Wall 53, Bulwark 67, Consecrate 68, Inferno 75, Frost Nova 81. The support and area-token abilities fall short most, as E-0029 found; a fix raises their numbers, not their parts (v4's rule).

## Consequences

- D-0296's abilities are fixed to the budget once the rules are ruled.
- The balancer tunes the prices, not the rules.
