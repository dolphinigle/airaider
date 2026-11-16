---
id: E-0352
title: "Fable review of the balancing design: value model, Morale cost curve, sinks, toggles, bench instruments"
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: Is the balancing design sound as a system (the value model, the Morale cost curve, the sinks over 240 weeks, the toggles, what the bench measures), and what is the smallest set of changes that fixes what is not?
verdict: The value basis is sound, but the split basket cancels the tier budgets' rising cost (the weekly cost of a Morale point falls fourfold after tier 1, then stays flat) and the engine prices goods on two different values (the Market sells 17 goods at or below their making cost); nothing past week 120 has been measured; the Guild Vaults cannot be a chase on what a level saves.
decisions: [D-0800]       # decisions it led to or proposed, e.g. [D-0005]
commit: 985140dc6         # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-16, leaving for some hours, verbatim: "u might want to spawn a fable agnet to review the balancing design etc. im off pls improve as best as you can." The overnight pass (E-0350) tuned numbers to its lines and the audit (E-0351) checked the items against their budgets; neither asked whether the design those numbers sit in is sound. A structural fault would change what the balancer is asked to tune.

## Setup

One fresh Fable agent, read-only, given the sources (vision, wp-model.md, balance.md, balancer-todo.md, E-0350, E-0351, D-0789 to D-0799, params.ts, tree.ts, week.ts, ledger.json) and the designer's settled rulings, not the coordinator's conclusions. Quests and combat out of scope. Two scripts over the engine's data, kept here: `values.ts` (every good: frame, first-recipe value, cheapest path, the Market's price against the making cost), `morale.ts` (basket WP and points with every item to tier T on, the marginal cost of each item, upkeep by level). No bench.

## Result

Ranked, the reviewer's tags in brackets; what was done with each is in D-0800.

1. **The split basket cancels the Morale cost curve [reviewer: do now; coordinator: the split is the designer's D-0302, see D-0800].** A need's draw is Q x the mean budget of the items on, while points add up. With every item to tier T on, one merc draws 0.75 / 1.85 / 3.01 / 5.68 WP a week for 6 / 42 / 90 / 158 points: the step cost per point is 0.125 / 0.031 / 0.024 / 0.039 WP. The ratio `itemWp` intends per point (1 : 1.25 : 1.83 : 3.5) arrives as 1 : 0.25 : 0.19 : 0.31. Inside tier 2 an item's marginal cost runs from -0.014 WP a point (Woodenware lowers the basket) to +0.1875 (Games, alone in Entertainment). Per-level upkeep is not monotone (Lv 13 to 14 costs -0.02 WP, Lv 18 to 19 +0.96). What does rise: the one-off node price (25 / 38 / 87 / 195 gold-equivalent a point) and the points a level asks. The reviewer's fix: an item draws its own budget whatever else is on (remove the split), with `itemWp` 1 / 0.27 / 0.6 / 1.47 (0.15 / 0.04 / 0.09 / 0.22 WP an item a merc-week; totals 0.75 / 1.37 / 2.67 / 5.92).
2. **Two value systems [do now].** Items, toggles and build costs use `goodValue`; the Market (`roster/index.ts` goodsPrice), `frameValue` (`contracts/index.ts`), the ladder's goods prize (`base/ladder.ts`), the auto-player's `goodValueOf` and the bench's `wpOf` use the tier frame. The stall's "2 x value" sells 17 goods at or below their cheapest making cost (potion 0.52x, spirit essence 0.62x, sweets 0.70x, fine clothes and fine boots 0.73x, steel tools 0.76x, soap 0.80x); 28 of 71 goods sell under 1.5x. Since D-0791 draws units by value, gold buys deep-chain Morale at half its budget.
3. **Weeks 121 to 240 have no instrument [balancer].** E-0350 ran 6 x 120 and 12 x 60; decay, D-0791 and D-0795 have never run past week 120. Wanted: one 3 or 4 seed x 240 run printing gold held in weeks of income, spend by category per 30-week band, WP per Morale point by tier, basket WP by role, the share of production work unused for lack of tiles, relics placed. The taken win rates measure the chooser (report them; hard's shown odds are the difficulty instrument). The line "goal short of gold over 60% of weeks" failed on 3 of 6 seeds and was waved through: fix or retire it.
4. **The Guild Vaults cannot be a chase on savings [ask the designer].** Late gold held 3,154 decays 24 gold a week; 565 WP of stock decays 1.4 to 5.6 WP; all decay is about 40 to 80 gold-equivalent a week, so a level saves 4 to 8. Level 1 costs 600 gold + 18 WP (payback 100 to 200 weeks); all eight 29,556 gold + 887 WP for 30 to 64 a week. Price cannot fix it: at steady state decay equals the unspent surplus and the dearest ordinary purchase is 1,600 gold, so the hoard never grows into the decay. Flat decay is not felt more later (at 1%, 2.1% of gold in during weeks 1 to 30, 1.7% in weeks 91 to 120).
5. **`goodValue` reads the first recipe, not the cheapest [do now, with 2].** 13 goods overvalued: meat and hides 2 against 1, parchment and leather 2.5 against 1.5, boots 5 against 4.
6. **A production toggle is charged on raw work but pays on the work the tiles take [do now, small].** Two workers at W 3 on a new 2-tile building use 2 of 6 WP: the toggle costs 0.75 WP and adds 0.5. Charge on work used, which is what the stated rule says.
7. **Durables at a quarter [balancer].** Eight durable items give 4x the points per WP in baskets while toggles pay full value for the same goods.
8. **Top Morale does not pay for a home worker [balancer, measure only].** At Lv 20 with a full tier-4 basket a worker costs 3.3 WP in wages plus 5.68 in goods against a bare W of 7.65; the competent play may be to untick tier-4 goods for workers, a per-merc chore.
9. **The Prestige opening trap is a habit [balancer; E-0350 R6 did it].**

**Toggles:** a flat 2:1 is never a decision and should not be one; the decisions are buying the node (payback about 8 / 26 / 78 weeks at tier 2 / 3 / 4) and building the good's chain.

**Sound, leave alone:** value = inputs + own work with the frame only for own work; the peg (1 WP = 10 gold); item points 1 to 4 and the level anchors; the node price ladder; toggles at 2:1; decay 0.75 / 0.25 / 1%; hard's enemy budget 2.75; wages; tile and slot-copy growth; Materials rare.

**Not determined without a bench:** how new budgets move shortages and the Morale-walled share; how often tiles cap work; late income and whether gold levels and boosts are bought after week 120; what one value does to linen outages and the goods wall.

## Verdict

Two faults are in the design and not in the numbers: the two value systems (fixed by D-0800) and the split basket against the designer's "higher Morale progressively more expensive" (the split is the designer's own rule, so D-0800 keeps it, retunes the tier budgets inside it and puts the reviewer's own-budget rule to the designer). The late game needs its own bench before anything about it is tuned.

## Next

The value build (D-0800 points 1 to 3), then the balancer's 240-week bench with the new lines.
