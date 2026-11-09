---
id: E-0122
title: Research screen layout mock (tree, fewest tabs, per-good gold boosts)
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Which Research layout reads as a clear tree with the fewest tabs and makes the per-good gold boosts findable?
verdict: "Hybrid of C and A: C's collapsible outline as the whole screen (no tabs, no zoom), an open building's tiers drawn as A's tier columns when wide, A's docked Gold sinks list with B's sort; Claude approved it on the designer's delegation (D-0462)"
decisions: [D-0453, D-0454, D-0455, D-0462]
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

Three Opus judges played the mock with Playwright (1280x900, 1920x1080, 1024/1280x720, 390/420 px; external requests blocked; no console errors). One judge also loaded real auto-player saves (seed 3 weeks 20, 61, 121, 241; seed 7) into the mock's layouts to test scale. Screenshots and the stress script stayed in the session scratchpad, not the repo.

| Judge | A (no tabs, wide canvas) | B (two tabs) | C (no tabs, collapsible outline) | Winner |
|---|---|---|---|---|
| 1 | 6 | 5 | 7 | hybrid: C's outline + A's Gold sinks dock |
| 2 (real saves) | 5 | 5 | 7 | hybrid: C's outline, an open building as A's tier columns when wide, A's dock with B's columns |
| 3 | 7.5 | 6 | 6 | A + C's collapsible groups + B's sort in the dock |
| Mean | 6.2 | 5.3 | 6.7 | |

What the judges agreed on:
- **A's and B's canvas does not scale.** Four fixed tier columns make the "wide" tree grow tall: 6,068 px at the mock's week 20, 10,524 px at a real week 241 (35 buildings, 363 nodes), 12,622 px with everything built; about 18 to 21 screens at 1280x800. Tier 4 is off-screen at 1280 (2.5 columns fit) and at 1024 (1.3). Overview zoom (0.6) gives 6 to 7 px text. 105 node titles and 110 cost or reason lines clip at real size.
- **C reads as a tree to any PC player** (carets, indent, solid guide lines, tiers nested by what opens them) and scales by design: all groups open is a fixed 48 rows (root, relic, groups, 39 buildings) at any week; one open building adds at most about 31 rows (Captives' Yard 21 nodes; Kitchen 17 nodes plus 10 boosts). No clipped text, no sideways scroll at any width.
- **C fails the gold-sink job alone:** no cross-building list, so the best sink means opening up to 12 buildings, and its "from 80 g" chip names the cheapest boost, not the best payback.
- **A's docked Gold sinks list is the best way to find boosts** (sorted by payback, click finds the boost in the tree). B's Boosts table is the clearest sink view but costs a tab and splits boosts from buildings.
- **Prestige against gold reads at a glance in all three** (violet ◆ chips, brass gold, a NO ◆ tag). One muddle: a group is also called "Prestige".

Faults to carry into the build (each in D-0462): child buildings (Pasture under Farm) sit at the same level as the building's own upgrades; dotted guides make boosts look detached; near-black group bars; truncated good names ("+20% vege…") and wrapping payback bars; the dock jumps to the top after each buy; "short" reasons only in tooltips; the "Tier 4 and up · 1 more nodes" stub; group "to buy" counts that include endless boosts and so never reach 0; a payback bar that is longer for a slower payback.

Sample realism (judge 2): the mock's week 20 (900 g, wood 14/wk, 14 boost copies, three buildings at tier 2) is far richer than a real seed 3 week 20 (134 g, wood 1.0/wk, 1 boost copy, all tier 1). At a real week 241, 20 of the 35 open boosts are goods the base made none of last week, so the mock's invented 3/wk default ranked them wrongly (holy essence first while the Shrine made none). The layout verdict does not depend on these numbers. Real growth: 5 boosts open at week 20, 10 at 61, 24 at 121, 35 to 38 at 241 (73 is the ceiling); the auto-player bought only 5 to 12 boost copies in 240 weeks (for the balancer, BT-008).

## Verdict

**Approved by Claude on the designer's delegation** (D-0454: "i dont need to approve ht emock, u approve it."): a hybrid built on C. C's collapsible outline is the whole screen (groups > buildings > the building's panel; no tabs, no zoom, no pan canvas); an open building draws its tiers as A's tier columns when the outline is wide enough and falls back to C's nesting when it is not; its boosts are a compact gold strip at the top of its panel and its child buildings sit last under "Unlocks"; A's Gold sinks list is docked beside the outline (above it on narrow windows) with B's three sorts and an affordable filter, and a click opens and highlights the boost in the outline. Spec: D-0462. By the designer's rules: a clear tree (file-explorer outline plus a tier-column tree per building), zero tabs, boosts one glance away and marked no ◆.

## Next

Build D-0462 (stage U2) in the GUI and the text UI; the designer sees it when playtesting the night branch.
