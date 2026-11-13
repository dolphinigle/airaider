---
id: D-0574
title: The four element workshops merge into one Magic building; the Shrine is Spirit's
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Before the combat overhaul five late workshops each needed one magic battle skill: the Icehouse (Frost Magic, frost essence), the Pyre (Fire Magic, fire essence), the Laboratory (Lightning Magic, lightning essence, and the strong fertilizer upgrade), the Ritual Site (Dark Magic, dark essence) and the Shrine (Holy Magic, holy essence). The overhaul's builder mapped them through the old-skill map (D-0561 item 2): the first four took any Magic merc, the Shrine any Spirit merc. Asked how they were handled, the designer was told that and answered (2026-11-13, verbatim):

> ok those are bad. should merge all the Magic requiring ones to just one building. Shrine is for Spirit.

## Decision

**The Icehouse, the Pyre, the Laboratory and the Ritual Site become one building, worked by Magic mercs. The Shrine stays, worked by Spirit mercs.**

How it is built (details are Claude's):

1. **One building, the Laboratory** (the name, card, pictures and place in the research order it already has; a rename is one line if the designer wants another name). Its Job is **Mage** and needs the Magic class; any Magic merc works it, whatever its element.
2. **It makes all four essences** (frost, fire, lightning, dark) as its goods, chosen on its tiles like any workshop's goods (D-0549), and keeps the strong fertilizer upgrade. It starts with one essence; the other three are recipe upgrades, as every workshop's extra goods are.
3. **The Icehouse, the Pyre and the Ritual Site are removed** with their research nodes, costs, names and events that name them; anything that asked for one of them asks for the Laboratory.
4. **The Shrine is unchanged** but for its Job: Priest needs the Spirit class and makes holy essence.
5. Recipes and upgrades that use the essences are unchanged.

## Consequences

- Three fewer tier-4 buildings to build: a late gold and goods sink goes, and one Magic merc can supply every element's essence. The balancer prices the essence upgrades if the late game runs short of sinks.
- A new game is needed (D-0498).

## Options considered

- **Keeping four buildings and matching the merc's element to the building:** four rare requirements on a roster that holds a few mages, with an element the AI picks. The designer's ruling is the opposite: one building.
- **A new name and new pictures for the merged building:** no art is generated for a rename in the prototype; the Laboratory's pictures stand.
