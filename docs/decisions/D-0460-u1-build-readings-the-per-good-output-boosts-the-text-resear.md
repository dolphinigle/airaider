---
id: D-0460
title: "U1 build readings: the per-good output boosts, the text Research listing and the Prestige-free unlimited slots (D-0453, D-0455)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0461     # items 3 and 6 only (the boost splits WP as unboosted; the payback rebases on madePlain); items 9 and 10 (the text Research listing, the GUI's interim boosts list): D-0462; the rest stands
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage U1 of the night build puts the designer's accepted D-0453 (every good a building makes gets an endless gold-only output boost; Research is the one screen that holds every purchase) and Claude's D-0455 (the slot of an unlimited Job costs no Prestige) into the engine, the text UI, the auto-player and the bench. The designer's principle, verbatim in D-0453: "prestige is ultimately LIMITED so unlimited ugrades shouldnt cost prestige." The GUI Research layout waits on the E-0122 mock (D-0454) and is not built here. The decisions leave engine details open; these are the readings. Every number is a placeholder in `P.base.boost` for the balance pass. No save migration ("ignore OLD SAVES").

## Decision

**The boosts (engine/base):**
1. State: `BuildingState.boosts` (good → copies; absent: none), written only by the new `boost` command. A boost is not a tree node and holds no Prestige entry: it never dims, has no Disable and adds no "each upgrade owned" Prestige.
2. Which goods: `boostGoods(building)`, every good a gatherer or workshop can make (its starting goods, then its yield goods in tree order); a boost is offered only while the good is unlocked now (starting goods and active yields). Prestige, need and other buildings make no goods and have none.
3. Effect: `boostFactor(copies)` = 1 + `pct` × copies^`power` (0.2, power 1: additive; power under 1 is the balancer's diminishing switch). `produce` divides that good's unit work at that building by the factor, so more units of that good come from the same WP; the WP, E, the events' `outputMult` and the other goods are untouched, and a made good's recipe inputs per unit stay (a boosted Workshop draws one wood a plank, for more planks).
4. Cost: `boostCost(good, copies)`: gold only, `baseGold[tier]` × `growth`^copies (80 / 160 / 320 / 640 g by the good's tier, the E-0122 mock's; ×1.25 a copy as the task set, the mock showed ×1.35), no Prestige, no goods, no seed, no cap.
5. Gate: boosts open with the Library, like the rest of Research (prestige.md: Research stays closed until the Library stands), and need the gold.
6. Payback: `BaseState.made` (each building's goods made last week, set by `runHomeWork`) gives `boostView`'s `made`, `nextMade` and `payback` = the next copy's gold over the extra units a week at the good's own work (`unitWork` × `wpToGold`: a made good's inputs are spent again); null when the building made none of it last week.
7. Choice ids: `bo<building's ledger place>g<the good's place in boostGoods>` (the `boost` command), on Research; preview gold, prestige 0, copies, factor, next, made, nextMade, payback. Tally `boost`, event `upgraded` with node `boost:<good>`. The bench does not count a boost as progress (an endless buy would hide stalls).

**Research holds every purchase (text UI; D-0453 item 1):**
8. Research lists the `buy` of every buyable node of every built building as `ru<building's ledger place>n<node's place in treeOf>` beside research, Build and the boosts. The building screen keeps its `up<n>` buys for the GUI card until the Research layout is built (D-0454); the text UI hides them there (`textChoices`) and the card says the upgrades are bought on Research.
9. `show research` is one listing, no tabs: the ledger's six base groups, each building with its research or build state (and id), each built building's tree with cost, state, locked reason and buy id, the relic-slot node, then "Output boosts" best payback first with the gold spent so far, then the in-use list. Before the Library it still lists the builds, the rest marked closed.
10. The GUI gets a plain Output boosts list with Buy on its existing Research screen (function parity until U2); its Research no longer spills the `buy` choices into "More actions" (they stay on the building cards).

**D-0455:**
11. `nodeCost` prices a slot whose Job is unlimited (`max` null) at Prestige 0; `buy` writes a Prestige entry only for a node that costs Prestige, so such a slot never dims, has no Disable and adds no `perUpgrade` Prestige (only entries count). Capped slots, rooms and every other node keep theirs.

**The auto-player (policy.ts):**
12. `boostAct` after the Market: from gold past the top goal's gold, the gold reserve, the ration base's gold and `HABITS.boostKeepWeeks` (4) weeks of wages, the boost with the fastest payback within `HABITS.boostPaybackWeeks` (30). Every buy now walks to Research.
13. Two Job-ranking fixes the new slots exposed (seed 1: the only Lore holder was sent to the Farm, the Library stood empty, held fell to 1 and the water yield stayed dark for six weeks, since the Laborers' Prestige-free slot never dimmed to free a hand; seed 5: the goal's wood made the Work Yard, the Drink ration's only maker, rank 90 under the Library and the Mess Hall, so nobody made water): a maker of the top goal's goods ranks at least 90 (70 a copy) but never below its own rank; and placing slots best first, a hand who alone can still work a wanted slot further down (`HABITS.wantedSlot` or above) is kept for it when another hand can take this one. Seeds 1 to 6 through week 12: nobody leaves over Drink (was 3 before U1, 5 with D-0455 alone).

## Consequences

- ARCHITECTURE.md (ids `ru` `bo`, hooks, state), base.md, prestige.md, balance.md, ui-ai.md and balancer-todo.md BT-008 carry the built state.
- 40-week auto-runs, seeds 1 to 4: every run completes, nobody leaves over Food or Drink, 2 / 10 / 1 / 7 boosts for 180 / 1071 / 80 / 766 gold (the auto-player keeps the goal's gold first, so the sink is small; the balance pass tunes the curve and the habit).
- Open for the balancer: percent, growth, diminishing or not, production inflation against the baskets and the ladder, and how much idle gold the sink should take (BT-005, BT-008).
