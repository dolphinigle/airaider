---
id: D-1060
title: "Thralls: one master to four thralls at equal levels; a thrall works as a merc; a thrall's upkeep is ¾ of a merc's (the key peg); the master's capacity by WP is the designer's direction, its design to come"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1059]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The designer on the thrall peg (E-0376), after D-1059.

## Decision

The designer, verbatim:
- "Thralls should be counted as follows: 1 merc handler is required per 4 thrall, while one thrall works "as effectively as a merc". so that means 4 thralls and 1 merc is roughly "the output of 4 people, but the upkeep of 1 merc and 4 thralls"."
- "i agree with the thmee: thrall has more output per manpower, but pays with higher upkeep. thats the general gist yea?"
- "so i think, you want thralls and mercs to have the SAME FORMULA for WP per week, including same effectiveness bonus. the key difference is that thrall output is hgiher because it requires a special "need": the thrallmaster's WP."
- "i think instead of making thrallmaster handle fixed number of thralls, instead, have tharllmaster WP determines the total WP of the thralls that it can handle."
- "so for example, when the thralls are low leveld, a high level thrallmaster can handle many. an underleved thrallmaster could barely even handle one."
- "but when they ar ethe same (aka in balancer), then the ratio is 1 thrallmaster to 4 thralls."
- "ok good. lets put z = 3/4 then. so this PEGS one thing right, where a thrall UPKEEP is only 3/4 what a merc upkeep would be? this is the key PEG?"
- "this thrallmaster change needs to be designed and coded btw. i.e., the "tranlsastion from wp to thralls it can handle" needs a design. the concept is that but the design needs to work. the design is irrelevant likely for balancer though so balancer can do it first."

1. **The peg (built now).** At equal levels a master handles four thralls. A thrall works by the merc's formula and Effectiveness. A thrall's upkeep is ¾ of a merc's upkeep at the same row (`THRALL_UPKEEP_SHARE`). The thrall's special need is its master's WP.
2. **The engine keeps D-0816's count** (one master per four thralls) until the capacity design exists.
3. **The direction (not built).** A master's WP sets the total WP of the thralls it can handle, 4 × its own at equal levels. The design that turns WP into thralls handled is still to come.

## Consequences

The derivation from this peg is Claude's (D-1061, D-1062).
