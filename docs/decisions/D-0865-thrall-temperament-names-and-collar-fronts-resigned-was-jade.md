---
id: D-0865
title: Thrall temperament names and collar fronts: Resigned (was Jaded), Menacing (was Dangerous); front rings and chains allowed as a deliberate pick; Defiant and Menacing poses struggle or test the chains
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
related: [D-0861, D-0863]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0358]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Reading E-0358's thrall samples on 2026-11-16, the designer renamed two temperaments of D-0861 and ruled on collar fronts and on poses for the defiant ones. Claude had steered every collar to a plain front, since a front ring can read as a leash point.

## Decision

The designer, verbatim, in order:

- "change Jaded to Resigned in the temperament"; "change Dangerous to Menacing". The 20 temperaments are now: Defiant, Menacing, Shy, Devoted, Docile, Obsessive, Captured noble, Unruffled, Cheerful survivor, Charmer, Schemer, Enduring, Resigned, Earnest worker, Serene, Dramatic, Cold, Fearful, Resentful, Masochistic.
- "defiant should be \"dislike slavery\" right, so angry faces usually?" Defiant faces are angry: a glare at rest, a mocking sneer for the happy face, a snarl when serious (the face guide in `experiments/E-0358-*/temperaments.json`, one per temperament).
- "for defiant can also try them struggling against restraints posing and stuff"; "same for dangerous"; "try gving some manacles/collar with broken chains to see how it looks". Defiant poses may strain against the chains; Menacing ones calmly test them; broken chains (a snapped wrist chain, broken links on a collar) are in the restraint list.
- "leash point is fine tho?" ... "yea": a ring or a chain at the front of a collar is allowed as a deliberate pick. Claude's reading: about 15% of collars, never on a Charmer, Obsessive or Devoted row in revealing clothes; the prompt keeps "its front smooth and plain" on every other collar, since the image model adds a front ring by itself.

## Consequences

The thrall table carries the new names, a collar-front field (plain, ring, chain at the front, broken chain) and, for Defiant and Menacing rows, struggle or chain-testing poses among their options. Bruises stay out of the splash (body harm belongs to the hurt pose).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
