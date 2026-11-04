---
id: D-0356
title: Keep building upgrade costs visible and readable
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0072]
sources: []
---

## Context

Designer feedback, verbatim:

> the upgrades in the buildings doesnt show its cost?

## Decision

Give every building upgrade a clearly readable cost line, including locked and owned/maxed upgrades. Available/repeatable nodes show the next copy’s price; fully owned nodes show the price of their final copy under current rules. Keep Prestige, materials, gold and seeds together, with the lock/shortfall reason separate. GUI and text UI agree.

## Consequences

Improve presentation only; use the engine’s cost helpers, with no price or unlock changes. The shown cost of an owned node is its current-rule price, not a reconstructed historical receipt.
