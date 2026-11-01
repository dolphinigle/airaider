---
id: D-0306
title: v5 ability budget: every battle ability is worth 100%/s, priced from one table
status: accepted          # proposed | accepted | rejected | superseded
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

**The budget is in %/s** (designer, 2026-11-01: "the budget should be based on the x%/s"). Claude's draft restated in it:
- **An ability's worth is its value per second:** its value per use ÷ its cooldown, where 1% is 1% of a standard hit. **Baseline: 100% to one foe every 5s = 20%/s. On budget is 17–23%/s** (± 15%).
- **New mechanics are priced first** (from v4): no ability uses an effect the table doesn't price.
- **One hit per use** (D-0296: no "twice"). Speed costs nothing: fast hits pay for themselves against Thorns, slow ones against Evasive (D-0295's opposed pairs).
- **Area:** every foe counts 2× its per-foe %; every other foe (a splash) 1×; two foes 1.5×. Priced above v4's 1.6 for three because E-0029 found area strong.
- **Random target:** ×0.8 (a drawback, D-0296; it answers Single target).
- **Can't be dodged:** ×1.1.
- **Tokens** count their size per use (Weak 15%, Weak+ 30%, Strength 15%, No Heal 20%), on every foe or ally ×2, and are worth at most their size every 5 seconds (Weak 3%/s, Weak+ 6%/s, Strength 3%/s, No Heal 4%/s), since a foe or ally spends about one a 5 seconds and faster ones are wasted.
- **Timed states** are worth their %/s while up × the share of time they are up: 30% less damage taken 6%/s, +30% dodge 6%/s (both: foes deal about 20%/s to the merc they hit), can't heal 5%/s.
- **Heals:** their %, like damage (healing stays rare, D-0293).
- **A skill passive** (Unarmed's dodge) is paid by its skill: each of its abilities sits that many %/s under 20.
- **Not in the budget:** damage type (all equal; the battle mods price them), level and stars (they scale damage), mods (about +10% each, D-0294), foes (their own threat table).

**Default is 100%/s** (designer, 2026-11-01: "so default is 100%/s. shield wall is bad change it to like 80% damage and a permanent -10% less damage taken. sidestep kick bad. just add a 10% permanent dodge cahcne. dark magic hex bad, just say enemy cannot heal for 3s. drain life bad, just give strength to self or ally. animal companion should have more, like five. and dont \"name\" it like that we want ai to pick the name. name it generically like fast attack etc. animal companion should have a buffing ability and a debuffing ability too. and a random enemy x times hit. again dont forget the principle, we want to keep combat simple-ish in this version"). The unit is rescaled: **the default ability deals 100%/s to one foe; on budget is 85–115%/s**; a hit's size is its %/s × its cooldown. Every price above scales ×5 with it: tokens Weak 15%/s, Weak+ 30%/s, Strength 15%/s at a cooldown of 5s or less (× 5 ÷ cooldown above); **passives** (an ability's or a skill's; fixed from the fight's first second, never stacking, D-0296): X% less damage taken or +X% dodge is worth X%/s; can't heal 25%/s while it lasts. Timed self-buffs are gone (D-0296: permanent and small instead). Random hits split their %/s over several hits, each at a random foe.

**The draft scored** (D-0296's 3 abilities, with the no-"twice" replacements): 33 of 42 on budget before the review (old 20%/s scale). Over: Sweep 24%/s, Impale 25, Sidestep Kick 24. Under: Shield Wall 10.6, Rally 11.4, Bulwark 13.4, Consecrate 13.6, Inferno 15, Frost Nova 16.2. The support and area-token abilities fall short most, as E-0029 found; a fix raises their numbers, not their parts (v4's rule).

After the review (D-0296) all 44 abilities sit at 90–105%/s. **Approved** (designer, 2026-11-01: "ok looks good. you can save and record."). The rules are approved; the prices stay the balancer's.

## Consequences

- D-0296's abilities are fixed to the budget once the rules are ruled.
- The balancer tunes the prices, not the rules.
