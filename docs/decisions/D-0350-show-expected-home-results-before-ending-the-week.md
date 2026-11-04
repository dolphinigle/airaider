---
id: D-0350
title: Show expected home results before ending the week
status: superseded
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by: D-0351
evidence: [E-0066]
sources: []
---

## Context

Designer feedback, verbatim:

> should have a expected result for this week, eg prestige gain, wood gain, wood usage, etc

## Decision

Show expected weekly results on the base screen in GUI and CLI before End week. Include Prestige held and its change, wages and gold after upkeep, and each affected good’s gain, usage, net change and resulting stock. Update with current staffing, quest absences, targets, recipes, toggles and need consumption. Label it as home work/upkeep; quest rewards and casualties remain uncertain.

## Consequences

Reuse the home-resolution rules on a temporary copy rather than maintaining approximate production formulas in the UIs. The preview never changes the real save or its RNG. Prestige is held, not an accumulating weekly payout (D-0292).
