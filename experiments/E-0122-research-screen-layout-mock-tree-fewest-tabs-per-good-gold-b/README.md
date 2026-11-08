---
id: E-0122
title: Research screen layout mock (tree, fewest tabs, per-good gold boosts)
date: 2026-11-08
status: running           # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Which Research layout reads as a clear tree with the fewest tabs and makes the per-good gold boosts findable?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0453, D-0454, D-0455]
commit:                   # no engine code runs; the mock is one HTML file with engine data baked in
---

## Question

D-0453 makes Research the one screen where every building and upgrade is bought, and gives every good a building makes an endless gold-only output boost. The designer: "the alyout should mock first before u implement. in general less tabs = better. wide tree is good as long as its clearly a tree. -- the concept is: prestige is ultimately LIMITED so unlimited ugrades shouldnt cost prestige." Which layout reads as a clear tree with the fewest tabs, and makes the boosts (the key gold sink) easy to find?

What would change our minds: the no-tab wide tree (A) being too tall or tangled to read as a tree, so the designer reaches for a tab (B) or a collapsible list (C); or the boosts getting lost inside the tree, so they need their own list or tab; or the Prestige/gold split not reading at a glance.

## Setup

`research-mock.html` in this folder, published as a private Artifact. Browser only, no engine at runtime. Three layouts switchable at the top, one shared sample base (week 20: 12 buildings built, Dormitory, Work Yard and Farm at tier 2; gold 900; Prestige 40 held, 28 in use, 12 free; boosts at 0 to 4 copies on wood, water, vegetables, flax, grain, herbs, linen, gruel, woodenware, planks).

- **A, no tabs:** one wide tree on a pannable canvas (Research root, the seven groups, buildings with in-group research children indented, then each built building's own tree in tier columns: "Opened by Build", "by Tier 2", "by Tier 3", "by Tier 4"; tiers two steps away fold into one "Tier N and up" node). The boosts hang under each producing building as gold nodes. A docked Gold sinks list sorts every boost by payback; clicking a name finds it in the tree. Overview zoom and jump buttons for the groups.
- **B, two tabs:** Tree (the same canvas, no boost nodes; a chip on each producing building jumps to the other tab) and Boosts (one table: good, building, copies, output now, next cost, gain, payback, Prestige none, Buy; sortable).
- **C, no tabs, collapsible:** an indented outline that starts as the seven groups with counts; open a building to see its boosts inline and its tree nested by tier.

Every node shows bought / can buy / short (with what is short) / locked (with the reason), and its cost split into Prestige (◆, violet) and goods and gold; boosts and the slots of unlimited Jobs show "no ◆" (D-0455: unlimited upgrades cost no Prestige; capped slots and rooms keep theirs). Buy spends live: gold, Prestige in use, goods and the header meter update, repeatables get dearer, a bought tier opens its children, a bought yield opens that good's boost, research opens Build.

Data: `data.ts` bakes the real research sections, every building's mini tree (`treeOf`), and the cost tables (`params.ts`, ported `nodeCost`, research costs from balance.md) into the HTML; rerun from `v5/` with `npx tsx ../experiments/E-0122-*/data.ts`. Boost numbers are placeholders for the balancer: +20% of the good's base output a copy, first copy 80 / 160 / 320 / 640 g by the good's tier, each next copy x1.35, payback at 10 g per WP. Sample per-good outputs are invented (wood 14/wk, a new good 3/wk). Checked at 1280 and 390 px wide with Playwright: no horizontal page scroll, no console errors, buys work in all three.

## Result

Waiting on the layout judgment; Claude approves the layout (D-0454).

## Verdict

## Next

Claude picks a layout (D-0454); then build it in the GUI and text UI with the D-0453 engine work.
