---
id: D-0200
title: "Blood skills are two battle skills, Beast Blood and Ancient Blood: the roster is 31"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0099]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0007]
sources: []
---

## Context

The designer added a blood line on 2026-10-23 ("add a Beast Blood line -- this is for things like wolfkin, dragonkin innate skills, for example, Dragon Breath"), unsure whether one skill or two. Claude split it in two and drafted both in E-0007 `baseline.mjs`. The designer, 2026-10-24: "Yes blood skills are two skills."

## Decision

Everything in D-0099 stands except the roster count:
- **Two blood battle skills join the roster, which becomes 31 battle skills** (8 weapon + 23 others).
  - **Beast Blood** (DEX + STR, ranks 1–3): offered only to beast races (wolfkin, catfolk) and shapeshifters (werewolves). The hunter: marks its prey, pounces, bites to bleed.
  - **Ancient Blood** (INT + CON, ranks 1–3): offered only to the old-blood race (dragonkin) and shapeshifters. Breath in its bloodline's element, self-mending blood, hard skin, roars; no strikes.
- They are exclusive: offered by race, never innate (E-0007 draft; Claude's split, now confirmed).

## Consequences

- design/mercs.md lists them; their abilities come from E-0007 `baseline.mjs` through E-0017 `migration.md`.
