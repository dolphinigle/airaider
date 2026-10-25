---
id: D-0229
title: Blessed and Cursed at 20 heads points: a bit under the baseline because they work on every flip
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0228]            # e.g. [D-0003]
superseded-by: D-0230          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0228 set Blessed and Cursed at ±25 heads points (a Cursed foe missing 50%) to match the 50% token baseline. The designer, 2026-10-25: "blessed shoud be slightly lower because blessed heads chance is usable on MANY places, eg it works for both heal and damage. same with cursed."

## Decision

Everything in D-0228 stands except: **Blessed gives +20 points heads chance, Blessed+ +30; Cursed −20 and −30; a Cursed foe misses 40% of its attacks, Cursed+ 60%.** They sit a bit under the baseline because they work on every flip (heals, shields, attacks, not only damage).

Working (Claude): the budget keeps Blessed and Cursed at 60 a first copy (the smaller number on more actions is worth about the baseline).

## Consequences

- design/statuses.md carries it.
