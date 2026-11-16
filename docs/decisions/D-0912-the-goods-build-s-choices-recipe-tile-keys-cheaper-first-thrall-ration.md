---
id: D-0912
title: The goods build's choices: recipe tile keys, cheaper first, unit work per recipe, the thrall ration, the new goods' gates
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0361]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The goods build (E-0361) put D-0871 to D-0904 into the engine from `docs/production-chains.html` and made choices the rulings left open. The designer, 2026-11-17, verbatim: "Then next, implement the goods change".

## Decision

1. **Recipe tiles:** a good with several recipes at a building has one tile per recipe, keyed `good/input+input` (`oil/fish`, `meal/vegetables+meat+fish`); a good with one recipe keeps its bare key. Painting a bare key that has several recipes is refused, and the message lists the keys. Both UIs show "Oil ← fish".
2. **Cheaper first:** a recipe's cost is its inputs' values plus its own unit work, with ties to the ledger's order. The Auto planner, the auto-player, start tiles and a newly bought tile's default paint take the cheapest recipe whose inputs are in stock.
3. **Unit work (D-0894):** each recipe tile pays the tier frame less its own inputs, at least the 0.5 floor. `goodValue` stays one number per good. `unitWork(good)` with no recipe reads the first recipe. Inputs are valued by their own first recipe. Where a good's work is split over recipe tiles, "at target" shares it by tile count.
4. **The thrall ration (D-0903):** each thrall draws 2 Q a week, split over its dread's tier-1 items, whenever the dread's building isn't serving it. That earns no Terror. A short good leaves its item scoring nothing, and there is no new penalty.
5. **The new goods:** skill gates are mushrooms 3, gloves 5, fragrance 8, roast 8. Mushrooms and roast count as food goods, so they are not made in winter and cost more at the Market then. Their names and icons are the builder's drafts.

## Consequences

- E-0361, seeds 1-2 x 60 and seed 1 x 120, default and thrall company: no hungry weeks.
- **For the rebalance:**
  - The default auto-player never makes salt, so bread, cheese, bath salts, dye and roast stay out of reach.
  - The thrall company is Morale-walled 42% of 120 weeks (17% before).
  - Wood runs short more often (the thralls' ration).
  - The default game ends at 35 rungs by week 120 (40 before).
  - Meat is worth 4 WP (the tier-3 frame).
  - Bread, cheese, gloves, roast and fragrance sit at the 0.5 floor.
- A display bug from before: an unstaffed building's tile reads "Needs : nobody here has it".
