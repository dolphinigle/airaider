---
id: D-0902
title: The Warden's slope is softened; a 20% Warden takes 6 weeks, not 10
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0857]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0857 point 4 set a captive's locked weeks at 1 + 11.25 x (1 - share), share = the Warden's work / Resistance (20%: 10 weeks; under 20% refused). E-0360: with no Intimidation merc a Warden works at skill 1, a 2-3 star captive takes 8-10 locked weeks, and on seeds 1-2 x 60 the default company made 0 thralls (E-0357: 8 and 4), the thrall company 3 and 3 (12 and 7). Claude put three options: (1) merge as is; (2) halve the Resistance table; (3) soften the slope (20% -> 6 weeks). The designer, 2026-11-17, verbatim:

> (1) soften the slope yea.

## Decision

Option 3. `P.captive.slope` 11.25 -> **6.25**: weeks = 1 + 6.25 x (1 - share), so 100% is 1 week, 60% 3.5, 20% 6. The 20% floor, the Resistance table (`P.forge.need`) and Negotiation's x 1.5 stay. This amends D-0857 point 4; the rest stands.

## Consequences

- The builder re-runs the suite, golden and seeds 1-2 x 60 and resets the auto-player's seat limit (8 weeks, 10 for the thrall company) to the new longest wait if it no longer fits.
