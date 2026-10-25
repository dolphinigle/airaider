---
id: D-0232
title: Ability mods priced by the budget: a mod is worth about 10 points; added effects pay their price minus 10
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0233          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Ability mods (D-0104, D-0206, D-0219) that add an effect paid with half the card's damage or healing (Debuffing: Weak, Heavy, Stunning, Purifying…). With the ability budget (D-0221) those prices can be computed. The designer, 2026-10-25: "now that we have budgeting, lets fix ability mods a bit. so previously we were too heavy handed with the ones like "heavy" (move enemies), halfing damage. use the new formulas then. for example, say an ability give you Block. then its 50% right? so reduce damage dealt by 40% (since mods give 10%). similarly for haevy it should just not reduce damage, just say "knock back 1 rank". its should be -10% but eh its fine. same as above i think should be 30% for these otherwiseits too weak. do a pass on that baance".

## Decision

- **A mod is worth about +10 points** of its card (D-0221 points).
- **A mod that adds an effect pays the effect's budget price minus those 10**, as less damage or healing, rounded to tens: a token copy (40 after the delay) → 30% less; Stun → 50% less (40% when the mod also adds a cooldown); a cleanse of everything → 50% less; Regen → 20% less; 2 Slow or Marked 2 turns → 10% less; Festering or a type Vulnerability → 20% less.
- **Moves are free:** Heavy just knocks back 1 rank; an ally-move mod just moves the ally (no extra power).
- **Double-edged mods give the self-cost's price plus 10** as more damage or healing: Reckless (1 Vulnerable on you) 40% more; Fraught (5 stress), Blood Price and Transfusion (10% max HP) 30% more; Measured (a round of cooldown) 20% more.

Working (Claude): debuff mods give 1 copy (was 2) so they fit the 30%; the rest of the mod list is unchanged.

## Consequences

- design/ability-budget.md carries the mod rule.
