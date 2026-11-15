---
id: D-0740
title: The goods breakdown
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playing, 2026-11-15, verbatim: "need a screen that explains what goods are consumed each week and by what and by how much (breakdown) / or gained". The left stock panel showed each good's net arrow and weeks left, and the week's `base.flows` held totals only (made, used): nothing said who made or used a good.

## Decision

- **Engine (a pure read, no rule moved):** wherever the week adds to `base.flows` (base/week.ts: a toggle's input, a tile recipe's inputs and output, a need basket's draw) it also writes a line to `base.flowLines`: the good, the amount (+ made, − used), who (the building, or "Ration" while the need's building is not serving) and how in a short phrase ("1 Farmer on 2 vegetables tiles", "Food for 11 mercs", "Work Boots switched on", "used to make bread"). Lines of the same words merge, so a good's lines sum to its made and used, in the real week and in the projection alike (test/goods-breakdown.test.ts). A toggle that did not run, a recipe skipped for a short input and a need shared out thin add a `short` line: what went without.
- **View:** `goodsBreakdown(s)` (week/views.ts) reads the projection: per good the stock now, the made and used lines largest first, what went without, the net a week and "lasts N weeks" or "runs out this week"; grouped as running out or short (soonest first), made or used, and idle. `goodsCardText` is the text UI's one block a good.
- **Where:** the Stock screen's Goods tab (the 📦 door, and every left-panel good row, which already opened it lit on that good) is now this breakdown: a card a good, the lines in the open, the idle stock folded under "Nothing made or used". The text UI's Stock screen prints the same blocks in place of its old goods-by-group list.

## Consequences

- The breakdown covers the week's home work only. Quest finds, the Market, contracts, rewards and events change the stock outside the week's flows and are not lines (the screen says so).
- A new writer of `flows` must write its line too, or the sum test fails.
