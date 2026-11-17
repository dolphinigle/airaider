---
id: D-0925
title: balance.md is the main balancing guide; the WP budget is one tool in it, the briefed frame is guidelines, and better ways are recommended
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0922 sent one Fable agent to rewrite the budget guide in `docs/design/balance.md` around the WP spine. D-0923 and D-0924 refined that spine. The designer, 2026-11-17, verbatim, in order:

> the fable agent should write the MAIN BALANCING GUIDE, not just budgeting guide. it can USE budgeting to help. the ones you told him should be guidelines not rules

> it doesnt have to force it to work or if theres a better way it should recommend

## Decision

1. `docs/design/balance.md` is the main balancing guide. It covers the goals, what to measure, how to read the auto-player, the order of a pass, the targets for each system, and when a pass is done. The WP spine and its budgets (D-0921 to D-0924) are one tool inside it, used where they help.
2. The briefed frame is guidelines, not rules: the level-keyed spine, effectiveness counted once, budgets as shares, and the tier frame. The guide names its few hard rules.
3. The guide does not bend a system to fit the frame. Where a better way exists, the guide recommends it in its own section, with the reason, and the designer rules.

## Consequences

- The Fable agent's brief is widened to match (still docs only, record E-0364).
- The next balancer works from the main guide.
