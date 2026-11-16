---
id: D-0800
title: One value for every price, the cheapest recipe, toggles charged on work used; the split basket stays and its tier budgets are retuned
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0351, E-0352]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, away for some hours, 2026-11-16, verbatim: "u might want to spawn a fable agnet to review the balancing design etc. im off pls improve as best as you can." Earlier the same morning, confirming the intent of the budgets: "does the balancer assign budgets to each goods as i asked? e.g., 1 wood is 1 wp, 1 boots is x wp stuff?", "or gold value i think i forgot", and "say morale, getting higher morale should be progressively more expensive (correct?) so the amount of 'budget' allocated for tier 2 consumption is higher or something?". The review (E-0352) and the audit (E-0351) found that the engine prices goods on two values, that a good's value reads its first recipe, that a toggle is charged on work the tiles do not take, and that the split basket flattens the Morale cost curve. These are the coordinator's decisions on them while the designer is away; the balancer keeps the final say on every number (D-0645).

## Decision

1. **One value for every price.** Every price in WP or gold reads `goodValue`: the Market's goods (`marketMarkup` x value), the Contracts Office's Supply (`frameValue`), the Prestige ladder's goods prize, the auto-player's `goodValueOf`, the bench's `wpOf`. The tier frame (`P.base.goodValueWp`) stays only where `unitWork` backs a good's own work out of it. This is the designer's "1 wood is 1 wp, 1 boots is x wp", applied everywhere; today the stall sells 17 goods at or below their making cost.
2. **A good's value is its cheapest way to make it.** Value = own work + the cheapest recipe's inputs, over every source (D-0302: "the WP to make it"). `unitWork` stays what the tiles pay.
3. **A production toggle is charged on the work the tiles take**, not on the workers' raw work, so it returns 2 WP for 1 at any tile count, as its rule says.
4. **The split basket stays** (D-0302, the designer's: a need's weekly quantity is split across the goods the merc gets; more goods raise Morale, not volume). **Inside it the balancer retunes `P.morale.itemWp` so the weekly cost of a Morale point rises from tier 2 to tier 3 to tier 4** (today 0.031 / 0.024 / 0.039 WP a point with every item to that tier on) without the full tier-4 basket costing more than a top worker makes. The bench prints WP per point by tier and the upkeep by level, and the line is "rising". The reviewer's rule (each item draws its own budget whatever else is on) would give the intended curve exactly and remove the negative marginal items, but it replaces the designer's split: it is put to the designer, not built.
5. **Durables at a quarter** (`P.base.durableRate`, a Claude reading of D-0301) is the balancer's to judge on the same lines: a durable should not lower a basket's cost when switched on.
6. **The late game gets a bench before it gets tuning:** one 3 or 4 seed x 240 run on the merged tree printing gold held in weeks of income, spend by category per 30-week band, WP per Morale point by tier, basket WP by role, production work unused for lack of tiles, relics forged and placed, Vault levels bought. The taken win rates are reported, not a pass line; hard's shown odds are the difficulty line. The line "goal short of gold over 60% of weeks" is fixed or retired by the balancer with a reason.
7. **The Guild Vaults' price and the decay rates do not move** until the designer answers whether the Vaults are a cheap perk or decay should bite late (E-0352 point 4: a level saves 4 to 8 gold a week for about 780).

## Consequences

- Points 1 to 3: one builder (branch `code/one-value`), full suite, golden re-based, then the balancer's bench; Market prices of deep-chain goods rise (potion, essences, fine clothes, steel tools), meat and leather items draw more units. A new game is needed.
- Point 4 is numbers only; if the balancer cannot make the cost rise inside the split without breaking a line, that is the evidence for the designer's question.
- For the designer on return: (a) replace the split basket by own-budget draws?; (b) the Vaults: cheap perk, or late decay that bites?
- Touches `v5/src/engine/base/tree.ts`, `base/week.ts`, `roster/index.ts`, `contracts/index.ts`, `base/ladder.ts`, `cli/policy.ts`, `cli/bench.ts`, `docs/design/balance.md`, `wp-model.md`, `base.md`.

## Options considered

- Build the reviewer's own-budget rule now: it is the cleanest fix, but D-0302's split is the designer's own Song of Syx rule and the designer is away; a number retune inside the split is reversible and within the balancer's remit.
- Leave the two values: every later balance line would keep being tuned around a stall that undercuts the chains.
