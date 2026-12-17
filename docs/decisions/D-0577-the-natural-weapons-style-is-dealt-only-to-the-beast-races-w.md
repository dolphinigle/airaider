---
id: D-0577
title: The Natural weapons style is dealt only to the beast races (wolfkin, catfolk, dragonkin)
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0578  # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The combat overhaul deals a fighter three flavour styles from its class's list (D-0556 item 13c, lists amended by D-0576). The deal did not read the merc's race, so a human or an elf could be dealt Natural weapons (claws, fangs, a tail). The designer asked (2026-11-13, verbatim):

> btw natural eawpons style is not dealt except for the beast races or are they dealt to everyone?

It was dealt to everyone: a gap in D-0561, which gave styles no race rule.

## Decision

**Natural weapons is dealt only to wolfkin, catfolk and dragonkin.** Humans, elves and orcs never see it in a style deal. One data row (a style's races); every other style is dealt to every race.

This also answers D-0576's open question for the art count: Unarmed (fists and kicks, any race) and Natural weapons (claws, fangs, tail; beast races only) stay two styles.

## Consequences

- The unit art set needs no Natural weapons picture for humans, elves or orcs (6 fewer keys per D-0576's count).
- The recruit roll changes for those races' Melee mercs; the golden test is regenerated with the fight-pace build (D-0575).
- If the designer wants orcs to count (tusks), or Draconic to be dragonkin's alone, it is one more entry in the same row.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
