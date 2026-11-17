---
id: D-0920
title: The tier budget (goods framed 1 / 2 / 4 / 8 WP by tier) is a guideline, not a hard rule
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0362 treated the tier frame (`P.base.goodValueWp` 1 / 2 / 4 / 8, D-0302) and its 0.5 work floor as fixed. It kept meat at 4 WP as "the tier-3 frame" and left the meal from meat (7.5 WP for a 5.5 meal) to the designer. Claude explained the budget system and passed D-0915 to the balancer. The designer, 2026-11-17, verbatim:

> yes the tiering budgeting thing is a GUIDELINE not hard fact.

## Decision

A good's tier sets where its value starts, not where it must land. The balancer may move any good's value, unit work or recipe amounts away from its tier's frame when play needs it: a cheaper meat, a dearer crafted good, a work floor other than 0.5. The tiers themselves (when a good unlocks, which Morale tier draws it) stay the designer's. The same holds for the other budgets (`P.morale.itemWp`, toggles, tile prices): starting points, not rules.

## Consequences

- E-0363's balancer is told; the paper budget reports where a value leaves its frame and why.
