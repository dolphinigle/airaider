---
id: D-0198
title: "The brainstorm phase closes: v4 tests whether the game is fun; rulings from here on are logged as v4-phase"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0202            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015, E-0016, E-0017]
sources: []
---

## Context

The brainstorm phase (2026-10-19 to 2026-10-24) designed v4 from scratch through decisions D-0001 to D-0197 and experiments E-0001 to E-0017; the designer judged the loop ready (E-0016) and closed the status pass (E-0017). The designer, 2026-10-24: "THIS IS THE STEP where you need to record / summarize everything of the brainstorm session. because next we will implement the v4 prototype (or rather, u implement). so you want to be precise in the data organization which ones are the ideas that were decided before v4? and later which are the ideas that are fleshed out as we improve v4. Goal of v4 is to test if its fun, and work it into a game thats vibe-coded. if v4 succeed, then we start planning the real game. but now focus."

## Decision

- **v4's goal: test whether the game is fun**, and work it into a vibe-coded game. **If v4 succeeds, planning the real game starts.** Until then, focus on v4.
- **Claude implements v4** from docs/design/.
- Working (Claude), the split between before and during v4:
  - **The baseline** is everything accepted up to this record (D-0001 to D-0198, E-0001 to E-0017), frozen at the annotated tag `v4-design-baseline`;
  - rulings made while building and playing v4 are decisions from D-0199 on, and design/v4-scope.md logs each one under "Changed during v4" with its date;
  - Claude's working calls stay the engine's defaults; tuning them from play is decided-by claude and logged the same way.

## Consequences

- design/v4-scope.md holds the scope (in, out, owed experiments, open questions) and the change log; NOW.md moves to the build.
- `git diff v4-design-baseline -- docs/design` shows everything v4 changed.
