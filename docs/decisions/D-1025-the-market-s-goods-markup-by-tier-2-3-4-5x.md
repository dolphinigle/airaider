---
id: D-1025
title: The Market's goods markup by tier, 2 / 3 / 4 / 5x
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-0329, D-0916]
superseded-by:
evidence: []
sources: []
---

## Context

BT-016 (docs/balancer-todo.md). The designer, 2026-11-18, verbatim: "the full balancer should probably do something about it though. my proposal: make the market markup scale by tier. eg 2x for T1 items, 4x for T2, etc". At a flat 2x, quest gold bought everything, and a home-made tier-3 or tier-4 good never paid. The stopped quick pass drafted 2 / 4 / 6 / 8x (its D-1012, on `code/balance-quick` only, never merged).

## Decision

The designer, verbatim: "btw for market markup, do 2/3/4/5 for t1, t2, t3, t4 instead of 2/4/6/8".

1. **A good's stall price = its value × 2 / 3 / 4 / 5 for tier 1 / 2 / 3 / 4.** This sets every goods price that reads the stall: the stall itself, the research card's Market price, the short-cost preview and the Supply cap.
2. **Unknowns keep `P.quest.marketMarkup` 2x, and premiums 4x.** They are not goods (Claude's reading, carried from the draft).
3. **The Supply stays at 1.5x and `maxMult` 1.9.** That is under every tier's stall price, so buying in order to sell never pays.

## Consequences

- The engine, in pass 1: a `goodsMarkup` by tier read by every goods price. The text UI's stall line reads "goods 2/3/4/5× value by tier".
- balance.md's Market line and BT-016 point here.
