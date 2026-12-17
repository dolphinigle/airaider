---
id: D-0287
title: "Sprite poses: base, attacking with skill 1, attacking with skill 2, damaged, buffing"
status: rejected          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

v4's sprites have three poses: base, attacking, damaged (D-0199 → D-0210). D-0250 said the real game needs more, a buffing pose first, and left the set open. A merc has 2 battle skills (D-0286 proposed), and a two-handed swing and a fire bolt look nothing alike. The designer, 2026-10-28: "the sprites should be: base sprite, attacking with abilities in skill 1, attacking with abilities in skill 2, damaged, and buffing. ideally we also want a buffing with skill 1 and skill 2 but probbly too much. dont do yet just write".

## Decision

- **A merc's sprite set is five poses:** base; attacking with a skill 1 card; attacking with a skill 2 card; damaged; buffing (any support card).
- **Ideal, probably too much:** buffing split by skill too (buffing with skill 1, buffing with skill 2), seven poses.
- **Not built yet.** Recorded for later; v4's three poses stay as they are.

## Consequences

- Extends D-0250 (which named buffing first and left the rest open).
- Sprites follow a merc's two skills, so a set is made per merc look plus skill pair, not per merc look alone. The art cost per merc goes from 3 images to 5 (7 at the ideal). The Grand Plan's art cluster (13) prices it.
- Foe sprite poses are not covered here.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): closed with v4 by D-0290; no v5 decision brought it back.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
