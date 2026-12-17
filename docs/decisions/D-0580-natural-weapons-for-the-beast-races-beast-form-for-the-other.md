---
id: D-0580
title: Natural weapons for the beast races, Beast form for the others: two Melee styles dealt by race
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0578, D-0579]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Natural weapons fight style went through three rulings on 2026-11-13: dealt only to the beast races (D-0577, claude), dealt to everyone and read as a transformation for non-beastfolk (D-0578, designer: "eh i think its fine. for non beastfolk it can be things like mid-fight transformation. see abomination from darkest dungon"), then one name for both (D-0579, designer: "just write as Natural weapons / Transformation"). The designer asked for a better name ("do you have a better name than natural weapons / tnrasformation?"); Claude offered Tooth and claw, Feral and Beast form, noting Beast form is odd on a wolfkin. The designer then ruled (verbatim):

> ok i think in that case lets have both natural weapon and beast form. natural weapons only offered to the beasts. beast form offered to non beasts

## Decision

**Two Melee styles, dealt by race:**

- **Natural weapons** (claws, fangs, tail): offered only to the beast races, wolfkin, catfolk and dragonkin.
- **Beast form** (a mid-fight transformation; the reference is the Abomination in Darkest Dungeon): offered only to the others, human, elf and orc.

Every other style is offered to every race. Flavour only (D-0556 item 13c): no rule changes. The Melee list is D-0576's with Beast form added (10 names, 9 on offer to any one merc). Which races count as beasts is Claude's reading (the furred and the scaled); it is one data row.

## Consequences

- The style deal reads the merc's race.
- Unit art: Beast form is its own art key, drawn for humans, elves and orcs; Natural weapons is drawn for wolfkin, catfolk and dragonkin only. The picture count per race is as D-0576's (one of the two per race).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
