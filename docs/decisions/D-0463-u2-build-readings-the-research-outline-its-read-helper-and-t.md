---
id: D-0463
title: "U2 build readings: the Research outline, its read helper and the text views (D-0462)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0122]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage U2 of the night build puts D-0462 (the Research screen as one collapsible outline with a docked Gold sinks list; evidence E-0122; rules D-0453, D-0455; payback D-0461) into the GUI and the text UI. D-0462 leaves some details open. These are the readings. No game rule, state, command or number changes, and no save migration (view state lives in the browser). Breakpoints and sizes are web CSS values, not `params.ts` tunables.

## Decision

1. **One read helper for both UIs.** `engine/base/outline.ts` is read only: no state, no command, no rule of its own. It sorts what the base's read helpers already say (`researchOpen`, `buildCost`, `nodeState`, `boostView`) into `researchOutline` (groups, building rows, can-buy counts, boosts, best payback, why not), `treeView` (a built building's nodes by the tier step that opens them, each bought, buy, short or locked), `foldText`, `sinkList` and `sinkPayback`. The GUI and the CLI print the same rows and numbers (ARCHITECTURE rule 1).
2. **Group order:** Morale, Captives, Gatherers, Workshops, Prestige ("Prestige buildings"), Quest and other. This is the U2 brief's list and the research tree's order (Production split into Gatherers then Workshops). It is not the ledger's first-appearance order.
3. **"Can buy"** for a built building counts its tree nodes whose `nodeState` is unblocked. For a researched building it is 1 when Build is offered, and for a researchable one it is 1 when Research is offered. A group adds these up and counts boosts apart.
4. **Tier folding:** each tier whose step is not bought folds into its own stub, "Opened by Tier N: k more node(s)", and k counts that tier's nodes. In the nested form a later stub sits inside the earlier one. Opening a building opens the tiers that have something to buy, meaning a node that is buyable or short only of goods, gold or ◆. The tiers' open state lasts while the panel stays open and is not stored, since D-0462 item 6 does not list it. Hide bought closes fully bought tiers.
5. **Wide or narrow tree:** a panel draws tier columns when the outline pane is at least 880 px wide and the panel itself fits its columns at 212 px each (a 200 px card plus its guide line and padding). Otherwise it draws the nested tiers, so a deeply indented panel never overflows.
6. **Payback words:** "pays back in X wk", or "not made last week" when nothing was made. A good made last week whose target or inputs, not WP, stopped any gain reads "no gain: its target or inputs stopped it last week". Both null cases sort last under Payback. Ties sort by gold under Payback, by payback under Next cost, and by payback within a building under Building (the outline's building order).
7. **The Dormitory and Captive Quarters grids** buy no room or cell in either UI. `textChoices` hides their `buy`, as it already hid the building card's. The GUI tile shows the next one's cost and links to Research with that building open, through two listed choices: `back`, then the base's `research`.
8. **Only a built building has a caret and a panel.** The other rows show their buy and reason inline. "Open all" opens every group and every built building. A bought node shows a muted check and no cost in the GUI, while the CLI keeps the cost.
9. **Text views:** the argument is matched case-insensitively, with multiple words joined. It can be a building name, a group's name or label, `boosts …` or `all`. An unknown argument prints an error line and the default view. The default view and `all` list the whole in-use list with its `dis`/`en` ids, and a group's view leaves it out. Every boost line names its copies bought, its factor now and next, its output now and next, the next gold, the gain, the payback and "no ◆".
10. **"Upgrades on Research"** sets a one-shot focus in the web view state. Research opens the building's group and the building, then scrolls the row into view after the App's scroll to the top. The focus is cleared only once it has scrolled, so React's development remount still finds it.

## Consequences

- Files: `v5/src/engine/base/outline.ts` (new, read only), `v5/src/web/screens/Research.tsx` (rewritten), `v5/src/web/researchView.ts` (new), `Building.tsx`, `Housing.tsx`, `parts.tsx`, `base.css`, `v5/src/cli/screens/base.ts`, `screen.ts`, `main.ts`, tests `v5/test/boosts.test.ts`, `v5/test/gui/research.mjs` and `research-save.ts`, ARCHITECTURE.md. The design pages prestige.md and ui-ai.md mark the layout built.
- The engine still lists the card's `up<n>` and the grid's room `up1`. Neither UI shows them. Removing them would be an engine change, and this stage makes none.
- At phone width the sticky toolbar sits under the tall top bar, so together they cover a good part of the screen. The designer can ask for a shorter toolbar there in playtest.
