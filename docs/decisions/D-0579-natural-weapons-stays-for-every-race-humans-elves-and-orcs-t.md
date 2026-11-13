---
id: D-0579
title: Natural weapons stays for every race; humans, elves and orcs transform mid-attack
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0576 left one question open: styles are dealt without looking at race, so a human, elf or orc can be dealt Natural weapons (claws, fangs, horns, a tail). Claude offered three options: deal it only to beast races, merge it with Unarmed, or keep it for everyone.

## Decision

The designer, verbatim: "eh just keep natural weapons for everyone. for non beasts, just make them transform mid-attack like abomination in darkest dungeon (but cooler / sexier)."

- Natural weapons stays a Melee style that any race can be dealt (no engine change).
- **Its art:** wolfkin, catkin and dragonkin fight with their own claws, fangs, horns and tail. Humans, elves and orcs are their normal selves in idle and the other poses; in the wind-up and the attack they transform part-way (claws bursting from the hands, a monstrous arm, horns, a tail), drawn cool and sexy, never grotesque. The splash may show the change.
- The unit art set keeps 45 images per race and gender, 540 in all.

## Consequences

- The table and pose writers (E-0206 `pose-writer-rules.md`, at the spec rewrite) carry the transform for the non-beast Natural weapons rows.
