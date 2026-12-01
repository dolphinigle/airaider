---
id: D-1192
title: The build menu pays a building's Prestige and its build in one purchase; each building's upgrades on its own screen
status: accepted
date: 2026-12-01
decided-by: designer      # the ruling is the designer's (D-1103 points 778, 796; FT-056); the screen's layout, the ids and the engine's shape are Claude's
supersedes: []
amends: [D-0307, D-0453, D-0491]
superseded-by:
evidence: []
sources: []
---

## Context

Research was a step of its own: a building's research held its Prestige (D-0307: "the build step does NOT cost prestige. only upgrading and unlocking cost prestige"), and the building was then built on the Base screen with goods and gold. Every upgrade was bought on one Research screen (D-0453) with a rail of every building, a map, a Ready strip and "I want more" chips (D-0491, research-screen.md), and each building's tree scrolled. The designer, after playtest 2, verbatim:

- D-1103 point 778: "(2) research menu needs to be reworked completely, specifically the buildings should instead be shown in the build menu, i.e., choosing "which building you want to build?" and it should immediately cost both prestige and the building cost. the upgrades should be found in each individual buildings. best if can be gamified so each building isnt scrolling either, atm its way too scrolley"
- D-1103 point 796: "(btw spawn agent to do the research rework, where building stuffs should pay both prestige and mat cost from build menu instaed of research screen) (and that individual research screen should be clikcable directly from the building menu) (and gamified into one screen etc)"

## Decision

**One purchase.** The Base screen's build menu (the + plot; "Which building do you want to build?") lists the buildings by the research tree's five lanes. A building whose research parents stand (or that the start has researched) is a card with its one price: the Prestige its research held (`researchCost`, the same price a tier as before) plus its build's goods and gold (`buildCost`), paid at once by one `build` command (`bd<n>`). The Prestige is held by the building's entry as the research's was, so a shortfall still dims it and the Prestige switch still darkens it (D-0307's Disable). No number changes: the two existing prices, paid together. Short of either part, the card and the building's screen show the price chips red and say what is missing, one reason a line ("Need 1 more ◆ free", "Need 30 more gold", "Need 0.8 more wood"); short only of goods the stall sells, D-1157's Buy & build stays (`bd<n>buy`). The research command no longer buys a building (only the gold-only Auto tiles research is left, D-0549, on each production building's screen). A building still waits on its research parent: now that parent standing ("after the Kitchen").

**Each building's own screen.** Every building's upgrades are bought on its own upgrade screen (the engine's `research` screen with the building as its id), opened from the build menu by the building's card or face, built or not (`rs<n>`, its place in the research tree), from its card's 🌳 Upgrades, from a Base tile's ▲N, and from the Dormitory's and Prison's grids (`research`). It lists that building's buys only: its tree's nodes (`ru…`), its gold levels (`bo…`, `gb…`), its Prestige entries' switches (`dis…`, `en…`), its card (`card`) and, on a production building, Auto tiles (`rsauto`). An unbuilt building's screen shows its whole board greyed with Build first, at the one price.

**Gamified, one view** (ui-language.md section 11 rule 8). The screen is a board: a hero (the building's picture at its step, the step's name and pips, the role, who works it, the key number on a gauge with the picked buy's after as a ghost), four step columns (each step's picture on top with its gain and price, the extras it opens as compact icon tiles with one gain chip and a state mark), the gold levels as coins, and under them one bar for the picked node (what it is, what it does with the engine's before and after, what it needs and the Build or Buy button with its price, or its reasons). It fits the game's window (1280 x 900) for every building of a 30-week base. The global screen's rail, map, Ready strip, "I want more" chips, needs bar and upkeep drawer are gone; the build menu is the overview.

**Claude's readings** (engine and layout, recorded here): Build pressed on a building's own screen places it on the next free plot, as the text UI always does (the build menu's Build still asks for a plot, D-0317 show only); a building's entry is labelled with the building's name; the global Prestige upkeep list now reads per building on each screen (the auto-player's switches follow).

## The build menu as a tree (added 2026-12-01, D-1103 point 797)

The designer, verbatim: "the build menu for offering building should be a tree ish, eg kitchen locked behind farm, etc." Then: "best if gamified too, eg it stars in center and spread out". Then: "each area with tis own specializtion, e.g., "thralls", "rpestige", etc".

Built: the build menu is a radial tree. The hub in the middle is the company (its count of buildings standing). Six sectors spread out from it, each one specialisation with its own name (drawn large on the tree), icon and colour: Morale, Farmland, Industry, Prestige, Quests, Thralls. Each building is a node behind the building it needs (its research parent: the Kitchen behind the Farm), joined to it by a line in its sector's colour (dashed while locked), with the roots nearest the centre. A node shows its state at a glance: built (full colour, its ▲N), can build now (a glowing ring and 🔨), short (a red coin; its chips red in the bar), behind its parent (grey, dashed, 🔒). Pressing a node selects it; the bar under the tree carries its facts (what it is for, "after the Farm", its one price or what it lacks) with Build, Buy & build when only stall goods are short, and its own upgrade screen ("Its upgrades", or "What it becomes" while unbuilt). It fits the window at 1280 x 900 and at 1024 x 768 with no node over another. A phone lists the sectors.

**Claude's readings:** the sectors are the research lanes named for what they are for (the Captives lane is Thralls), with the Production lane split by its two roots into Farmland (the Farm's crops, food, cloth and remedies) and Industry (the Work Yard's wood, stone, metal and tools), so every building sits in the sector of its root and a child never leaves its parent's sector. The text UI prints the same tree on the Base screen: each sector, then each building indented under the one it needs (`BuildCard.after`, `depth`).

## Consequences

- Engine: `buildable` (open or researched, not built), `buildPrice`, `buildGate` and the one-purchase `build` in base/actions.ts; the `research` screen takes a building id; the view models `buildMenu` and `buildBuy` replace `researchMap`, `readyList`, `readyCount`, `defaultBuilding`, `needsBar` and the research node (week/research.ts); `previewBuy` steps on the building's own screen.
- Text UI: the Base screen prints the build menu with each build's and door's id; `show research <building>` opens a building's own screen, `show research look <id>` one node.
- The auto-player buys a new building as one purchase (its research candidate carries the build's gold and goods) and finds every buy on its building's screen.
- design/research-screen.md is rewritten to this; the old global Research screen's spec is gone from it.
- The 1024 x 768 window still scrolls a little on the larger boards (reported by test/gui/research.mjs, not failed).
