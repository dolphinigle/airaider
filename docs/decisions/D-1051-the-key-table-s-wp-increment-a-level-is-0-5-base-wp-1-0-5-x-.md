---
id: D-1051
title: "The key table's WP increment a level is 0.5: base WP = 1 + 0.5 x (level - 1)"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: []
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The designer, on the paper walkthrough of balance pass 1 (E-0376).

## Decision

The designer, verbatim: "a core issue i think is that the 1.0 multiplier on level is making issues everywhere. eg it made the T1-T6 morale table skews too much, etc., Id suggest redoing balancing by trying this: base WP is 1, each additional level adds 0.5?"

`INCREMENT` 1.0 → 0.5: base WP 1 at Lv 1, 3.5 at Lv 6, 6 at Lv 11, 8.5 at Lv 16, 11 at Lv 21, before Effectiveness. Everything re-derives on paper first; the table goes to the designer before it is written into the game.

## Consequences

`tools/balance/tunables.mjs` `INCREMENT`; the engine reads it as `base.wpPerLevel` once applied.
