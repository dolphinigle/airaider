---
id: D-0325
title: "v5 the attribute bonus is universal: every skill with an attribute gains 10 percent of its level per point above 10, at home and in checks"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0039]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0324 set a rule for checks: each point of the skill's attribute above 10 adds 10% of the skill level ("5 athletics with 12 str is 6 athletics (+20%)"). Until then D-0298 gave a non-battle skill's attribute only +1% worker output a point. The designer, 2026-11-02, right after D-0324: "the "attribute affect skills" shoudl be unviersal btw, including for homebase stuffs".

## Decision

**A skill's attribute changes the skill's level everywhere the skill is used:** at home (work points and Job output, D-0302) and in checks (D-0324).
- The effective level is skill level × (1 + 0.10 × (attribute − 10)).
- Points below 10 lower it the same way (Claude's reading, as in D-0324).
- This replaces D-0298's "+1% worker output a point from 10" for skills.
- The skill-to-attribute pairs stay as D-0298 ruled them (Nature INT, Athletics CON, and so on).

Claude's reading: the 14 battle skills have no attribute of their own in D-0298. They keep D-0298's combat effects (STR damage, DEX attack speed, CON HP), and the other attribute effects stay as ruled (INT merc XP, CHA quest gold).

## Consequences

- mercs.md, base.md (the work point formula takes the effective level) and quests.md state the universal rule.
- Attributes now matter much more: a 15 is +50% of the skill level. The balancer retunes work output, wages and check odds (E-0039 round 6).
