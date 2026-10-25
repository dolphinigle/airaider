---
id: D-0233
title: Mod tweaks: Haste, Slow and Marked mods cost nothing; ally moves +10%; Reckless +30%; no 100%-to-land text
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0232]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0232 priced ability mods by the budget. The designer, 2026-10-25: "remove the "100% to land" text on debuffs -- useless. the haste/slow/mark should not change damage. rallying etc should add 10%. reckless should add 30% more since players can play with the vuln."

## Decision

Everything in D-0232 stands except:
- **Haste, Slow and Marked mods don't change damage or healing** (Debuffing: Slow, Debuffing: Marked, Hastening).
- **Ally-move mods (Rallying, Sheltering) give 10% more**, like the self-move mods.
- **Reckless gives 30% more** (players can play around the Vulnerable it puts on you).
- **A land chance shows only when it is under 100%**: "100% to land" is never written.

## Consequences

- design/ability-budget.md carries it.
