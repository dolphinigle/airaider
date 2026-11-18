---
id: D-1027
title: The Prestige ladder's first relic prize is a relic; the later ones are a Material
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-0366, D-0426, D-0443]
superseded-by:
evidence: []
sources: []
---

## Context

The ladder's prizes cycle relic, captive, recruit (prestige.md "The ladder"). Every relic prize paid a finished relic, and D-0366 and D-0443 kept Materials off the ladder ("materials remain a later chase"). The designer then made the ladder an outside bonus that pays every few weeks (balance.md section 0).

## Decision

The designer, verbatim: "ok sounds good. while the first one award relic, subsequent ones should award material instead. first one is relic because by time of recieivn git, i think player have not unlocked the Forge."

1. **The first relic prize pays a finished relic,** as now, dealt a Type some room or cell asks for.
2. **Every later relic prize pays a Material** at the prize's star, to be forged at the Forge.
3. **A later relic prize reached before the Forge stands pays a relic instead** (Claude's reading). This is the same kind of fallback as a captive prize paying a recruit while no pens stand (D-0428), so the prize always has a use.

## Consequences

- prestige.md "The ladder" reads this way. The engine (`P.prestige.ladder.prizes` and the prize payout) changes in pass 1. The top bar names a Material prize and its star.
- Materials now come from two places: rare quest drops (D-0443) and the ladder.
