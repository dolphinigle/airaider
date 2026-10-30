---
id: D-0291
title: v5 base: food and comfort needs, buildings built then upgraded and slotted
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-30), distilling RimWorld into turns: "whats its core loop is? Generate food, then generate happiness stuffs. So one of the earliest buildings to unlock is a food production buidling, maybe a Farm. The game starts with a core need of every merc: Food and comfort. Comfort requirement will increase as time go, and can be fulfilled in many ways like in rimworld. The early core game loop is like: Alternate between \"resource gathering weeks\" (eg assign merc to farm, construction site, and woodcutters for example), and going on quests. Base building key concepts i think: You can either create a new building (eg farm), or \"upgrade\" existing. for example, say you build a farm. you can then lcick on the farm and it shows the Farm itself. you can upgrade it, you can assign relics / captives to it, etc, all enhances its effect of producing food."

## Decision

- **Every merc has two core needs from the start: Food and Comfort.**
- **Food comes from jobs**; a Farm is one of the first buildings.
- **The Comfort a merc expects rises over time** and can be met in many ways, as in RimWorld (the bedroom of D-0289 is one).
- **The early loop alternates** "resource weeks" (mercs on the farm, the construction site, the woodcutters) with quest weeks.
- **Base building has two moves: build a new building, or upgrade one.** Opening a building shows it whole: upgrade it, and assign relics and captives to it. All of it raises its output (a Farm makes more food).

## Consequences

- Needs are the upkeep that home jobs exist to pay (D-0289's Song of Syx split); findings.md agrees that costs the player can't dodge are what set the surplus (E-0013).
- A building is a slot board (workers, captives, relics), so captives and relics get a home early.
- Open: what an unmet need does to a merc; what Comfort is made of; whether resource weeks are whole weeks or the share of mercs left home in a quest week; whether the grid stays once buildings are panels.
