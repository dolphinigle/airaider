---
id: D-0202
title: "The v4 baseline is what is accepted when the tag v4-design-baseline is set"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0198]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

D-0198 put the boundary at a number (baseline up to D-0198, v4 rulings from D-0199). The designer ruled more before the build started (D-0199 to D-0201), so a number boundary misfiles them.

## Decision

Everything in D-0198 stands except where the line falls:
- **The baseline is every record accepted when the annotated tag `v4-design-baseline` is set** (D-0001 to D-0204 and E-0001 to E-0017 when it was set, 2026-10-24). Rulings after the tag are v4-phase and are logged in design/v4-scope.md under "Changed during v4".

## Consequences

- The tag, not a number, is the line: `git diff v4-design-baseline` shows everything v4 changed.
