---
id: D-0237
title: Skill levels land as soon as their XP is there, capped at the merc's level
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0244     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Skill XP banked at quest end and a skill's level-ups landed only with the merc's level up (E-0010, D-0175), capped at the merc's level. The designer, 2026-10-25: "you should still be able to level up skills even without leveling up to learn new abilitise. otherwise say you are level 10 and you raised a skill to level 10, you cant learn it until you go up to 11? just make it so the skill level is CAPPED by user level".

## Decision

Everything in D-0175 stands except: **a skill levels up as soon as its banked XP is enough, at quest end as well as at a level up, capped at the merc's level.** A skill already at the merc's level banks its XP until the merc levels. New abilities reveal on the skill's level-up, as before.

## Consequences

- design/mercs.md carries it.
